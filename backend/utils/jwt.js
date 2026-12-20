const ApiError = require("./apiError");

function getJwtSecret() {
  const secret =
    typeof process.env.JWT_SECRET === "string"
      ? process.env.JWT_SECRET.trim()
      : "";

  if (!secret) {
    throw new ApiError(500, "Authentication is not configured");
  }

  return secret;
}

module.exports = { getJwtSecret };
