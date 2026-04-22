import { Command } from "commander";
import { WebClient } from "@slack/web-api";
import { intro, outro, spinner } from "@clack/prompts";
import pc from "picocolors";
import { getToken } from "../config.js";

export const channelsCommand = new Command("channels").description("Work with Slack channels");

channelsCommand
  .command("list")
  .description("List channels you are a member of")
  .option("--all", "Include channels you are not a member of")
  .option("--archived", "Include archived channels")
  .action(async (options: { all?: boolean; archived?: boolean }) => {
    intro(pc.bgCyan(pc.black(" slack-web-cli ")));
    const s = spinner();
    s.start("Fetching channels...");

    const client = new WebClient(getToken());
    const channels: Array<{ name: string; id: string; is_private: boolean; num_members: number }> =
      [];
    let cursor: string | undefined;

    do {
      const res = await client.conversations.list({
        types: "public_channel,private_channel",
        exclude_archived: !options.archived,
        limit: 200,
        cursor,
      });

      for (const ch of res.channels ?? []) {
        if (options.all || ch.is_member) {
          channels.push({
            name: ch.name ?? "",
            id: ch.id ?? "",
            is_private: ch.is_private ?? false,
            num_members: ch.num_members ?? 0,
          });
        }
      }

      cursor = res.response_metadata?.next_cursor;
    } while (cursor);

    s.stop(`Found ${channels.length} channel(s).`);

    const sorted = channels.sort((a, b) => a.name.localeCompare(b.name));
    const nameWidth = Math.max(20, ...sorted.map((c) => c.name.length));

    console.log(
      `\n${pc.bold("Name".padEnd(nameWidth))}  ${pc.bold("ID".padEnd(12))}  ${pc.bold("Type".padEnd(8))}  ${pc.bold("Members")}`,
    );
    console.log("─".repeat(nameWidth + 32));

    for (const ch of sorted) {
      const type = ch.is_private ? pc.yellow("private") : pc.green("public ");
      console.log(`${ch.name.padEnd(nameWidth)}  ${ch.id.padEnd(12)}  ${type}   ${ch.num_members}`);
    }

    outro("Done.");
  });

channelsCommand
  .command("info <channel>")
  .description("Get details for a channel (name or ID)")
  .action(async (channel: string) => {
    intro(pc.bgCyan(pc.black(" slack-web-cli ")));
    const client = new WebClient(getToken());
    const res = await client.conversations.info({ channel });
    const ch = res.channel as Record<string, unknown>;
    console.log(`\n${pc.bold("Name:")}     ${ch.name}`);
    console.log(`${pc.bold("ID:")}       ${ch.id}`);
    console.log(`${pc.bold("Topic:")}    ${(ch.topic as Record<string, unknown>)?.value || "—"}`);
    console.log(`${pc.bold("Purpose:")} ${(ch.purpose as Record<string, unknown>)?.value || "—"}`);
    console.log(`${pc.bold("Members:")} ${ch.num_members}`);
    console.log(`${pc.bold("Private:")} ${ch.is_private}`);
    outro("Done.");
  });
