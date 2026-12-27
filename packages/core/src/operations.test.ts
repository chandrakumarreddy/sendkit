import { afterEach, expect, test } from "bun:test";
import { sendTelegramMessage } from "./operations";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("reports Telegram's reason when a message is rejected", async () => {
  globalThis.fetch = (async () =>
    Response.json(
      {
        ok: false,
        error_code: 429,
        description: "Too Many Requests: retry after 5",
        parameters: { retry_after: 5 },
      },
      { status: 429 },
    )) as unknown as typeof fetch;

  await expect(
    sendTelegramMessage({ bot_token: "t", chat_id: 1, chat_message: "x" }),
  ).rejects.toThrow("Too Many Requests: retry after 5");
});
