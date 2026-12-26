/* Server only: where bloom-backend runs and which of its stores this site is. */
const STORE = "zentrix";

export function backendUrl(path: string) {
  const base = process.env["BLOOM_API_URL"] || "http://localhost:4000";
  return base.replace(/\/$/, "") + path.replace(/^\/api\/store(?=[/?]|$)/, `/api/stores/${STORE}/store`);
}

/* Forwards the browser's shop calls, so it never needs the backend's address. */
export async function forwardToBackend(request: Request): Promise<Response | null> {
  const { pathname, search } = new URL(request.url);
  if (!/^\/(api\/store|uploads)\//.test(pathname)) return null;
  const headers = new Headers();
  for (const name of ["content-type", "cookie", "accept", "user-agent", "x-forwarded-for"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  try {
    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    return await fetch(backendUrl(pathname) + search, {
      method: request.method,
      headers,
      redirect: "manual",
      ...(hasBody ? { body: await request.arrayBuffer() } : {}),
    });
  } catch (error) {
    console.error("bloom-backend is not reachable.", error);
    return Response.json({ error: "The store isn't reachable right now." }, { status: 502 });
  }
}
