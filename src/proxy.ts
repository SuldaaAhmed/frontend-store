import { NextResponse, type NextRequest } from "next/server";

import { DASHBOARD_HOME, LOGIN_PATH } from "@/lib/navigation";

const PUBLIC_ROUTES = [LOGIN_PATH];

function isPublic(pathname: string): boolean {
  return PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function isStaticAsset(pathname: string): boolean {
  return pathname.startsWith("/_next") || pathname === "/favicon.ico" || /\.[a-z0-9]+$/i.test(pathname);
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/") || isStaticAsset(pathname)) {
    return NextResponse.next();
  }

  // Development-only pages (e.g. the UI demo at /dev/ui) never exist in production builds.
  if (process.env.NODE_ENV === "production" && pathname.startsWith("/dev")) {
    return new NextResponse(null, { status: 404 });
  }

  const hasSession = Boolean(request.cookies.get("store_session")?.value);

  if (pathname === "/") {
    const target = new URL(hasSession ? DASHBOARD_HOME : LOGIN_PATH, request.url);
    return NextResponse.redirect(target);
  }

  if (!hasSession && !isPublic(pathname)) {
    const login = new URL(LOGIN_PATH, request.url);
    login.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals and static files.
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|ico|webp|txt|xml)$).*)"],
};
