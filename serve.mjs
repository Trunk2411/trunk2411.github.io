// Máy chủ xem thử: dựng lại khi content.mjs hoặc src/ thay đổi.
import { createServer } from "node:http";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { watch } from "node:fs";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
const port = Number(process.env.PORT) || 4173;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".mp4": "video/mp4", ".webm": "video/webm", ".woff2": "font/woff2",
};

// Chạy ở tiến trình riêng để luôn nạp bản mới của các module đã sửa.
const rebuild = () => spawnSync(process.execPath, [join(root, "build.mjs")], { stdio: "inherit" });
rebuild();

let timer;
const onChange = () => { clearTimeout(timer); timer = setTimeout(rebuild, 120); };
watch(join(root, "src"), onChange);
watch(join(root, "content.mjs"), onChange);

createServer(async (req, res) => {
  const send = (status, file, body) => {
    res.writeHead(status, { "Content-Type": types[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    res.end(body);
  };
  try {
    let path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(dist, path));
    if (!file.startsWith(dist + sep)) throw new Error("outside dist");
    send(200, file, await readFile(file));
  } catch {
    send(404, "404.html", await readFile(join(dist, "404.html")).catch(() => "Not found"));
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
