import {
  TelegramMessageOptions,
  telegramMessageOptionsSchema,
  telegramResponseOutputSchema,
  TelegramSendMessageRequest,
  TelegramResponseOutput,
  telegramSendMessageResponseSchema,
} from "./schemas";

export const sendTelegramMessage = async (
  input: TelegramMessageOptions,
): Promise<TelegramResponseOutput> => {
  const parsedInput = telegramMessageOptionsSchema.parse(input);
  const requestBody: TelegramSendMessageRequest = {
    chat_id: parsedInput.chat_id,
    text: parsedInput.chat_message,
  };
  const response = await fetch(
    `https://api.telegram.org/bot${parsedInput.bot_token}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: await Response.json(requestBody).text(),
    },
  );
  const data = telegramSendMessageResponseSchema.parse(await response.json());
  if (!response.ok || !data.ok || !data.result) {
    throw new Error(data.description || "Failed to send message");
  }
  return telegramResponseOutputSchema.parse({
    ok: response.ok,
    message_id: data.result.message_id,
    chat_id: parsedInput.chat_id,
  });
};
