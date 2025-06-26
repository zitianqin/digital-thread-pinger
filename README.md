# Digital Thread Pinger

A Discord bot that allows users to schedule messages to be sent at specific times. Perfect for digital directors and teams who need to send timed reminders and announcements.

## Features

- **Message Scheduling**: Schedule messages to be sent at specific dates and times
- **Anonymous Messages**: Option to send messages anonymously
- **File Attachments**: Support for up to 10 media attachments via URLs
- **Global Deployment**: Works across all Discord servers your bot is in
- **Persistent Storage**: Messages are stored locally and persist between bot restarts

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (version 16 or higher)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- A Discord account and access to Discord Developer Portal

## Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd digital-thread-pinger
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp env.example .env
   ```

   Edit the `.env` file with your Discord bot credentials:

   ```env
   DISCORD_TOKEN=your_bot_token_here
   DISCORD_CLIENT_ID=your_client_id_here
   DEBUG=false
   ```

## Discord Bot Setup

### 1. Create a Discord Application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Give your application a name (e.g., "Digital Thread Pinger")
4. Copy the **Application ID** (this is your `DISCORD_CLIENT_ID`)

### 2. Create a Bot

1. In your application, go to the "Bot" section
2. Click "Add Bot"
3. Under the "Token" section, click "Reset Token" or "Copy"
4. Copy the token (this is your `DISCORD_TOKEN`)

### 3. Configure Bot Permissions

1. In the "Bot" section, scroll down to "Privileged Gateway Intents"
2. Enable "Server Members Intent" (if needed for future features)
3. Go to the "OAuth2" > "URL Generator" section
4. Select the following scopes:
   - `bot`
   - `applications.commands`
5. Select the following bot permissions:
   - Send Messages
   - Use Slash Commands
   - Read Message History
   - Attach Files
   - Embed Links
6. Copy the generated URL and use it to invite your bot to your server

## Development Guide

### Project Structure

```
digital-thread-pinger/
├── src/
│   ├── commands/
│   │   ├── admin/
│   │   │   └── processPipeline.js    # Admin command for manual pipeline processing
│   │   └── reminder/
│   │       ├── scheduleMessage.js    # Main scheduling command
│   │       └── scheduledMessages.js  # Message management
│   ├── buttons.js                    # Discord button components
│   ├── constants.json               # Bot constants
│   ├── dataStore.js                 # Data persistence logic
│   ├── dataStore.json              # Local data storage
│   ├── deploy-commands.js          # Command deployment script
│   ├── index.js                    # Main bot entry point
│   ├── pipelineProcessor.js        # Pipeline thread processing and date extraction
│   └── utils.js                    # Utility functions
├── assets/                         # Images and media files
├── .env                           # Environment variables (create from env.example)
├── env.example                    # Environment variables template
├── package.json                   # Project dependencies
└── README.md                      # This file
```

### Key Files Explained

- **`src/index.js`**: Main bot entry point, handles command registration and event listeners
- **`src/commands/reminder/scheduleMessage.js`**: Implements the `/schedule` command
- **`src/dataStore.js`**: Handles persistent storage of scheduled messages
- **`src/utils.js`**: Utility functions for message sending, validation, etc.
- **`src/deploy-commands.js`**: Script to deploy slash commands to Discord

### Development Workflow

1. **Make changes to your code**
2. **Deploy commands** (when you add/modify commands):
   ```bash
   node src/deploy-commands.js
   ```
3. **Restart the bot**:
   ```bash
   node src/index.js
   ```

### Adding New Commands

1. Create a new file in `src/commands/[category]/`
2. Follow the structure of existing commands:

   ```javascript
   const { SlashCommandBuilder } = require("discord.js");

   module.exports = {
     data: new SlashCommandBuilder()
       .setName("commandname")
       .setDescription("Command description"),

     async execute(interaction) {
       // Command logic here
     },
   };
   ```

3. Deploy commands: `node src/deploy-commands.js`
4. Restart the bot: `node src/index.js`

## Running the Bot

### Development Mode

1. **Start the bot**:

   ```bash
   node src/index.js
   ```

2. **Deploy commands** (first time or after command changes):
   ```bash
   node src/deploy-commands.js
   ```

### Production Deployment

For production deployment, consider using a process manager like PM2:

1. **Install PM2**:

   ```bash
   npm install -g pm2
   ```

2. **Start the bot with PM2**:

   ```bash
   pm2 start src/index.js --name "digital-pinger"
   ```

3. **Set up PM2 to start on boot**:
   ```bash
   pm2 startup
   pm2 save
   ```

### Environment Variables

| Variable              | Description                               | Required |
| --------------------- | ----------------------------------------- | -------- |
| `DISCORD_TOKEN`       | Your Discord bot token                    | Yes      |
| `DISCORD_CLIENT_ID`   | Your Discord application client ID        | Yes      |
| `PIPELINE_CHANNEL_ID` | Channel ID for pipeline thread processing | Yes      |
| `GROQ_API_KEY`        | Your Groq API key for LLM date extraction | Yes      |
| `DEBUG`               | Enable debug logging (true/false)         | No       |

## Usage

### Scheduling a Message

Use the `/schedule` command with the following parameters:

- **message**: The message you want to send
- **hour**: Hour of the day (0-23, 24-hour format)
- **minute**: Minute of the hour (0-59)
- **day**: Day of the month (1-31)
- **month**: Month (1-12)
- **year**: Year (optional, defaults to next occurrence)
- **attachments**: Space-separated URLs to media files (optional, max 10)
- **anonymous**: Whether to send anonymously (optional, default: false)

### Example Commands

```
/schedule message: "Team meeting in 5 minutes!" hour: 14 minute: 30 day: 15 month: 12 year: 2024
/schedule message: "Don't forget the deadline!" hour: 9 minute: 0 day: 20 month: 1 anonymous: true
```

### Admin Commands

#### `/processpipeline`

Manually triggers the pipeline thread processing. This is useful for testing or if you need to process threads immediately instead of waiting for the 12-hour cycle.

**Requirements:** Administrator permissions

**Usage:**

```
/processpipeline
```

## Troubleshooting

### Common Issues

1. **Bot not responding to commands**

   - Ensure commands are deployed: `node src/deploy-commands.js`
   - Check that the bot has proper permissions in your server
   - Verify your bot token is correct

2. **Commands not appearing**

   - Commands can take up to 1 hour to appear globally
   - Ensure the bot has the `applications.commands` scope

3. **Messages not sending**
   - Check that the bot has "Send Messages" permission
   - Verify the channel exists and is accessible

### Debug Mode

Enable debug logging by setting `DEBUG=true` in your `.env` file.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Commit your changes: `git commit -am 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions, please:

