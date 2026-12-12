import { auth } from "@/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const auth = req.auth
  const isLoggedIn = auth != null && typeof auth === "object" && "user" in auth && auth.user != null
  const { pathname } = req.nextUrl

  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup")
  const isAdminPage = pathname.startsWith("/admin")
  const isApiAuth = pathname.startsWith("/api/auth")

  if (isApiAuth) return NextResponse.next()

  if (!isLoggedIn && !isAuthPage) {
    const loginUrl = new URL("/login", req.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isLoggedIn && isAuthPage) {
    const role = auth?.user?.role
    return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin" : "/dashboard", req.url))
  }

  if (isLoggedIn && isAdminPage && auth?.user?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
}
