---
name: sendkit
description: Send Telegram messages from an agent through the SendKit MCP `telegram` tool, with the SendKit CLI (`@chandrap/sendkit`) as a fallback. Use when a user asks to send a Telegram message, mentions SendKit, wants to interact with the SendKit toolset, asks to verify SendKit manually, or needs to choose between the SendKit MCP and CLI workflows.
---

# SendKit

Send plain-text Telegram messages from a bot. Use the MCP tool when it is connected and the CLI when it is not.

## Choose a workflow

| Situation | Use |
| --- | --- |
| The SendKit `telegram` tool is available | MCP |
| The tool is not available, and you can run shell commands | CLI |
| The user asks for a terminal command, a script or a manual check | CLI |
| Neither is available | Tell the user that SendKit needs to be connected or installed |

Clients may prefix the tool name, for example `mcp__sendkit__telegram`. If your client loads tools on demand, search for it before falling back.

The MCP server and the CLI store their bot tokens separately, so they may send as different bots. Mention this when you switch from one to the other.

## Before sending

You need two values:

- **Chat ID**: a numeric Telegram ID. Group and channel IDs are negative, so keep the minus sign. Usernames such as `@name` are not supported. If the user has not given an ID, ask for it; a guessed ID can deliver the message to a stranger.
- **Message**: the text to send. Keep the user's wording when they supply it. Telegram accepts up to 4096 characters per message, and SendKit does not render Markdown or HTML.

A clear request to send a given message to a given chat is enough to proceed. If the recipient or content is unclear, confirm first, because SendKit cannot edit or delete a sent message.

## Send with MCP

Call `telegram` with exactly these fields:

```json
{
  "chat_id": 123456789,
  "chat_message": "Deployment finished"
}
```

`chat_id` is a number, not a string. The server supplies the bot token, so never pass one or ask for one in chat.

Success returns `Message sent to <chat id>`. Failure returns an error starting with `Message failed to send`.

## Send with the CLI

The CLI needs Node.js. Run it without installing:

```bash
npx -y @chandrap/sendkit telegram 123456789 'Deployment finished'
```

For a group or channel, or a message that starts with `-`, put `--` before the arguments:

```bash
npx -y @chandrap/sendkit telegram -- -1001234567890 '- Deployment finished'
```

Quote the message so that the shell passes it as one argument. Single quotes also stop the shell from expanding `$` and backticks; write an apostrophe inside them as `'\''`.

Check that the chat ID contains only digits and an optional leading minus sign. The CLI ignores trailing characters, so `123abc` would be sent to chat `123`.

Success prints `Message sent to <chat id> with message id: <message id>` and exits with 0. Failure prints the reason and exits with 1.

### First-time setup

If the CLI reports that a bot token is required, ask the user to run this in their own terminal with a token from [@BotFather](https://t.me/BotFather):

```bash
npx -y @chandrap/sendkit init --telegram-bot-token <bot-token>
```

This saves the token to `~/.config/sendkit/config.json` and replaces any token already there. The user should run it themselves because the token gives full control of the bot and should stay out of the conversation. For the same reason, do not print or read that file.

## Verify SendKit manually

1. Check that the CLI runs. This sends nothing:

   ```bash
   npx -y @chandrap/sendkit --help
   ```

2. With the user's agreement, send a short test message to a chat they choose, through the workflow they want to verify. A CLI test does not prove that the MCP server works, or the reverse.
3. Ask the user to confirm that the message arrived.

## Handle failures

| Error | Action |
| --- | --- |
| `TELEGRAM_BOT_TOKEN is not set` | Ask the user to set it in the MCP server's environment and restart the server |
| `Telegram bot token is required` | Follow the first-time setup |
| `Unauthorized` | The token is invalid or revoked; ask the user to replace it |
| `chat not found` | Check the ID, and that the user has started the bot or added it to the group |
| `bot was blocked by the user` | The recipient must unblock the bot |
| `expected number, received NaN` | The chat ID is not numeric; ask for the numeric ID |
| `message is too long` | Shorten the message, or offer to split it |
| `Too Many Requests` | Wait for the time that Telegram gives before trying again |

Fall back from MCP to the CLI when the tool is missing or its server cannot start. Errors from Telegram about the chat or the message will be the same in both, so fix the cause instead.

If a send times out or ends without a clear result, the message may have been delivered. Ask the user to check the chat before you retry, to avoid a duplicate.

## Report the result

Say that the message was sent only after a success response. Give the chat ID, and the message ID if one was returned. If it failed, give the reason and the next step.
