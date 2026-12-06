import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/" as const,
};

export async function POST() {
  cookies().set("access_token", "", { ...cookieOptions, maxAge: 0 });
  return NextResponse.json({ ok: true });
}
