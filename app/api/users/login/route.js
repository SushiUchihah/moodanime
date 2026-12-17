// Login API
// POST - checks username + password, starts a session, returns the user without the password
import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";
import { hashPassword, isLegacyHash, sessionCookie, verifyPassword } from "@/utils/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const username = body.username;
    const password = body.password_hash; // the form field carries the plain password
    const invalid = () => NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    if (!username || !password) return invalid();

    const promisePool = mysqlPool.promise();
    const [rows] = await promisePool.query(`SELECT * FROM users WHERE username = ?`, [username]);
    const user = rows[0];
    if (!user || !verifyPassword(String(password), user.password_hash)) return invalid();

    if (isLegacyHash(user.password_hash)) {
      await promisePool.query(`UPDATE users SET password_hash = ? WHERE id = ?`, [
        hashPassword(String(password)),
        user.id,
      ]);
    }

    const safeUser = { ...user };
    delete safeUser.password_hash;
    const response = NextResponse.json(safeUser);
    response.headers.append("Set-Cookie", sessionCookie(user));
    return response;
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
