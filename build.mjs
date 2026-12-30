// Writes dist/<release>/<file> for every picture and language, and the signed index.
// Usage: THEMES_KEY="$(cat key.pem)" LANG_DIR=<grytrs>/crates/gryt-core/lang node build.mjs [folder with the previous index]
import { execFileSync } from "node:child_process";
import { createHash, createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pack } from "./pack.mjs";

const CONTEXT = Buffer.from("gryt themes index v1\n");
const PICTURE_MAX = 2 * 1024 * 1024;
const SIDE_MAX = 4096;
const LANGUAGE_MAX = 4 * 1024 * 1024;
const HOST = "https://github.com/Gryt-chat/themes/releases/download";
const INDEX_MAX = 1024 * 1024;

const stop = (why) => { console.error(why); process.exit(1); };
if (!process.env.THEMES_KEY) stop("THEMES_KEY needs the private key");
const key = createPrivateKey(process.env.THEMES_KEY);
const previousDir = process.argv[2];

// The app reads the same header and refuses anything that isn't a plain WebP.
function side(webp) {
  if (webp.toString("latin1", 0, 4) !== "RIFF" || webp.toString("latin1", 8, 12) !== "WEBP") return 0;
  const kind = webp.toString("latin1", 12, 16);
  if (kind === "VP8 ") return Math.max(webp.readUInt16LE(26) & 0x3fff, webp.readUInt16LE(28) & 0x3fff);
  if (kind === "VP8L") { const v = webp.readUInt32LE(21); return Math.max((v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1); }
  if (kind === "VP8X") return Math.max(webp.readUIntLE(24, 3), webp.readUIntLE(27, 3)) + 1;
  return 0;
}

let previous = { seq: 0, themes: [] };
if (previousDir) {
  const body = readFileSync(join(previousDir, "index.json"));
  const sig = Buffer.from(readFileSync(join(previousDir, "index.json.sig"), "utf8").trim(), "base64");
  if (!verify(null, Buffer.concat([CONTEXT, body]), createPublicKey(key), sig)) stop("the previous index isn't signed with this key");
  previous = JSON.parse(body);
}
const seq = previous.seq + 1;
const released = new Map(previous.themes.flatMap((t) => [t.light, t.dark]).flatMap((l) => [l.art, l.thumb]).map((f) => [f.sha256, f.at]));

const tracked = new Set(execFileSync("git", ["ls-files", "-z", "pictures", "previews"], { encoding: "utf8" }).split("\0"));
const withdrawn = JSON.parse(readFileSync("withdrawn.json", "utf8"));
const colour = /^#[0-9a-f]{6}$/;
const colours = (v) => (typeof v === "string" ? (v.startsWith("#") ? [v] : []) : Object.values(v ?? {}).flatMap(colours));

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/index", { recursive: true });
let fresh = 0;
function file(path) {
  if (!tracked.has(path)) stop(`${path} isn't in git`);
  const bytes = readFileSync(path);
  const px = side(bytes);
  if (bytes.length > PICTURE_MAX || px < 1 || px > SIDE_MAX) stop(`${path} isn't a WebP of at most 2 MB and ${SIDE_MAX} px`);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (withdrawn.includes(sha256)) stop(`${path} is withdrawn`);
  let at = released.get(sha256);
  if (!at) {
    at = `art-${seq}/${sha256}.webp`;
    released.set(sha256, at);
    mkdirSync(`dist/art-${seq}`, { recursive: true });
    copyFileSync(path, join("dist", at));
    fresh += 1;
  }
  return { sha256, size: bytes.length, at };
}

const ids = new Set();
const themes = JSON.parse(readFileSync("themes.json", "utf8")).map((t) => {
  if (!/^[a-z0-9-]+$/.test(t.id) || ids.has(t.id)) stop(`${t.id} is taken or has other characters than a-z, 0-9 and -`);
  ids.add(t.id);
  const look = (mode) => {
    const all = colours(t[mode]);
    if (!all.length || !all.every((c) => colour.test(c))) stop(`${t.id} ${mode} has a colour that isn't #rrggbb`);
    return { ...t[mode], art: file(`pictures/${t.id}-${mode}.webp`), thumb: file(`previews/${t.id}-${mode}.webp`) };
  };
  return { ...t, light: look("light"), dark: look("dark") };
});
if (fresh > 1000) stop("a release holds 1000 files");

const languages = [];
for (const { code, name } of JSON.parse(readFileSync("languages.json", "utf8"))) {
  if (!process.env.LANG_DIR) stop("LANG_DIR needs the folder with the .po files");
  const last = previous.languages?.find((l) => l.code === code);
  const answer = last && (await fetch(`${HOST}/${last.at}`));
  if (answer && !answer.ok) stop(`the previous ${code} answered ${answer.status}`);
  const bytes = Buffer.from(pack(readFileSync(join(process.env.LANG_DIR, `${code}.po`), "utf8"), answer ? await answer.text() : ""));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (!/^[A-Za-z0-9-]{2,16}$/.test(code) || bytes.length > LANGUAGE_MAX || withdrawn.includes(sha256)) stop(`${code} can't go out`);
  const at = last?.sha256 === sha256 ? last.at : `lang-${seq}/${sha256}.po`;
  if (at !== last?.at) {
    mkdirSync(`dist/lang-${seq}`, { recursive: true });
    writeFileSync(join("dist", at), bytes);
    console.log(`${name}: ${bytes.length} bytes`);
  }
  languages.push({ code, name, sha256, size: bytes.length, at });
}

const body = Buffer.from(JSON.stringify({ format: 1, seq, themes, languages, withdrawn }) + "\n");
if (body.length > INDEX_MAX) stop("the index is over 1 MB");
writeFileSync("dist/index/index.json", body);
writeFileSync("dist/index/index.json.sig", sign(null, Buffer.concat([CONTEXT, body]), key).toString("base64") + "\n");
console.log(`index ${seq}, ${themes.length} themes, ${fresh} new files${existsSync(`dist/art-${seq}`) ? ` in art-${seq}` : ""}`);
