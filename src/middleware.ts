import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const userRole = (req.auth?.user as any)?.role;
  const path = req.nextUrl.pathname;

  // Protect admin routes
  if (path.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + encodeURIComponent(path), req.nextUrl));
    }
    if (userRole !== "admin") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
  }

  // Protect client dashboard and checkout routes
  if (path.startsWith("/dashboard") || path.startsWith("/checkout")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + encodeURIComponent(path), req.nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/checkout/:path*"],
};
