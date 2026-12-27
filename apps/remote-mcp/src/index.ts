import {
  createMcpHandler,
  McpServer,
  WebStandardStreamableHTTPServerTransport,
} from "@modelcontextprotocol/server";
import { Hono } from "hono";
import { sendTelegramMessage, telegramMessageInputSchema } from "sendkit-core";

const createServer = (botToken: string) => {
  const server = new McpServer({ name: "sendkit", version: "1.0.0" });

  server.registerTool(
    "telegram",
    {
      description: "Send a message to a Telegram chat",
      inputSchema: telegramMessageInputSchema,
    },
    async (input) => {
      try {
        const response = await sendTelegramMessage({
          bot_token: botToken,
          ...input,
        });
        return {
          content: [{ type: "text", text: `Message sent to ${input.chat_id}` }],
          structuredContent: response,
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
};

const app = new Hono();

app.post("/:botToken/mcp", async (c) => {
  const botToken = c.req.param("botToken");

  const server = createServer(botToken);

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);

  try {
    return await transport.handleRequest(c.req.raw);
  } finally {
    await server.close();
  }
});

app.all("/:botToken/mcp", (c) => {
  return c.json({ error: "Method not allowed" }, 405, { Allow: "POST" });
});

app.notFound((c) => {
  return c.json({ error: "Not found" }, 404);
});

export default {
  hostname: "127.0.0.1",
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
