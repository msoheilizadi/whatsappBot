import dotenv from "dotenv";
dotenv.config();

import pkg from "pg";
const { Client } = pkg;

const db = new Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

db.connect();

export async function writeInterestClient(fname, lname, whatsappid) {
  try {
    await db.query(
      "INSERT INTO interestedaland (fname, lname, whatsappid) VALUES ($1, $2, $3)",
      [fname, lname, whatsappid]
    );
  } catch (err) {
    console.error("from the function");
    console.error(err);
  }
}

export async function readInitialUserPhones() {
  try {
    let initialUserPhones = await db.query("SELECT * FROM tosendaland");
    return initialUserPhones.rows;
  } catch (err) {
    console.error("❌ Error reading phones from initial:", err);
    throw err;
  }
}

export async function checkUserByPhone(phone) {
  try {
    // Remove '@c.us' and convert '98' to '0' prefix
    const normalizedPhone = phone.replace("@c.us", "").replace(/^98/, "0");
    const res = await db.query(
      "SELECT * FROM sendaland WHERE whatsappid = $1",
      [normalizedPhone]
    );
    return res.rows[0] || null;
  } catch (err) {
    console.error("❌ Error checking user by phone:", err);
    throw err; // Rethrow to handle it in the message handler
  }
}

export async function confirmSent(user) {
  await db.query(
    "INSERT INTO sendaland (fname, lname, gender, whatsappid) VALUES ($1, $2, $3, $4)",
    [user.fname, user.lname, user.gender, user.whatsappid]
  );
  await db.query("DELETE FROM tosendaland WHERE id = $1", [user.id]);
}
