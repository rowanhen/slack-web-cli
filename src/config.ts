import { homedir } from "node:os";
import { join } from "node:path";
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";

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
  mkdirSync(CONFIG_DIR, { recursive: true, mode: 0o700 });
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), { mode: 0o600 });
  chmodSync(CONFIG_FILE, 0o600);
}

export function getToken(): string {
  const token = process.env.SLACK_TOKEN ?? readConfig().token;
  if (!token) {
    console.error("No Slack token found. Run: slack-web-cli auth set-token <token>");
    process.exit(1);
  }
  return token;
}
