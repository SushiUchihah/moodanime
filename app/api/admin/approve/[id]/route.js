import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";
import { check } from "@/utils/auth";

export async function PUT(request, { params }) {
  const { error } = check(request, { admin: true });
  if (error) return error;
  const { id } = await params;
  const promisePool = mysqlPool.promise();
  await promisePool.query(`UPDATE anime SET approved = 1 WHERE id = ?`, [id]);
  return NextResponse.json({ ok: true });
}