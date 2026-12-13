import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { hasValidAdminApiKey } from "@/lib/admin-api-key";

const { auth } = NextAuth(authConfig);

export default auth((request) => {
  const path = request.nextUrl.pathname;
  const isAdminPage = path === "/admin" || path.startsWith("/admin/");
  const isAdminApi = path === "/api/admin" || path.startsWith("/api/admin/");
  const isAccountPage = path === "/account" || path.startsWith("/account/");
  const isCustomerAuth = path === "/auth/login" || path === "/auth/register";
  const user = request.auth?.user;
  const authorizedAdmin = Boolean(user?.id && user.role && ["OWNER", "ADMIN"].includes(user.role));
  const authorizedCustomer = Boolean(user?.id && user.role === "CUSTOMER");

  if (isAdminApi && !hasValidAdminApiKey(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isAdminPage && !authorizedAdmin) {
    const loginUrl = new URL("/login", request.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", path + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }
  if (isAccountPage && !authorizedCustomer) {
    if (authorizedAdmin) return NextResponse.redirect(new URL("/admin", request.nextUrl.origin));
    const loginUrl = new URL("/auth/login", request.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", path + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }
  if (path === "/login" && authorizedAdmin) return NextResponse.redirect(new URL("/admin", request.nextUrl.origin));
  if (path === "/login" && authorizedCustomer) return NextResponse.redirect(new URL("/account", request.nextUrl.origin));
  if (isCustomerAuth && authorizedCustomer) return NextResponse.redirect(new URL("/account", request.nextUrl.origin));
  if (isCustomerAuth && authorizedAdmin) return NextResponse.redirect(new URL("/admin", request.nextUrl.origin));
  return NextResponse.next();
});

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*", "/login", "/account/:path*", "/auth/login", "/auth/register"] };
