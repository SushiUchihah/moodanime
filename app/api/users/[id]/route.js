// API for single user
// GET - fetch one user with their comments, reactions, favorites
// PUT - update user profile
// DELETE - delete user
import { NextResponse } from "next/server";
import { mysqlPool } from "@/utils/db";
import { check, hashPassword } from "@/utils/auth";

//GET/api/user
export async function GET(request, { params }) {
  const { error, session } = check(request);
  if (error) return error;
  const { id } = await params;
  const promisePool = mysqlPool.promise();

  //fetch user
  const [rows] = await promisePool.query(`SELECT * FROM users WHERE id = ?`, [id]);
  if (rows.length === 0) {
    return NextResponse.json({ message: `User with id ${id} not found` }, { status: 404 });
  }

  //fetch comments
  const [comments] = await promisePool.query(`SELECT * FROM comments WHERE user_id = ?`, [id]);

  //fetch characters
  const[reactions] = await promisePool.query(`SELECT * FROM reactions WHERE user_id = ?`, [id]);

  //fetch favorites
  const [favorites] = await promisePool.query(
    `SELECT favorites.*, anime.title, anime.coverimage 
    FROM favorites 
    JOIN anime ON favorites.anime_id = anime.id 
    WHERE favorites.user_id = ?`, [id]
    );

  // Merge users + comments  + reactions + favorites
  const user = { ...rows[0], comments, reactions, favorites };
  delete user.password_hash;
  if (session.is_admin !== 1 && session.id !== Number(id)) delete user.email;

  return NextResponse.json(user); //call back the mearge result
  
}


export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { error } = check(request, { userId: id });
    if (error) return error;
    const body = await request.json();
    const { username, email, password_hash, profileimage } = body;

    const promisePool = mysqlPool.promise();
    const [exists] = await promisePool.query(`SELECT id FROM users WHERE id = ?`, [id]);
    if (exists.length === 0) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }
    const newHash = password_hash ? hashPassword(String(password_hash)) : "";
    await promisePool.query(
      `UPDATE users SET username=?, email=?, password_hash=IF(?='', password_hash, ?), profileimage=? WHERE id=?`,
      [username, email, newHash, newHash, profileimage, id]
    );

    const [rows] = await promisePool.query(`SELECT * FROM users WHERE id = ?`, [id]);
    const updated = { ...rows[0] };
    delete updated.password_hash;
    return NextResponse.json(updated);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
//Delete
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const { error } = check(request, { userId: id });
    if (error) return error;
    const promisePool = mysqlPool.promise();

    const [exists] = await promisePool.query(`SELECT id FROM users WHERE id = ?`, [id]);
    if (exists.length === 0) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }
    // Foreign keys do not cascade, so dependent rows are removed first, atomically
    const connection = await promisePool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query(`DELETE FROM favorites WHERE user_id = ?`, [id]);
      await connection.query(`DELETE FROM reactions WHERE user_id = ?`, [id]);
      await connection.query(`DELETE FROM comments WHERE user_id = ?`, [id]);
      await connection.query(`DELETE FROM users WHERE id = ?`, [id]);
      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
