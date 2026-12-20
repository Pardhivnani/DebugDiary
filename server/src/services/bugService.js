const { Bug } = require("../models/Bug");

async function createBug(data) {
  return Bug.create(data);
}

async function listBugs({ search, category, priority, status, page, limit, sort, order }) {
  const filter = {};

  if (search) {
    filter.$text = { $search: search };
  }
  if (category) filter.category = category;
  if (priority) filter.priority = priority;
  if (status) filter.status = status;

  const sortOrder = order === "asc" ? 1 : -1;
  let itemsQuery;

  if (sort === "priority") {
    itemsQuery = Bug.aggregate([
      { $match: filter },
      {
        $addFields: {
          priorityRank: {
            $indexOfArray: [
              ["Low", "Medium", "High", "Critical"],
              "$priority",
            ],
          },
        },
      },
      { $sort: { priorityRank: sortOrder, _id: sortOrder } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { priorityRank: 0 } },
    ]);
  } else {
    itemsQuery = Bug.find(filter)
      .sort({ [sort]: sortOrder, _id: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
  }

  const [items, totalItems] = await Promise.all([
    itemsQuery,
    Bug.countDocuments(filter),
  ]);

  return {
    items,
    page,
    limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
}

async function getBugById(id) {
  return Bug.findById(id).lean();
}

async function updateBug(id, updates) {
  return Bug.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  }).lean();
}

async function deleteBug(id) {
  return Bug.findByIdAndDelete(id).lean();
}

async function getDashboardStats() {
  const [total, open, resolved] = await Promise.all([
    Bug.countDocuments(),
    Bug.countDocuments({ status: { $in: ["Open", "In Progress"] } }),
    Bug.countDocuments({ status: { $in: ["Resolved", "Closed"] } }),
  ]);

  return { total, open, resolved };
}

module.exports = {
  createBug,
  deleteBug,
  getBugById,
  getDashboardStats,
  listBugs,
  updateBug,
};
