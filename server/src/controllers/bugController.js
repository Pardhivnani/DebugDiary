const ApiError = require("../utils/ApiError");
const bugService = require("../services/bugService");

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

const createBug = asyncHandler(async (request, response) => {
  const bug = await bugService.createBug(request.body);
  response.status(201).json({ success: true, data: bug });
});

const listBugs = asyncHandler(async (request, response) => {
  const result = await bugService.listBugs(request.validatedQuery);
  response.status(200).json({ success: true, data: result });
});

const getBug = asyncHandler(async (request, response, next) => {
  const bug = await bugService.getBugById(request.params.id);
  if (!bug) {
    return next(new ApiError(404, "BUG_NOT_FOUND", "Bug was not found."));
  }

  return response.status(200).json({ success: true, data: bug });
});

const updateBug = asyncHandler(async (request, response, next) => {
  const bug = await bugService.updateBug(request.params.id, request.body);
  if (!bug) {
    return next(new ApiError(404, "BUG_NOT_FOUND", "Bug was not found."));
  }

  return response.status(200).json({ success: true, data: bug });
});

const updateBugStatus = asyncHandler(async (request, response, next) => {
  const bug = await bugService.updateBug(request.params.id, {
    status: request.body.status,
  });
  if (!bug) {
    return next(new ApiError(404, "BUG_NOT_FOUND", "Bug was not found."));
  }

  return response.status(200).json({ success: true, data: bug });
});

const deleteBug = asyncHandler(async (request, response, next) => {
  const bug = await bugService.deleteBug(request.params.id);
  if (!bug) {
    return next(new ApiError(404, "BUG_NOT_FOUND", "Bug was not found."));
  }

  return response.status(200).json({ success: true, data: bug });
});

const getDashboardStats = asyncHandler(async (_request, response) => {
  const stats = await bugService.getDashboardStats();
  response.status(200).json({ success: true, data: stats });
});

module.exports = {
  createBug,
  deleteBug,
  getBug,
  getDashboardStats,
  listBugs,
  updateBug,
  updateBugStatus,
};
