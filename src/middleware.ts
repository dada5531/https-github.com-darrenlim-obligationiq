import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, isAuthDisabled, verifyCookie } from "@/lib/auth";

// Routes that require the demo password. The public landing ("/"), login page,
// login API, static assets, and favicon/OG generators stay open.
const GATED_PREFIXES = [
  "/dashboard",
  "/invoices",
  "/matters",
  "/firms",
  "/ip-renewals",
  "/regulatory",
  "/covenants",
  "/settings",
  "/agent",
  "/api/agent",
  "/api/alerts",
  "/api/obligations",
  "/api/invoices",
  "/api/demo",
  "/api/covenants",
];

function isGated(pathname: string): boolean {
  return GATED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function middleware(req: NextRequest) {
  if (isAuthDisabled()) return NextResponse.next();

  const { pathname, search } = req.nextUrl;
  if (!isGated(pathname)) return NextResponse.next();

  const cookie = req.cookies.get(AUTH_COOKIE)?.value;
  const ok = await verifyCookie(cookie);
  if (ok) return NextResponse.next();

  // API routes get a 401, pages get a redirect to /login.
  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = `?from=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    // Run on everything except Next's internal + static assets + OG/icon routes.
    "/((?!_next/static|_next/image|favicon.ico|icon|opengraph-image|images/|static/).*)",
  ],
};
