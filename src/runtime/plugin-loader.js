import { readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Loads JavaScript plugins lazily from one directory.
 *
 * Supported plugin contracts:
 *   export async function register(api) {}
 * or
 *   export default { register(api) {} }
 *
 * Plugin APIs from the original bot must be adapted to this contract only
 * after their actual command dispatcher and plugin files are available.
 */
export class PluginLoader {
  constructor({ directory, api, logger = console }) {
    this.directory = path.resolve(directory);
    this.api = api;
    this.logger = logger;
    this.loaded = new Map();
  }

  async loadAll() {
    let entries;
    try {
      entries = await readdir(this.directory, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") {
        this.logger.warn?.(`Plugin directory not found: ${this.directory}`);
        return [];
      }
      throw error;
    }

    const files = entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".js"))
      .map((entry) => entry.name)
      .sort();

    const results = [];
    for (const file of files) {
      try {
        results.push(await this.load(file));
      } catch (error) {
        this.logger.error?.(`Plugin load failed: ${file}`, error);
        results.push({ file, ok: false, error });
      }
    }
    return results;
  }

  async load(file) {
    if (path.basename(file) !== file || !file.endsWith(".js")) {
      throw new Error("Plugin path must be a plain .js filename");
    }
    if (this.loaded.has(file)) return this.loaded.get(file);

    const url = pathToFileURL(path.join(this.directory, file)).href;
    const module = await import(url);
    const register = module.register ?? module.default?.register;

    if (typeof register !== "function") {
      throw new TypeError(`Plugin ${file} must export register(api)`);
    }

    await register(this.api);
    const record = { file, ok: true, loadedAt: Date.now() };
    this.loaded.set(file, record);
    this.logger.info?.(`Plugin loaded: ${file}`);
    return record;
  }
}
