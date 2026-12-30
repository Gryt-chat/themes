import assert from "node:assert";
import { test } from "node:test";
import { pack } from "./pack.mjs";

const head = '# Norwegian\nmsgid ""\nmsgstr ""\n"Language: nb\\n"';
const old = pack(`${head}\n\nmsgid "Gone"\nmsgstr "Borte"\n\nmsgid "Search"\nmsgstr "Let"\n`, "");

test("only translated lines go in, a newer line wins, and lines older apps use stay", () => {
  const now = pack(`${head}\n\n#: a.rs\nmsgid "Search"\nmsgstr "Søk"\n\nmsgid "New"\nmsgstr ""\n\n#, fuzzy\nmsgid "Guess"\nmsgstr "Gjett"\n\nmsgid "{count} file"\nmsgid_plural "{count} files"\nmsgstr[0] "{count} fil"\nmsgstr[1] "{count} filer"\n`, old);
  assert.equal(now, 'msgid ""\nmsgstr ""\n"Language: nb\\n"\n\nmsgid "Gone"\nmsgstr "Borte"\n\nmsgid "Search"\nmsgstr "Søk"\n\nmsgid "{count} file"\nmsgid_plural "{count} files"\nmsgstr[0] "{count} fil"\nmsgstr[1] "{count} filer"\n');
});
