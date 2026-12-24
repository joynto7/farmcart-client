/** An answer that was not a success. A lost connection is not one. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const statusOf = (error: unknown) =>
  error instanceof ApiError ? error.status : undefined;

/** Null when the login is refused. Any other failure stays a failure. */
export function orVisitor(error: unknown): null {
  if (statusOf(error) === 401 || statusOf(error) === 403) return null;
  throw error;
}

/** Calls the API from the browser. Errors carry the server's own message. */
export async function api<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new ApiError(
      data?.message ?? "Something went wrong. Please try again",
      response.status,
    );
  return data as T;
}
