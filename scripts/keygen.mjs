// Makes the two signing keys. Usage: node scripts/keygen.mjs [folder]
import { generateKeyPairSync } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const dir = process.argv[2] ?? join(homedir(), ".config", "gryt");
mkdirSync(dir, { recursive: true, mode: 0o700 });
for (const name of ["themes-index-key.pem", "themes-index-key-spare.pem"]) {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  writeFileSync(join(dir, name), privateKey.export({ type: "pkcs8", format: "pem" }), { flag: "wx", mode: 0o600 });
  console.log(name, "public", Buffer.from(publicKey.export({ format: "jwk" }).x, "base64url").toString("hex"));
}
