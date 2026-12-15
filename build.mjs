// Sinh site tĩnh vào dist/ từ content.mjs + src/. Không cần cài thư viện.
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "./src/pages.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
const publicDir = join(root, "public");
const slashes = (path) => path.replaceAll("\\", "/");

// Ghi đè rồi mới dọn file thừa, không xóa sạch dist/ trước: `npm run dev` và
// `npm run build` có thể chạy cùng lúc mà không làm mất trang của nhau.
const output = pages();
const keep = new Set(["styles.css", "main.js", ...output.map(({ path }) => path)]);

await mkdir(join(dist, "works"), { recursive: true });
if (existsSync(publicDir)) {
  await cp(publicDir, dist, { recursive: true });
  for (const file of await readdir(publicDir, { recursive: true })) keep.add(slashes(file));
}
for (const file of ["styles.css", "main.js"]) await cp(join(root, "src", file), join(dist, file));
for (const { path, html } of output) await writeFile(join(dist, path), html);

for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const full = join(entry.parentPath, entry.name);
  if (!keep.has(slashes(full.slice(dist.length + 1)))) await rm(full, { force: true });
}

console.log(`Đã dựng ${output.length} trang vào dist/`);