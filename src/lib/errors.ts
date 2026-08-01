export class ApiError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    statusCode: number = 500,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message: string, details?: Record<string, unknown>): ApiError {
    return new ApiError("BAD_REQUEST", message, 400, details);
  }

  static unauthorized(message: string = "Unauthorized"): ApiError {
    return new ApiError("UNAUTHORIZED", message, 401);
  }

  static forbidden(message: string = "Forbidden"): ApiError {
    return new ApiError("FORBIDDEN", message, 403);
  }

  static notFound(message: string = "Resource not found"): ApiError {
    return new ApiError("NOT_FOUND", message, 404);
  }

  static rateLimited(message: string = "Rate limit exceeded", retryAfter?: number): ApiError {
    return new ApiError("RATE_LIMITED", message, 429, { retryAfter });
  }

  static internal(message: string = "Internal server error", details?: Record<string, unknown>): ApiError {
    return new ApiError("INTERNAL_ERROR", message, 500, details);
  }

  static externalService(message: string = "External service error", details?: Record<string, unknown>): ApiError {
    return new ApiError("EXTERNAL_SERVICE_ERROR", message, 502, details);
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details && { details: this.details }),
      },
    };
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function handleApiError(error: unknown): { statusCode: number; body: ReturnType<ApiError["toJSON"]> } {
  if (isApiError(error)) {
    return { statusCode: error.statusCode, body: error.toJSON() };
  }

  if (error instanceof Error) {
    console.error("Unhandled error:", error);
    return {
      statusCode: 500,
      body: ApiError.internal(error.message).toJSON(),
    };
  }

  return {
    statusCode: 500,
    body: ApiError.internal("Unknown error").toJSON(),
  }
}