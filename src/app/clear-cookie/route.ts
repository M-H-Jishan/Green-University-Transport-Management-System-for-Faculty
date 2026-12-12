import { NextResponse } from "next/server"

export async function GET() {
  const res = NextResponse.redirect(new URL("/login", "http://localhost:3000"))
  // Clear all possible NextAuth cookie names
  const cookieNames = [
    "authjs.session-token",
    "next-auth.session-token",
    "__Secure-authjs.session-token",
    "__Secure-next-auth.session-token",
    "authjs.callback-url",
    "next-auth.callback-url",
    "authjs.csrf-token",
    "next-auth.csrf-token",
  ]
  for (const name of cookieNames) {
    res.cookies.delete(name)
  }
  return res
}
