const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

function notFoundHandler(_request, _response, next) {
  next(new ApiError(404, "NOT_FOUND", "The requested resource was not found."));
}

function errorHandler(error, _request, response, _next) {
  if (error instanceof ApiError) {
    return response.status(error.status).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.fields ? { fields: error.fields } : {}),
      },
    });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(
      Object.entries(error.errors).map(([field, detail]) => [
        field,
        detail.message,
      ]),
    );

    return response.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "One or more fields are invalid.",
        fields,
      },
    });
  }

  if (error instanceof mongoose.Error.CastError) {
    return response.status(400).json({
      success: false,
      error: {
        code: "INVALID_VALUE",
        message: `Invalid value for ${error.path}.`,
      },
    });
  }

  if (error.type === "entity.parse.failed") {
    return response.status(400).json({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "Request body must contain valid JSON.",
      },
    });
  }

  if (error.code === 11000) {
    return response.status(409).json({
      success: false,
      error: {
        code: "DUPLICATE_RESOURCE",
        message: "A record with the same unique value already exists.",
      },
    });
  }

  console.error(error);
  return response.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred.",
    },
  });
}

module.exports = { errorHandler, notFoundHandler };
