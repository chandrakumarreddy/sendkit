import { Command } from "commander";

const program = new Command();

type telegramMessage = {
  message_id: number;
  from: {
    id: number;
    is_bot: boolean;
    first_name: string;
    username: string;
    language_code: string;
  };
  chat: {
    id: number;
    first_name: string;
    username: string;
    type: "private";
  };
  date: number;
  text: string;
};

type telegramResponse = {
  ok: boolean;
  error_code?: number;
  description?: string;
  result: telegramMessage;
};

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
    const telegramApiUrl = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`;
    try {
      const response = await fetch(telegramApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ chat_id: chatId, text: chatMessage }),
      });
      const data = (await response.json()) as telegramResponse;
      if (!response.ok || !data.ok) {
        const error = data.description || "Failed to send message";
        console.error("Failed to send message", error);
        process.exit(1);
      }
      const messageId = data.result.message_id;
      console.log(
        `Message sent to ${data.result.chat?.id} with message id: ${messageId}`,
      );
      process.exit(0);
    } catch (error) {
      console.error(error);
      process.exit(1);
    }
  });

program.parseAsync(process.argv).catch((error) => {
  console.error(error);
  process.exit(1);
});
