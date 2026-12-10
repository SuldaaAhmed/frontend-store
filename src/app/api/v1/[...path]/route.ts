import { NextResponse, type NextRequest } from "next/server";

import { handleApiRequest } from "../_mock/router";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };

async function handle(request: NextRequest, context: RouteContext) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, message: "Backend API forwarding is unavailable." },
      { status: 503 },
    );
  }

  const { path } = await context.params;
  let body: unknown;
  if (request.method !== "GET" && request.method !== "DELETE") {
    const text = await request.text();
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
      body = undefined;
    }
  }

  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;

  const result = handleApiRequest({
    method: request.method,
    path: (path ?? []).join("/"),
    searchParams: request.nextUrl.searchParams,
    body,
    token,
  });

  return NextResponse.json(result.body, { status: result.status });
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
