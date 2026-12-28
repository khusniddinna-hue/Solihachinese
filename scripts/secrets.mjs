// Baza paroli va fayl kalitini yaratadi. Haqiqiy qiymatlar faqat faylga yoziladi, ekranga xeshli SQL chiqadi.
import { createHash, createHmac, pbkdf2Sync, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const file = process.argv[2];
if (!file) throw new Error("Chiqish fayli kerak: node scripts/secrets.mjs /tmp/secrets.json");
const password = randomBytes(24).toString("hex");
const filesKey = randomBytes(32).toString("hex");
writeFileSync(file, JSON.stringify({ password, filesKey }), { mode: 0o600, flag: "wx" });

const salt = randomBytes(16);
const rounds = 4096;
const salted = pbkdf2Sync(password, salt, rounds, 32, "sha256");
const hmac = (key, data) => createHmac("sha256", key).update(data).digest();
const stored = createHash("sha256").update(hmac(salted, "Client Key")).digest("base64");
const verifier = `SCRAM-SHA-256$${rounds}:${salt.toString("base64")}$${stored}:${hmac(salted, "Server Key").toString("base64")}`;
console.log(`alter role app login password '${verifier}';
delete from private.app_secret;
insert into private.app_secret values ('${createHash("sha256").update(filesKey).digest("hex")}');`);
