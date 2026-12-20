const mongoose = require("mongoose");

const BUG_CATEGORIES = [
  "Frontend",
  "Backend",
  "Database",
  "DevOps",
  "Security",
  "Other",
];
const BUG_PRIORITIES = ["Low", "Medium", "High", "Critical"];
const BUG_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

const bugSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },
    category: {
      type: String,
      required: true,
      enum: BUG_CATEGORIES,
    },
    priority: {
      type: String,
      required: true,
      enum: BUG_PRIORITIES,
    },
    status: {
      type: String,
      required: true,
      enum: BUG_STATUSES,
      default: "Open",
    },
    resolution: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    solutionNotes: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

bugSchema.index({ title: "text", description: "text" });
bugSchema.index({ status: 1, priority: 1, category: 1 });
bugSchema.index({ createdAt: -1 });

const Bug = mongoose.model("Bug", bugSchema);

module.exports = {
  BUG_CATEGORIES,
  BUG_PRIORITIES,
  BUG_STATUSES,
  Bug,
};
