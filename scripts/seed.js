import { randomBytes, scrypt as scryptCb } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import postgres from "postgres";

const scrypt = promisify(scryptCb);

async function hashPassword(plain) {
  const salt = randomBytes(16);
  const hash = await scrypt(plain, salt, 64);
  return `scrypt$16384$8$1$${salt.toString("hex")}$${hash.toString("hex")}`;
}

const connectionString =
  process.env.DATABASE_URL ||
  "postgres://postgres:2Comidas.@localhost:5432/citas";

console.log("Conectando a PostgreSQL:", connectionString);

const sql = postgres(connectionString);

const seedUsers = [
  { id: "admin", username: "admin", password: "lelite-admin", role: "admin" },
  {
    id: "elena",
    username: "elena",
    password: "lelite-elena",
    role: "companion",
    companionId: "elena",
  },
  {
    id: "sofia",
    username: "sofia",
    password: "lelite-sofia",
    role: "companion",
    companionId: "sofia",
  },
  {
    id: "isabella",
    username: "isabella",
    password: "lelite-isabella",
    role: "companion",
    companionId: "isabella",
  },
];

async function main() {
  try {
    const sqlFilePath = path.join(process.cwd(), "src", "db", "schema.sql");
    const sqlContent = fs.readFileSync(sqlFilePath, "utf8");

    console.log("Ejecutando script de esquema y datos semilla...");
    await sql.unsafe(sqlContent);

    for (const u of seedUsers) {
      const passwordHash = await hashPassword(u.password);
      await sql`
        INSERT INTO users (id, username, password_hash, role, companion_id)
        VALUES (${u.id}, ${u.username}, ${passwordHash}, ${u.role}, ${u.companionId ?? null})
        ON CONFLICT (id) DO NOTHING
      `;
    }

    const companions = await sql`SELECT count(*) FROM companions`;
    const users = await sql`SELECT count(*) FROM users`;
    const bookings = await sql`SELECT count(*) FROM bookings`;

    console.log("✅ Base de datos 'citas' completamente inicializada!");
    console.log(`- Acompañantes en BD: ${companions[0].count}`);
    console.log(`- Usuarios en BD: ${users[0].count}`);
    console.log(`- Reservas en BD: ${bookings[0].count}`);
  } catch (err) {
    console.error("❌ Error al poblar la base de datos:", err);
  } finally {
    await sql.end();
  }
}

main();
