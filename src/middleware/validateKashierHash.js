const crypto = require("crypto");
const queryString = require("query-string");
const _ = require("underscore");
const ApiError = require("../errors/apiError");

const validateKashierHash = (req, res, next) => {
  try {
    const { data } = req.body || {};

    if (!data || !Array.isArray(data.signatureKeys)) {
      throw ApiError.BadRequest("Invalid webhook payload");
    }

    const signatureHeader = req.headers["x-kashier-signature"];
    if (!signatureHeader) {
      throw ApiError.Unauthorized("Missing Kashier signature");
    }

    const sortedKeys = [...data.signatureKeys].sort();
    const payloadObject = _.pick(data, sortedKeys);
    const payload = queryString.stringify(payloadObject);

    const expectedSignature = crypto
      .createHmac("sha256", process.env.KASHIER_API_KEY || "")
      .update(payload)
      .digest("hex");

    const receivedSignature = Array.isArray(signatureHeader)
      ? signatureHeader[0]
      : signatureHeader;

    const expectedBuffer = Buffer.from(expectedSignature, "hex");
    const receivedBuffer = Buffer.from(receivedSignature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      throw ApiError.Unauthorized("Invalid signature");
    }

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = validateKashierHash;
