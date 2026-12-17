import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";
import { check } from "@/utils/auth";

export async function GET(request) {
  const { error } = check(request, { admin: true });
  if (error) return error;
  const promisePool = mysqlPool.promise();
  const [rows] = await promisePool.query(`SELECT * FROM anime WHERE approved = 0`);
  return NextResponse.json(rows);
}