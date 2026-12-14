// Run after react-scripts build. The resulting HTML can be opened via file://.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const build = path.join(root, "build");
const output = path.join(root, "design", "sound-check.html");
const read = (name) => fs.readFileSync(path.join(build, name), "utf8");
const base64 = (name) => fs.readFileSync(path.join(build, name), "base64");
const mime = {
  ".svg": "image/svg+xml",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
};

function dataURL(name) {
  const type = mime[path.extname(name)];
  if (!type) throw new Error(`Unknown asset type for ${name}`);
  return `data:${type};base64,${base64(name)}`;
}

const { files, entrypoints } = JSON.parse(read("asset-manifest.json"));
const assets = Object.values(files).map((url) => url.replace(/^.*?static\//, "static/"));
// Register lazy chunks before the entrypoint so webpack never requests them.
function bundles(extension) {
  const chunks = assets.filter((file) => !entrypoints.includes(file)).sort();
  return [...chunks, ...entrypoints].filter((file) => file.endsWith(extension));
}

const styles = bundles(".css").map((file) => {
  const css = read(file)
    .replace(/\/\*# sourceMappingURL=.*?\*\//g, "")
    .replace(/url\(["']?[^)"']*?(static\/media\/[^)"']+)["']?\)/g, (_, asset) => `url("${dataURL(asset)}")`);
  return `<style data-href="${file}">${css}</style>`;
}).join("\n");

const escapeScript = (source) => source.replace(/<\/script/gi, "<\\/script");
const scripts = bundles(".js").map((file) => {
  // CRA emits <webpack runtime>.p + "static/media/..." for imported files.
  const js = read(file)
    .replace(/\/\/# sourceMappingURL=.*$/gm, "")
    .replace(/(?:[\w$]+\.p\s*\+\s*)?["']\/?(static\/media\/[^"']+)["']/g, (_, asset) => JSON.stringify(dataURL(asset)));
  return `<script>${escapeScript(js)}</script>`;
}).join("\n");

if (!scripts || !styles || /static\/media\//.test(scripts + styles)) {
  throw new Error("Could not inline all CRA assets. Check build/asset-manifest.json.");
}

const logos = {};
for (const file of fs.readdirSync(path.join(build, "logos")).sort()) {
  if (mime[path.extname(file)]) logos[file] = dataURL(`logos/${file}`);
}

// The worker can run directly from a blob without file:// fetch or CORS.
const worker = [
  read("pawn/inference.js"),
  `self.__pawnWeights="${base64("pawn/model.safetensors")}";`,
  read("pawn/worker.js"),
].join("\n");
// A worker opened from file:// cannot fetch a second blob from the page's
// opaque origin. Serve just Stockfish's wasm request from inside that worker.
const hintWorker = [
  `const fetchResource = self.fetch.bind(self);
   self.fetch = (url, options) => {
     if (url !== "stockfish.wasm") return fetchResource(url, options);
     const bytes = Uint8Array.from(atob("${base64("stockfish/stockfish-19-lite-single.wasm")}"), c => c.charCodeAt(0));
     return Promise.resolve(new Response(bytes, { headers: { "Content-Type": "application/wasm" } }));
   };`,
  read("stockfish/stockfish-19-lite-single.js"),
].join("\n");
const setup = `<script>
window.__portfolioLogos = ${JSON.stringify(logos)};
window.__pawnWorkerURL = URL.createObjectURL(new Blob([${escapeScript(JSON.stringify(worker))}], { type: "text/javascript" }));
window.__hintWorkerURL = URL.createObjectURL(new Blob([${escapeScript(JSON.stringify(hintWorker))}], { type: "text/javascript" })) + "#stockfish.wasm";
</script>`;

const notices = [
  "pawn/LICENSE.txt", "stockfish/SOURCE.txt", "stockfish/COPYING.txt",
  "logos/devicon-license.txt", "logos/sources.txt",
  ...fs.readdirSync(path.join(build, "static/js")).sort()
    .filter((name) => name.endsWith(".LICENSE.txt")).map((name) => `static/js/${name}`),
].map((name) => `${name}\n${read(name)}`);
const fonts = path.join(root, "src/assets/fonts");
for (const name of fs.readdirSync(fonts).sort()) {
  if (name.endsWith("LICENSE.txt")) notices.push(`${name}\n${fs.readFileSync(path.join(fonts, name), "utf8")}`);
}
for (const name of ["chess.js", "lucide-react", "react", "react-dom", "three", "motion", "animejs", "emailjs-com"]) {
  const dir = path.join(root, "node_modules", name);
  const license = fs.readdirSync(dir).find((file) => /^license(\.md|\.txt)?$/i.test(file));
  notices.push(`${name}\n${fs.readFileSync(path.join(dir, license), "utf8")}`);
}

const credits = escapeScript(notices.join("\n\n").replaceAll("\u2014", "-"));
const html = read("index.html")
  .replace(/<script\b[^>]*\bsrc="[^"]+\.js"[^>]*><\/script>/gi, "")
  .replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi, "")
  .replace(/href="[^"]*\/mark\.svg"/, () => `href="${dataURL("mark.svg")}"`)
  .replace("</head>", () => `${styles}\n${setup}\n</head>`)
  .replace("</body>", () => `${scripts}\n<script type="text/plain" id="credits">${credits}</script></body>`);

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, html);
console.log(`Wrote design/sound-check.html (${(Buffer.byteLength(html) / 1048576).toFixed(2)} MiB)`);