1. Check the troubleshooting section above
2. Search existing issues in the repository
3. Create a new issue with detailed information about your problem

## Pipeline Thread Date Extraction & Digital Director Pinging

This bot automatically checks a specified pipeline channel for threads every 12 hours. For each thread, it uses Groq's Llama Scout model to extract all dates from the base message (the message the thread was created from). For each date found, the bot will:

- Schedule a ping to `@Digital Director` in the thread exactly 1 day after the date.
- If the date is already more than 1 day in the past, the thread is marked as processed and ignored in future checks.
- All processed thread IDs are stored persistently to avoid duplicate pings.

### How it works

1. Every 12 hours, the bot fetches all threads in the pipeline channel (`PIPELINE_CHANNEL_ID`).
2. For each thread, it fetches the starter message and sends its content to Groq's Llama Scout model via API.
3. The LLM returns all dates in the message in `{ Date: "DD/MM/YYYY" }` format (if year is missing, 2025 is assumed).
4. The bot schedules a ping to `@Digital Director` in the thread for 1 day after each date.
5. Threads that have already been processed are skipped.

### Environment Variables

Add these to your `.env` file:

```
PIPELINE_CHANNEL_ID=1289590872077373440
GROQ_API_KEY=your_groq_api_key_here
```

### Groq Setup

- [Sign up for Groq](https://console.groq.com/) and get your API key.
- Add your API key to the `.env` file as `GROQ_API_KEY`.

### Requirements

- The bot must have permission to read the pipeline channel and all threads within it.
- The bot must be able to mention `@Digital Director` in threads.

### Example

If a thread's base message contains:

```
🚀 Launch: Wednesday, 9th July 2025
🥊 Event: Wednesday, 23rd July 2025
```

The bot will schedule a ping to `@Digital Director` in the thread on 10/07/2025 and 24/07/2025, respectively.
