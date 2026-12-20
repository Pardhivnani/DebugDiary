const ApiError = require("../utils/ApiError");
const {
  BUG_CATEGORIES,
  BUG_PRIORITIES,
  BUG_STATUSES,
} = require("../models/Bug");

const ALLOWED_FIELDS = [
  "title",
  "description",
  "category",
  "priority",
  "status",
  "resolution",
  "solutionNotes",
];
const REQUIRED_FIELDS = ["title", "description", "category", "priority"];

function validateBugBody({
  requiredFields = [],
  allowedFields = ALLOWED_FIELDS,
} = {}) {
  return (request, _response, next) => {
    const body = request.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return next(
        new ApiError(
          400,
          "VALIDATION_ERROR",
          "Request body must be a JSON object.",
        ),
      );
    }

    const fields = {};
    for (const field of Object.keys(body)) {
      if (!allowedFields.includes(field)) {
        fields[field] = "This field is not allowed.";
      }
    }

    for (const field of requiredFields) {
      if (body[field] === undefined || body[field] === "") {
        fields[field] = "This field is required.";
      }
    }

    if (requiredFields.length === 0 && Object.keys(body).length === 0) {
      fields.body = "At least one field is required.";
    }

    validateString(body, "title", 3, 120, fields);
    validateString(body, "description", 10, 5000, fields);
    validateString(body, "resolution", 0, 5000, fields);
    validateString(body, "solutionNotes", 0, 5000, fields);
    validateEnum(body, "category", BUG_CATEGORIES, fields);
    validateEnum(body, "priority", BUG_PRIORITIES, fields);
    validateEnum(body, "status", BUG_STATUSES, fields);

    if (Object.keys(fields).length > 0) {
      return next(
        new ApiError(
          400,
          "VALIDATION_ERROR",
          "One or more fields are invalid.",
          fields,
        ),
      );
    }

    return next();
  };
}

function validateString(body, field, minLength, maxLength, fields) {
  if (body[field] === undefined) {
    return;
  }

  if (typeof body[field] !== "string") {
    fields[field] = "Must be a string.";
    return;
  }

  const value = body[field].trim();
  if (value.length < minLength || value.length > maxLength) {
    fields[field] = `Must be between ${minLength} and ${maxLength} characters.`;
  }
}

function validateEnum(body, field, values, fields) {
  if (body[field] !== undefined && !values.includes(body[field])) {
    fields[field] = `Must be one of: ${values.join(", ")}.`;
  }
}

function validateBugId(request, _response, next) {
  const { id } = request.params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return next(
      new ApiError(400, "INVALID_ID", "Bug ID must be a valid MongoDB ObjectId."),
    );
  }

  return next();
}

function validateListQuery(request, _response, next) {
  const query = request.query;
  const fields = {};
  const allowedSortFields = ["createdAt", "updatedAt", "priority", "title"];

  if (query.search !== undefined && typeof query.search !== "string") {
    fields.search = "Must be a string.";
  }
  validateQueryEnum(query, "category", BUG_CATEGORIES, fields);
  validateQueryEnum(query, "priority", BUG_PRIORITIES, fields);
  validateQueryEnum(query, "status", BUG_STATUSES, fields);

  if (
    typeof query.search === "string" &&
    query.search.trim().length > 120
  ) {
    fields.search = "Must be 120 characters or fewer.";
  }

  const page = parsePositiveInteger(query.page, "page", fields);
  const limit = parsePositiveInteger(query.limit, "limit", fields);
  if (limit !== undefined && limit > 100) {
    fields.limit = "Must be 100 or fewer.";
  }

  if (
    query.sort !== undefined &&
    (typeof query.sort !== "string" || !allowedSortFields.includes(query.sort))
  ) {
    fields.sort = `Must be one of: ${allowedSortFields.join(", ")}.`;
  }

  if (
    query.order !== undefined &&
    (typeof query.order !== "string" ||
      !["asc", "desc"].includes(query.order))
  ) {
    fields.order = "Must be either asc or desc.";
  }

  if (Object.keys(fields).length > 0) {
    return next(
      new ApiError(
        400,
        "VALIDATION_ERROR",
        "One or more query parameters are invalid.",
        fields,
      ),
    );
  }

  request.validatedQuery = {
    search: query.search ? query.search.trim() : "",
    category: query.category,
    priority: query.priority,
    status: query.status,
    page: page || 1,
    limit: limit || 10,
    sort: query.sort || "createdAt",
    order: query.order || "desc",
  };

  return next();
}

function validateQueryEnum(query, field, values, fields) {
  if (
    query[field] !== undefined &&
    (typeof query[field] !== "string" || !values.includes(query[field]))
  ) {
    fields[field] = `Must be one of: ${values.join(", ")}.`;
  }
}

function parsePositiveInteger(value, field, fields) {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    fields[field] = "Must be a positive integer.";
    return undefined;
  }

  return Number(value);
}

module.exports = { validateBugBody, validateBugId, validateListQuery };
