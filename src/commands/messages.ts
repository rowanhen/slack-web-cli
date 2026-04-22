import { Command } from "commander";
import { WebClient } from "@slack/web-api";
import { intro, outro, spinner } from "@clack/prompts";
import pc from "picocolors";
import { getToken } from "../config.js";

export const messagesCommand = new Command("messages").description("Read and send Slack messages");

messagesCommand
  .command("list <channel>")
  .description("List recent messages in a channel (name or ID)")
  .option("-n, --count <n>", "Number of messages to fetch", "20")
  .action(async (channel: string, options: { count: string }) => {
    intro(pc.bgCyan(pc.black(" slack-web-cli ")));
    const s = spinner();
    s.start("Fetching messages...");

    const client = new WebClient(getToken());
    const limit = parseInt(options.count, 10);

    const history = await client.conversations.history({ channel, limit });
    s.stop(`Fetched ${history.messages?.length ?? 0} message(s).`);

    const messages = (history.messages ?? []).reverse();
    console.log("");

    for (const msg of messages) {
      const ts = msg.ts ? new Date(parseFloat(msg.ts) * 1000).toLocaleString() : "?";
      const user = msg.user ? pc.cyan(`<@${msg.user}>`) : pc.yellow(msg.username ?? "bot");
      console.log(`${pc.dim(ts)}  ${user}`);
      console.log(`  ${msg.text ?? ""}`);
      console.log("");
    }

    outro("Done.");
  });

messagesCommand
  .command("send <channel> <text>")
  .description("Send a message to a channel")
  .action(async (channel: string, text: string) => {
    intro(pc.bgCyan(pc.black(" slack-web-cli ")));
    const client = new WebClient(getToken());
    await client.chat.postMessage({ channel, text });
    outro(pc.green("Message sent."));
  });

messagesCommand
  .command("search <query>")
  .description("Search messages across your workspace")
  .option("-n, --count <n>", "Number of results", "10")
  .action(async (query: string, options: { count: string }) => {
    intro(pc.bgCyan(pc.black(" slack-web-cli ")));
    const s = spinner();
    s.start("Searching...");

    const client = new WebClient(getToken());
    const res = await client.search.messages({ query, count: parseInt(options.count, 10) });
    const matches = res.messages?.matches ?? [];
    s.stop(`Found ${matches.length} result(s).`);
    console.log("");

    for (const msg of matches) {
      const ts = msg.ts ? new Date(parseFloat(msg.ts) * 1000).toLocaleString() : "?";
      console.log(`${pc.bold(`#${msg.channel?.name ?? msg.channel?.id}`)}  ${pc.dim(ts)}`);
      console.log(`  ${msg.text ?? ""}`);
      console.log("");
    }

    outro("Done.");
  });
