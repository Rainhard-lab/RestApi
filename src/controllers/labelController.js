const prisma = require('../config/prisma');
const { getPagination, buildMeta } = require('../utils/pagination');
const { success, error } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

const allowedSortFields = ['createdAt', 'name', 'id'];

const canAccess = (user, ownerId) => user.role === 'ADMIN' || user.id === ownerId;

const listLabels = asyncHandler(async (req, res) => {
  const { search, color, order = 'asc', sortBy = 'name', ownerId } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const where = {};
  if (search) {
    where.name = { contains: search, mode: 'insensitive' };
  }
  if (color) {
    where.color = { contains: color, mode: 'insensitive' };
  }
  if (ownerId) {
    where.createdById = Number(ownerId);
  }

  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const sortOrder = order === 'desc' ? 'desc' : 'asc';

  const [total, labels] = await Promise.all([
    prisma.label.count({ where }),
    prisma.label.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortField]: sortOrder },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        _count: { select: { tasks: true } },
      },
    }),
  ]);

  const pagination = buildMeta({ page, limit, total });
  return success(res, { message: 'Labels fetched', data: labels, pagination });
});

const getLabelById = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const label = await prisma.label.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      tasks: { include: { task: true } },
    },
  });

  if (!label) {
    return error(res, { status: 404, message: 'Label not found' });
  }

  return success(res, { message: 'Label detail', data: label });
});

const createLabel = asyncHandler(async (req, res) => {
  const { name, color } = req.body;
  const label = await prisma.label.create({
    data: {
      name,
      color,
      createdById: req.user.id,
    },
  });

  return success(res, { status: 201, message: 'Label created', data: label });
});

const updateLabel = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.label.findUnique({ where: { id } });
  if (!existing) {
    return error(res, { status: 404, message: 'Label not found' });
  }

  if (!canAccess(req.user, existing.createdById)) {
    return error(res, { status: 403, message: 'You are not allowed to update this label' });
  }

  const updated = await prisma.label.update({ where: { id }, data: req.body });
  return success(res, { message: 'Label updated', data: updated });
});

const deleteLabel = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.label.findUnique({ where: { id } });
  if (!existing) {
    return error(res, { status: 404, message: 'Label not found' });
  }

  if (!canAccess(req.user, existing.createdById)) {
    return error(res, { status: 403, message: 'You are not allowed to delete this label' });
  }

  await prisma.label.delete({ where: { id } });
  return success(res, { status: 204, message: 'Label deleted', data: null });
});

module.exports = { listLabels, getLabelById, createLabel, updateLabel, deleteLabel };
