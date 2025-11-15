import { withAuth } from "next-auth/middleware";
import { NextResponse, NextRequest } from "next/server";

export default withAuth(
  function middleware(req: NextRequest) {
    const token = (req as any).nextauth?.token;
    const pathname = req.nextUrl.pathname;

    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const role = token.role;

    // ADMIN DASHBOARD
    if (pathname.startsWith("/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // STAFF DASHBOARD
    if (pathname.startsWith("/staff") && !["staff", "admin"].includes(role)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // USER DASHBOARD — customer, staff, admin allowed
    if (pathname.startsWith("/dashboard") && !["user", "staff", "admin"].includes(role)) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/staff/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
    "/reservations/:path*",
  ],
};
