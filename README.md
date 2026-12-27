# sendkit

Send Telegram messages from the command line, TypeScript or an MCP client.

| Package                                    | Description                                                 |
| ------------------------------------------ | ----------------------------------------------------------- |
| [`packages/cli`](packages/cli)             | `@chandrap/sendkit`, command-line interface                 |
| [`packages/core`](packages/core)           | `@chandrap/sendkit-core`, schemas and `sendTelegramMessage` |
| [`packages/local-mcp`](packages/local-mcp) | `@chandrap/sendkit-local-mcp`, MCP server over stdio        |
| [`apps/remote-mcp`](apps/remote-mcp)       | `remote-mcp`, MCP server over HTTP with Clerk OAuth         |

## Setup

Requires [Bun](https://bun.com) and a bot token from [@BotFather](https://t.me/BotFather).

```bash
bun install
bun run build:core
```

The other packages import the built output of core, so rebuild it after changing `packages/core`.

## CLI

Save the bot token to `~/.config/sendkit/config.json`:

```bash
bun dev:cli init --telegram-bot-token <bot token>
```

Send a message:

```bash
bun dev:cli telegram <chat id> <chat message>
```

```bash
bun dev:cli telegram 123456789 "Hello from sendkit"
```

## Core

```bash
bun add @chandrap/sendkit-core
```

```ts
import { sendTelegramMessage } from "@chandrap/sendkit-core";

const { message_id } = await sendTelegramMessage({
  bot_token: process.env.TELEGRAM_BOT_TOKEN!,
  chat_id: 123456789,
  chat_message: "Hello from sendkit",
});
```

Input is validated with Zod, and the call throws if validation or sending fails.

## MCP servers

Both servers expose one tool, `telegram`, which takes `chat_id` (number) and `chat_message` (string).

### Local

Runs over stdio and reads the token from `TELEGRAM_BOT_TOKEN`. Example client config:

```json
{
  "mcpServers": {
    "sendkit": {
      "command": "bun",
      "args": ["/path/to/sendkit/packages/local-mcp/src/index.ts"],
      "env": {
        "TELEGRAM_BOT_TOKEN": "your-bot-token"
      }
    }
  }
}
```

### Remote

| Variable                | Required | Description              |
| ----------------------- | -------- | ------------------------ |
| `CLERK_PUBLISHABLE_KEY` | Yes      | Clerk publishable key    |
| `CLERK_SECRET_KEY`      | Yes      | Clerk secret key         |
| `PORT`                  | No       | Port, defaults to `3000` |

Set them in a `.env` file at the repo root, then start the server on `127.0.0.1`:

```bash
bun dev:remote-server
```

The endpoint is `POST /<bot token>/mcp` and requires a Clerk OAuth bearer token. The URL contains the bot token, so treat it as a secret and keep it out of logs.

## Development

```bash
bun run build
bun typecheck
bun lint
bun format
```

## Release

Check the package contents before publishing:

```bash
bun release:pack:core
bun release:pack:cli
bun release:pack:local-mcp
```

Publish core first, since the other packages depend on it. Run `bun publish` from each package folder; unlike `npm publish`, it replaces `workspace:*` with the real version.
