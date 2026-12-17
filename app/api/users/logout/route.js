// Logout API: clears the session cookie
import { NextResponse } from "next/server";
import { clearCookie } from "@/utils/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.headers.append("Set-Cookie", clearCookie());
  return response;
}
