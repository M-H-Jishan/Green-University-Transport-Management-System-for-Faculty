import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface User {
    role: "FACULTY" | "ADMIN"
    image?: string | null
    designation?: string | null
    department?: string | null
  }
  interface Session {
    user: {
      id: string
      role: "FACULTY" | "ADMIN"
      image?: string | null
      designation?: string | null
      department?: string | null
    } & DefaultSession["user"]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "FACULTY" | "ADMIN"
    id?: string
    image?: string | null
    designation?: string | null
    department?: string | null
  }
}
