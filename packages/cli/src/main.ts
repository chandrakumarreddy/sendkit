import { Command } from "commander";
import { sendTelegramMessage, TelegramMessageOptions } from "sendkit-core";

const program = new Command();

program
  .name("sendkit")
  .description("Sendkit for telegram bot")
  .command("telegram")
  .description("Telegram commands")
  .argument("<chat id>", "Telegram chatid")
  .argument("<chat message>", "Telegram chat message")
  .action(async (chatId, chatMessage) => {
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      console.error("TELEGRAM_BOT_TOKEN is not set");
      process.exit(1);
    }
    if (!chatId) {
      console.error("Chat id is required");
      process.exit(1);
    }
    if (!chatMessage) {
      console.error("Chat message is required");
      process.exit(1);
    }

    try {
      const data = await sendTelegramMessage({
        bot_token: process.env.TELEGRAM_BOT_TOKEN,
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
