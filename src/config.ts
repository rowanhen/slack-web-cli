import { homedir } from "node:os";
import { join } from "node:path";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const CONFIG_DIR = join(homedir(), ".slack-web-cli");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

interface Config {
  token?: string;
}

export function readConfig(): Config {
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
  } catch {
    return {};
  }
}

export function writeConfig(config: Config): void {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function getToken(): string {
  const token = process.env.SLACK_TOKEN ?? readConfig().token;
  if (!token) {
    console.error("No Slack token found. Run: slack-web-cli auth set-token <token>");
    process.exit(1);
  }
  return token;
}
