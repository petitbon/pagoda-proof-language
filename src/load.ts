import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import YAML from "yaml";

export async function loadStructuredFile<T>(filePath: string): Promise<T> {
  const raw = await readFile(filePath, "utf8");
  const extension = extname(filePath).toLowerCase();

  if ([".yaml", ".yml"].includes(extension)) {
    return YAML.parse(raw) as T;
  }

  if (extension === ".json") {
    return JSON.parse(raw) as T;
  }

  throw new Error(`Unsupported file extension for ${filePath}. Use .yaml, .yml, or .json.`);
}
