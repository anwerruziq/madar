import { NextResponse, type NextRequest } from "next/server";

const ADMIN_HOST = "admin.madarec.com";

function getHostname(request: NextRequest): string {
  const rawHost =
    request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  return rawHost.split(",")[0].trim().split(":")[0].toLowerCase();
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = getHostname(request);

  // Dedicated admin subdomain routing (admin.madarec.com only)
  if (hostname === ADMIN_HOST) {
    if (pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      return NextResponse.rewrite(url);
    }

    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      return NextResponse.next();
    }

    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // Redirect root '/' to Arabic default '/ar' on primary domains
  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/ar";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|images|image|api|robots.txt|sitemap.xml|.*\\.(?:webp|png|jpg|jpeg|svg|gif|ico|woff|woff2|ttf|otf|eot|css|js|map|txt|xml)$).*)",
  ],
};
