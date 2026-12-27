import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { sendTelegramMessage, telegramMessageInputSchema } from "@chandrap/sendkit-core";

function getBotToken() {
  const bot_token = process.env.TELEGRAM_BOT_TOKEN;
  if (!bot_token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not set");
  }
  return bot_token;
}

serveStdio(() => {
  const server = new McpServer({ name: "sendkit", version: "1.0.0" });

  server.registerTool(
    "telegram",
    {
      description: "Send a message to a Telegram chat",
      inputSchema: telegramMessageInputSchema.shape,
    },
    async (input) => {
      try {
        const bot_token = getBotToken();
        const response = await sendTelegramMessage({
          bot_token,
          ...input,
        });
        return {
          content: [{ type: "text", text: `Message sent to ${input.chat_id}` }],
          structuredOutput: response,
        };
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Message failed to send ${reason}` }],
          isError: true,
        };
      }
    },
  );

  return server;
});
