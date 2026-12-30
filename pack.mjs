// A .po file with only its translated lines, plus the lines the previous one had for older versions of the app.
export function pack(po, before) {
  const [header, ...blocks] = po.replaceAll("\r\n", "\n").trimEnd().split(/\n\s*\n/);
  const lines = new Map();
  for (const block of [...before.trimEnd().split(/\n\s*\n/).slice(1), ...blocks]) {
    if (/^#,.*fuzzy/m.test(block)) continue;
    const kept = block.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    const at = kept.findIndex((l) => l.startsWith("msgstr"));
    if (at < 0 || kept.slice(at).join("").replace(/msgstr(\[\d+\])?/g, "").replace(/["\s]/g, "") === "") continue;
    lines.set(kept.slice(0, at).join("\n"), kept.slice(at).join("\n"));
  }
  return [header.split("\n").filter((l) => !l.startsWith("#")).join("\n"), ...[...lines].map(([id, text]) => `${id}\n${text}`)].join("\n\n") + "\n";
}
