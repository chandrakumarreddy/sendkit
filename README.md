# sendkit

Send Telegram messages from the command line or from TypeScript.

| Package                          | Description                                                 |
| -------------------------------- | ----------------------------------------------------------- |
| [`packages/cli`](packages/cli)   | `@chandrap/sendkit` command-line interface                  |
| [`packages/core`](packages/core) | `@chandrap/sendkit-core`, schemas and `sendTelegramMessage` |

## Setup

Requires [Bun](https://bun.com) and a bot token from [@BotFather](https://t.me/BotFather).

```bash
bun install
```

Set the token in a `.env` file at the repo root:

```bash
TELEGRAM_BOT_TOKEN=your-bot-token
```

## CLI

```bash
bun dev:cli telegram <chat id> <chat message>
```

```bash
bun dev:cli telegram 123456789 "Hello from sendkit"
```

## Core

Workspace packages can depend on `"@chandrap/sendkit-core": "workspace:*"`:

```ts
import { sendTelegramMessage } from "@chandrap/sendkit-core";

const { message_id } = await sendTelegramMessage({
  bot_token: process.env.TELEGRAM_BOT_TOKEN!,
  chat_id: 123456789,
  chat_message: "Hello from sendkit",
});
```

Input is validated with Zod, and the call throws if validation or sending fails.

## Development

```bash
bun typecheck
```
