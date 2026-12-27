import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const STAFF = ["SUPER_ADMIN", "STAFF", "SEO_OPERATOR"];

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const host = req.headers.get("host") || "ghazipur.in";
  const path = url.pathname;

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-district-host", host);
  requestHeaders.set("x-pathname", path);

  const adminArea = path.startsWith("/admin") || path.startsWith("/super-admin");
  const needsAuth = adminArea || path.startsWith("/dashboard") || path.startsWith("/listing-payment/");
  if (needsAuth) {
    const secureCookie = req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET, secureCookie });
    if (!token) {
      url.pathname = "/login";
      url.search = "";
      url.searchParams.set("callbackUrl", path);
      return NextResponse.redirect(url);
    }
    if (adminArea && !STAFF.includes(String(token.role))) {
      url.pathname = "/";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|icon.png|apple-icon.png).*)"],
};
