import { execFileSync } from "node:child_process";
import { cp, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { build } from "vite";

const project = fileURLToPath(new URL("../", import.meta.url));
const output = join(project, "dist");
await mkdir(output, { recursive: true });

await Promise.all(["index.html", "landing.css", "assets", ".nojekyll"].map(path =>
  cp(join(project, path), join(output, path), { recursive: true }),
));

for (const framework of ["react", "vue"]) {
  await build({
    root: join(project, framework),
    configFile: false,
    publicDir: false,
    base: "./",
    plugins: framework === "vue" ? [vue()] : [],
    build: {
      outDir: join(output, framework),
      emptyOutDir: true,
    },
  });
}

execFileSync(process.execPath, [
  join(project, "node_modules", "@angular", "cli", "bin", "ng.js"), "build",
], { cwd: join(project, "angular"), stdio: "inherit" });
