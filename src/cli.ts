#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Command } from "commander";
import { authCommand } from "./commands/auth.js";
import { channelsCommand } from "./commands/channels.js";
import { messagesCommand } from "./commands/messages.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, "..", "package.json"), "utf-8"));

const program = new Command();

program.name("slack-web-cli").description("A CLI for the Slack Web API").version(pkg.version);

program.addCommand(authCommand);
program.addCommand(channelsCommand);
program.addCommand(messagesCommand);

program.parse();
