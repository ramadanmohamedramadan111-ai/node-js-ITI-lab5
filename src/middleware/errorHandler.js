const ApiError = require("../errors/apiError");
const mongoose = require("mongoose");

function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      status: "error",
      message: err.message,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      status: "error",
      message: err.message,
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      status: "error",
      message: "Invalid ID format.",
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: "error",
      message: "Invalid JSON payload.",
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      status: "error",
      message: "Duplicate key error.",
    });
  }

    if(err.name==="JsonWebTokenError"){

      return res.status(401).json({

      message:"Invalid token"

    });

    }

    if(err.name==="TokenExpiredError"){

      return res.status(401).json({

      message:"Token expired"

      });

    }

  console.error(err);
  return res.status(500).json({
    status: "error",
    message: "Internal Server Error"+(err.message ? ": " + err.message : ""),
  });
}

module.exports = errorHandler;
