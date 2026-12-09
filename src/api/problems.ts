import { API_PROBLEM_CODES, type ApiProblemCode } from "./problem-codes";

// RFC 9457 problem details as the platform sends them: a stable code beside the status.
export type Problem = { status?: number; code?: string; title?: string; reasons?: string[] };

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem: Problem,
  ) {
    super(problem.code ?? `HTTP ${status}`);
    this.name = "ApiError";
  }
}

// Thrown when the request never got an answer: offline, DNS, TLS or a timeout.
export class NetworkError extends Error {
  constructor(cause?: unknown) {
    super("network", { cause });
    this.name = "NetworkError";
  }
}

const known = new Set<string>(API_PROBLEM_CODES);

// The same rules as the web's extractProblemCode: the code if the platform knows it, else one from the status.
export function problemCode(error: unknown): ApiProblemCode {
  if (error instanceof NetworkError) return "common.network_error";
  const problem = error instanceof ApiError ? { ...error.problem, status: error.status } : error;
  if (typeof problem === "object" && problem !== null) {
    const candidate = problem as Record<string, unknown>;
    if (typeof candidate.code === "string" && known.has(candidate.code))
      return candidate.code as ApiProblemCode;
    if (candidate.status === 401) return "auth.unauthenticated";
    if (candidate.status === 403) return "auth.forbidden";
    if (candidate.status === 404) return "tenant.not_found";
    if (candidate.status === 429) return "auth.rate_limited";
  }
  return "common.unexpected_error";
}

// The key in the copied "problems" namespace. The web maps "a.b_c" to "a_b_c" for every code, and names the
// password rule that failed when it can.
export function problemMessageKey(error: unknown): `problems.${string}` {
  const code = problemCode(error);
  if (code === "auth.password_rejected") {
    const reasons = error instanceof ApiError ? (error.problem.reasons ?? []) : [];
    if (reasons.includes("PasswordTooCommon")) return "problems.auth_password_too_common";
    if (reasons.includes("PasswordTooShort")) return "problems.auth_password_too_short";
  }
  return `problems.${code.replace(".", "_")}`;
}
