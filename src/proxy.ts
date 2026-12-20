import { NextResponse, type NextRequest } from "next/server";

// Schnelle Vorprüfung: ohne Session-Cookie direkt zum Login.
// Die eigentliche Prüfung der Signatur passiert in requireSession().
export function proxy(request: NextRequest) {
  const istLogin = request.nextUrl.pathname.startsWith("/login");
  const hatCookie = request.cookies.has("sg_session");
  if (!istLogin && !hatCookie) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sg-logo.svg).*)"],
};
