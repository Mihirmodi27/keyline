/**
 * What the skill's scripts need to run as programs as well as be imported.
 */
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * Whether the module at `url` (pass `import.meta.url`) is the script node was
 * started with. Compared as real paths, so it holds when the script is reached
 * through a symlink (node_modules/.bin, a linked skill folder, /tmp on macOS),
 * where argv names the link and import.meta.url the file.
 */
export function isMain(url) {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(url));
  } catch {
    return false;
  }
}
