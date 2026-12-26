/* Makes data/tour-list.js (name, places and length of every tour) from tours.html, for My profile and the team page.
   Run after adding or renaming a tour:  node tools/build-tour-list.js */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "tours.html"), "utf8"), src = html.slice(html.indexOf("const T=[") + 8);
let depth = 0, i = 0, quote = null;
for (; i < src.length; i++) {
  const c = src[i];
  if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
  if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
  if (c === "[") depth++;
  if (c === "]" && --depth === 0) break;
}
const plain = s => String(s).replace(/&amp;/g, "&");
const list = JSON.parse(JSON.stringify(eval(src.slice(0, i + 1)))).filter(t => t[11]).map(t => ({
  id: t[11], t: plain(t[0]), c: plain(t[1]), d: +(/(\d+) Days/.exec(t[3]) || [0, 0])[1], r: plain(t[2]).split(" → ").map(x => x.trim())
}));
fs.writeFileSync(path.join(root, "data/tour-list.js"), "/* Made by tools/build-tour-list.js from tours.html. Do not edit by hand. */\nwindow.LY_TOURS=[\n" + list.map(x => JSON.stringify(x)).join(",\n") + "\n];\n");
console.log(list.length + " tours");
