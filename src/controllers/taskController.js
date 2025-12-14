const prisma = require('../config/prisma');
const { getPagination, buildMeta } = require('../utils/pagination');
const { success, error } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const { statuses, priorities } = require('../validators/taskValidator');

const allowedSortFields = ['createdAt', 'dueDate', 'priority', 'status', 'title'];

const canManageTask = (user, task, projectOwnerId) =>
  user.role === 'ADMIN' || task.createdById === user.id || projectOwnerId === user.id;

const listTasks = asyncHandler(async (req, res) => {
  const { status, priority, projectId, assigneeId, search, order = 'desc', sortBy = 'createdAt' } =
    req.query;
  const { page, limit, skip } = getPagination(req.query);
  const { dueFrom, dueTo } = req.query;

  const where = {};
  if (status && statuses.includes(status)) {
    where.status = status;
  }
  if (priority && priorities.includes(priority)) {
    where.priority = priority;
  }
  if (projectId) {
    where.projectId = Number(projectId);
  }
  if (assigneeId) {
    where.assigneeId = Number(assigneeId);
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (dueFrom || dueTo) {
    where.dueDate = {};
    if (dueFrom) where.dueDate.gte = new Date(dueFrom);
    if (dueTo) where.dueDate.lte = new Date(dueTo);
  }

  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortOrder = order === 'asc' ? 'asc' : 'desc';

  const [total, tasks] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortField]: sortOrder },
      include: {
        project: { select: { id: true, name: true, ownerId: true } },
        assignee: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true, email: true } },
        labels: { include: { label: true } },
      },
    }),
  ]);

  const pagination = buildMeta({ page, limit, total });
  return success(res, { message: 'Tasks fetched', data: tasks, pagination });
});

const getTaskById = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true, ownerId: true } },
      assignee: { select: { id: true, name: true, email: true } },
      createdBy: { select: { id: true, name: true, email: true } },
      labels: { include: { label: true } },
    },
  });

  if (!task) {
    return error(res, { status: 404, message: 'Task not found' });
  }

  return success(res, { message: 'Task detail', data: task });
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, projectId, assigneeId, labels = [] } =
    req.body;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return error(res, { status: 404, message: 'Project not found' });
  }

  if (req.user.role !== 'ADMIN' && project.ownerId !== req.user.id) {
    return error(res, { status: 403, message: 'You are not allowed to create tasks here' });
  }

  const uniqueLabels = Array.from(new Set(labels)).map(Number);
  if (uniqueLabels.length) {
    const existingLabels = await prisma.label.findMany({
      where: { id: { in: uniqueLabels } },
      select: { id: true },
    });
    if (existingLabels.length !== uniqueLabels.length) {
      return error(res, { status: 400, message: 'One or more labels do not exist' });
    }
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      dueDate: dueDate ? new Date(dueDate) : null,
      projectId,
      createdById: req.user.id,
      assigneeId: assigneeId || null,
      labels: uniqueLabels.length
        ? { create: uniqueLabels.map((labelId) => ({ labelId })) }
        : undefined,
    },
    include: {
      labels: { include: { label: true } },
      project: true,
      assignee: { select: { id: true, name: true, email: true } },
    },
  });

  return success(res, { status: 201, message: 'Task created', data: task });
});

const updateTask = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.task.findUnique({
    where: { id },
    include: { project: true },
  });

  if (!existing) {
    return error(res, { status: 404, message: 'Task not found' });
  }

  if (!canManageTask(req.user, existing, existing.project.ownerId)) {
    return error(res, { status: 403, message: 'You are not allowed to update this task' });
  }

  const {
    title,
    description,
    status,
    priority,
    dueDate,
    assigneeId,
    labels: labelIds,
  } = req.body;

  const data = {
    ...(title !== undefined ? { title } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(status !== undefined ? { status } : {}),
    ...(priority !== undefined ? { priority } : {}),
    ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
    ...(assigneeId !== undefined ? { assigneeId } : {}),
  };

  const operations = [];

  if (Array.isArray(labelIds)) {
    const uniqueLabels = Array.from(new Set(labelIds)).map(Number);
    const existingLabels = await prisma.label.findMany({
      where: { id: { in: uniqueLabels } },
      select: { id: true },
    });
    if (existingLabels.length !== uniqueLabels.length) {
      return error(res, { status: 400, message: 'One or more labels do not exist' });
    }

    operations.push(prisma.taskLabel.deleteMany({ where: { taskId: id } }));
    if (uniqueLabels.length) {
      operations.push(
        prisma.taskLabel.createMany({
          data: uniqueLabels.map((labelId) => ({ taskId: id, labelId })),
        })
      );
    }
  }

  const taskUpdate = prisma.task.update({
    where: { id },
    data,
    include: {
      labels: { include: { label: true } },
      assignee: { select: { id: true, name: true, email: true } },
      project: true,
    },
  });

  const results = await prisma.$transaction([taskUpdate, ...operations]);
  const updated = results[0];

  return success(res, { message: 'Task updated', data: updated });
});

const deleteTask = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.task.findUnique({
    where: { id },
    include: { project: true },
  });

  if (!existing) {
    return error(res, { status: 404, message: 'Task not found' });
  }

  if (!canManageTask(req.user, existing, existing.project.ownerId)) {
    return error(res, { status: 403, message: 'You are not allowed to delete this task' });
  }

  await prisma.task.delete({ where: { id } });
  return success(res, { status: 204, message: 'Task deleted', data: null });
});

module.exports = { listTasks, getTaskById, createTask, updateTask, deleteTask };
