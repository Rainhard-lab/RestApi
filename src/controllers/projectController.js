const prisma = require('../config/prisma');
const { getPagination, buildMeta } = require('../utils/pagination');
const { success, error } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const allowedSortFields = ['createdAt', 'name', 'id'];

const canAccess = (user, ownerId) => user.role === 'ADMIN' || user.id === ownerId;

const listProjects = asyncHandler(async (req, res) => {
  const { search, sortBy = 'createdAt', order = 'desc', ownerId } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (ownerId) {
    where.ownerId = Number(ownerId);
  }

  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortOrder = order === 'asc' ? 'asc' : 'desc';

  const [total, projects] = await Promise.all([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortField]: sortOrder },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { tasks: true } },
      },
    }),
  ]);

  const pagination = buildMeta({ page, limit, total });
  return success(res, { message: 'Projects fetched', data: projects, pagination });
});

const getProjectById = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          labels: { include: { label: true } },
        },
      },
    },
  });

  if (!project) {
    return error(res, { status: 404, message: 'Project not found' });
  }

  return success(res, { data: project, message: 'Project detail' });
});

const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const project = await prisma.project.create({
    data: {
      name,
      description,
      ownerId: req.user.id,
    },
  });

  return success(res, { status: 201, message: 'Project created', data: project });
});

const updateProject = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return error(res, { status: 404, message: 'Project not found' });
  }

  if (!canAccess(req.user, project.ownerId)) {
    return error(res, { status: 403, message: 'You are not allowed to update this project' });
  }

  const updated = await prisma.project.update({
    where: { id },
    data: req.body,
  });

  return success(res, { message: 'Project updated', data: updated });
});

const deleteProject = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return error(res, { status: 404, message: 'Project not found' });
  }

  if (!canAccess(req.user, project.ownerId)) {
    return error(res, { status: 403, message: 'You are not allowed to delete this project' });
  }

  await prisma.project.delete({ where: { id } });
  return success(res, { status: 204, message: 'Project deleted', data: null });
});

module.exports = { listProjects, getProjectById, createProject, updateProject, deleteProject };
