/* Calls to bloom-backend. In the browser they go through this site (/api/store/..., forwarded by src/server.ts);
   while a page is rendered on the server they go straight to the backend. */
import { backendUrl } from "./backend";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
const OFFLINE = "We can't reach the store right now. Please try again in a moment.";

export async function call<T>(path: string, body?: unknown): Promise<T> {
  if (import.meta.env.SSR) {
    const { DEMO, demoAnswer } = await import("./demo");
    if (DEMO) {
      const { status, data } = demoAnswer(path, body === undefined ? "GET" : "POST", body);
      if (status !== 200) throw new ApiError((data as { error: string }).error, status);
      return data as T;
    }
  }
  let response: Response;
  try {
    const init: RequestInit =
      body === undefined
        ? {}
        : body instanceof FormData
          ? { method: "POST", body }
          : {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(body),
            };
    const url = import.meta.env.SSR ? backendUrl(`/api/store${path}`) : `/api/store${path}`;
    response = await fetch(url, init);
  } catch {
    throw new ApiError(OFFLINE, 0);
  }
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok || !data) {
    const offline = !data || response.status >= 500;
    throw new ApiError(offline ? OFFLINE : (data?.error ?? OFFLINE), response.status);
  }
  return data as T;
}

export const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : OFFLINE);

export async function uploadPhoto(file: File) {
  const form = new FormData();
  form.set("file", file);
  return (await call<{ url: string }>("/uploads", form)).url;
}
