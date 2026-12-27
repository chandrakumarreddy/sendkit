import { z } from "zod";

export const telegramMessageInputSchema = z
  .object({
    chat_id: z.number(),
    chat_message: z.string(),
  })
  .strict();

export const telegramMessageOptionsSchema = telegramMessageInputSchema
  .extend({
    bot_token: z.string(),
  })
  .strict();

export const telegramSendMessageRequestSchema = z
  .object({
    chat_id: z.number(),
    text: z.string(),
  })
  .strict();

export const telegramSendMessageResponseSchema = z
  .object({
    ok: z.boolean(),
    result: z
      .object({
        message_id: z.number(),
      })
      .optional(),
    error_code: z.number().optional(),
    description: z.string().optional(),
  });

export const telegramResponseOutputSchema = z.object({
  ok: z.boolean(),
  message_id: z.number(),
  chat_id: z.number(),
});

export type TelegramMessageInput = z.infer<typeof telegramMessageInputSchema>;
export type TelegramMessageOptions = z.infer<
  typeof telegramMessageOptionsSchema
>;
export type TelegramSendMessageRequest = z.infer<
  typeof telegramSendMessageRequestSchema
>;
export type TelegramSendMessageResponse = z.infer<
  typeof telegramSendMessageResponseSchema
>;
export type TelegramResponseOutput = z.infer<
  typeof telegramResponseOutputSchema
>;
