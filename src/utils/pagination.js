const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

const getPagination = (query = {}) => {
  const page = Math.max(parseInt(query.page, 10) || DEFAULT_PAGE, 1);
  const limitRaw = Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1);
  const limit = limitRaw > MAX_LIMIT ? MAX_LIMIT : limitRaw;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const buildMeta = ({ page, limit, total }) => {
  const totalPages = Math.ceil(total / limit) || 1;
  return { total, totalPages, currentPage: page, limit };
};

module.exports = { getPagination, buildMeta, DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT };
