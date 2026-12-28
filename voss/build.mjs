// Sinh site tĩnh vào voss/dist/ từ ../content.mjs + content.mjs + src/.
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "./src/pages.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
const publicDir = join(root, "..", "public"); // ảnh dùng chung với bản gốc
const assets = ["styles.css", "main.js", "fox.js", "flow.js", "paper.js", "icon.svg", "icon.png", "apple-touch-icon.png"];
const output = pages();
const keep = new Set([...assets, ...output.map((p) => p.path)]);

await mkdir(join(dist, "work"), { recursive: true });
if (existsSync(publicDir)) {
  await cp(publicDir, dist, { recursive: true });
  for (const file of await readdir(publicDir, { recursive: true })) keep.add(file.replaceAll("\\", "/"));
}
for (const file of assets) await cp(join(root, "src", file), join(dist, file));
for (const { path, html } of output) await writeFile(join(dist, path), html);

// Dọn file cũ sau khi ghi, để trang đang xem không bị mất giữa chừng.
for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
  const full = join(entry.parentPath, entry.name);
  if (entry.isFile() && !keep.has(full.slice(dist.length + 1).replaceAll("\\", "/"))) await rm(full, { force: true });
}

console.log(`Đã dựng ${output.length} trang vào voss/dist/`);
