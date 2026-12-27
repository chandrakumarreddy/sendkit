import { Command } from "commander";
import { sendTelegramMessage } from "sendkit-core";
import { homedir } from "node:os";
import { z } from "zod";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const program = new Command();

program.name("sendkit").description("Sendkit for telegram bot");

const configPath = join(homedir(), ".config", "sendkit", "config.json");
const cliConfigSchema = z.object({
  telegramBotToken: z.string().min(1).optional(),
});

const writeTelegramBotToken = (token: string) => {
  mkdirSync(dirname(configPath), { recursive: true });
  writeFileSync(
    configPath,
    `${JSON.stringify({ telegramBotToken: token }, null, 2)}\n`,
    {
      mode: 0o600,
    },
  );
};

const readTelegramBotToken = () => {
  if (!existsSync(configPath)) {
    throw new Error("Telegram bot token is required, Run sendkit init");
  }
  const config = cliConfigSchema.parse(
    JSON.parse(readFileSync(configPath, "utf-8")),
  );

  const token = config.telegramBotToken;

  if (!token) {
    throw new Error("Telegram bot token is required. Run sendkit inint");
  }

  return token;
};

program
  .command("init")
  .description("inialitize sendkit")
  .requiredOption(
    "--telegram-bot-token <bot-token>",
    "Please provide your telegram bot token",
  )
  .action(({ telegramBotToken }) => {
    writeTelegramBotToken(telegramBotToken);
    console.log(`Saved sendkit config cli to ${configPath}`);
  });

program
  .command("telegram")
  .description("Telegram commands")
  .argument("<chat id>", "Telegram chatid")
  .argument("<chat message>", "Telegram chat message")
  .action(async (chatId, chatMessage) => {
    try {
      const data = await sendTelegramMessage({
        bot_token: readTelegramBotToken(),
        chat_id: parseInt(chatId),
        chat_message: chatMessage,
      });
      console.log(
        `Message sent to ${data.chat_id} with message id: ${data.message_id}`,
      );
      process.exit(0);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.error(`Message failed to send ${reason}`);
      process.exit(1);
    }
  });

program.parseAsync(process.argv).catch((error) => {
  console.error(error);
  process.exit(1);
});
