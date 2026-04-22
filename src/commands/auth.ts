import { Command } from "commander";
import { WebClient } from "@slack/web-api";
import { intro, outro } from "@clack/prompts";
import pc from "picocolors";
import { readConfig, writeConfig, getToken } from "../config.js";

export const authCommand = new Command("auth").description("Manage Slack authentication");

authCommand
  .command("set-token <token>")
  .description("Save a Slack user/bot token")
  .action((token: string) => {
    writeConfig({ ...readConfig(), token });
    console.log(pc.green("Token saved."));
  });

authCommand
  .command("whoami")
  .description("Show the authenticated user")
  .action(async () => {
    intro(pc.bgCyan(pc.black(" slack-web-cli ")));
    const client = new WebClient(getToken());
    const res = await client.auth.test();
    console.log(`User:      ${pc.cyan(res.user as string)}`);
    console.log(`Team:      ${pc.cyan(res.team as string)}`);
    console.log(`User ID:   ${res.user_id}`);
    console.log(`Team ID:   ${res.team_id}`);
    outro("Done.");
  });
