export default class apiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.status = statusCode;

    Error.captureStackTrace(this, this.constructor);
  }
}
