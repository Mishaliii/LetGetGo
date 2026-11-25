import { defineConfig } from "vitest/config";
import fs from "fs";
import path from "path";

function readEnv(filePath: string) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, "utf8");
  const res: Record<string, string> = {};
  for (const line of content.split("\n")) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (m && m[1]) {
      let v = m[2] || "";
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      res[m[1]] = v.trim();
    }
  }
  return res;
}

export default defineConfig({
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: ["e2e/**", "node_modules/**"],
    env: {
      ...readEnv(path.resolve(__dirname, "../../.env.local")),
      ...readEnv(path.resolve(__dirname, ".env.local"))
    }
  }
});
