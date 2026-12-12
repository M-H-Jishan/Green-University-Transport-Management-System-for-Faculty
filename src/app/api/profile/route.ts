import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"
import sharp from "sharp"

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
      designation: true,
      department: true,
      createdAt: true,
    },
  })

  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  return NextResponse.json(user)
}

export async function PATCH(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const contentType = req.headers.get("content-type") || ""

  let name: string | undefined
  let designation: string | undefined
  let department: string | undefined
  let image: string | null | undefined = undefined
  let removeImage = false

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData()
    name = formData.get("name") as string | undefined
    designation = (formData.get("designation") as string | undefined) || undefined
    department = (formData.get("department") as string | undefined) || undefined
    const file = formData.get("image") as File | null
    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer())
      const webpBuffer = await sharp(buffer)
        .resize(400, 400, { fit: "cover", position: "center" })
        .webp({ quality: 85 })
        .toBuffer()
      image = `data:image/webp;base64,${webpBuffer.toString("base64")}`
    }
    if (formData.get("removeImage") === "true") {
      removeImage = true
    }
  } else {
    const body = await req.json()
    name = body.name
    designation = body.designation
    department = body.department
    image = body.image
  }

  try {
    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(name !== undefined && { name }),
        ...(designation !== undefined && { designation: designation || null }),
        ...(department !== undefined && { department: department || null }),
        ...(removeImage && { image: null }),
        ...(image !== undefined && !removeImage && { image }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        designation: true,
        department: true,
      },
    })

    return NextResponse.json(updated)
  } catch (err: unknown) {
    const error = err as { code?: string }
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Your session is stale. Please sign out and sign in again." },
        { status: 401 }
      )
    }
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    )
  }
}
