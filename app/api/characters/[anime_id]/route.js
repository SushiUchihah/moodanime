import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";
import { check } from "@/utils/auth";

export async function DELETE(request, { params }) {
  const { error } = check(request, { admin: true });
  if (error) return error;
  try {
    const { anime_id } = await params;
    const promisePool = mysqlPool.promise();
    await promisePool.query(`DELETE FROM characters WHERE anime_id = ?`, [anime_id]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}