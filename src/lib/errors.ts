import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "APP_ERROR",
    public details?: unknown,
    public retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { ok: false, code: error.code, message: error.message, details: error.details },
      {
        status: error.status,
        headers:
          error.status === 429
            ? { "Retry-After": String(Math.max(1, error.retryAfterSeconds ?? 60)) }
            : undefined,
      },
    );
  }

  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fields[key]) fields[key] = issue.message;
    }
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", message: "Please review the highlighted fields.", fields },
      { status: 422 },
    );
  }

  if (error && typeof error === "object" && "code" in error && String(error.code).startsWith("SQLITE_CONSTRAINT")) {
    return NextResponse.json(
      { ok: false, code: "CONFLICT", message: "A record with this slug or unique value already exists." },
      { status: 409 },
    );
  }

  console.error("[unhandled-route-error]", error);
  return NextResponse.json(
    { ok: false, code: "INTERNAL_ERROR", message: "The request could not be completed." },
    { status: 500 },
  );
}
