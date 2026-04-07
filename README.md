# 🎵 Walker – Discord Music Bot

A simple but powerful Discord music bot built with TypeScript, featuring Lavalink-powered music playback, interactive button controls, and a web dashboard for server settings.

## Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript |
| Discord API | [discord.js](https://discord.js.org/) v14 |
| Bot Framework | [@sapphire/framework](https://www.sapphirejs.dev/) |
| Music Engine | [Lavalink](https://github.com/lavalink-devs/Lavalink) via [shoukaku](https://github.com/shipgirlproject/Shoukaku) |
| Database ORM | [Prisma](https://www.prisma.io/) (SQLite) |
| Web Dashboard | [Express.js](https://expressjs.com/) |

---

## Features

- 🎵 **Music Playback** – Play tracks and playlists from YouTube, SoundCloud, and other Lavalink-supported sources
- ⏯️ **Interactive Controls** – Discord buttons for pause/resume, skip, stop, loop, and volume
- 📋 **Queue Management** – Full queue with loop modes (track / queue / off)
- 🔊 **Volume Control** – Per-server volume adjustable via command or buttons (0–200%)
- 🖥️ **Web Dashboard** – Configure per-server settings (default volume, DJ role, announcement channel) through a browser UI
- 💾 **Persistent Settings** – Guild settings stored in SQLite via Prisma

---

## Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A running **Lavalink** server (see [Lavalink releases](https://github.com/lavalink-devs/Lavalink/releases))
- A Discord application with a bot token ([Discord Developer Portal](https://discord.com/developers/applications))

---

## Setup

### 1. Clone & install dependencies

```bash
git clone https://github.com/ProfessorVarox/walker.git
cd walker
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

```env
# Discord
DISCORD_TOKEN=your_discord_bot_token_here
DISCORD_CLIENT_ID=your_discord_client_id_here
GUILD_ID=your_guild_id_for_dev_commands   # optional, for guild-scoped command registration

# Lavalink
LAVALINK_HOST=localhost
LAVALINK_PORT=2333
LAVALINK_PASSWORD=youshallnotpass

# Database (SQLite – file path relative to /prisma)
DATABASE_URL="file:./dev.db"

# Web Dashboard
DASHBOARD_PORT=3000
DASHBOARD_SECRET=your_dashboard_secret_here
```

### 3. Set up the database

```bash
npm run db:push        # push schema to SQLite (development)
# or
npm run db:migrate     # create a named migration (recommended for production)
npm run db:generate    # regenerate Prisma Client after schema changes
```

### 4. Start a Lavalink server

Download the latest `Lavalink.jar` and an `application.yml` from the [Lavalink releases page](https://github.com/lavalink-devs/Lavalink/releases).

```bash
java -jar Lavalink.jar
```

Make sure the password and port in `application.yml` match what you set in `.env`.

### 5. Build & run the bot

```bash
# Build TypeScript
npm run build

# Start the bot
npm start

# Or run in development mode (no build step needed)
npm run dev
```

---

## Commands

| Command | Description |
|---------|-------------|
| `/play <query>` | Play a song or playlist by name or URL |
| `/pause` | Pause the current track |
| `/resume` | Resume a paused track |
| `/skip` | Skip to the next track |
| `/stop` | Stop playback and clear the queue |
| `/queue [page]` | Show the current queue |
| `/volume <0-200>` | Set the playback volume |
| `/nowplaying` | Show the currently playing track with controls |

---

## Interactive Controls

When a track starts playing, Walker sends a **Now Playing** message with an interactive button row:

| Button | Action |
|--------|--------|
| ⏸️ Pause / ▶️ Resume | Toggle pause state |
| ⏭️ Skip | Skip the current track |
| ⏹️ Stop | Stop playback and disconnect |
| 🔁 Loop | Cycle: Off → Track → Queue |
| 📋 Queue | View the queue inline |

---

## Web Dashboard

The dashboard is available at `http://localhost:3000` (or the port you set in `DASHBOARD_PORT`).

It shows:
- Bot status (tag, server count, uptime)
- Per-guild settings editor (default volume, DJ role, announcement channel)

Settings are persisted to SQLite via Prisma.

---

## Project Structure

```
src/
├── index.ts                        # Entry point
├── lib/
│   ├── WalkerClient.ts             # Custom SapphireClient + Shoukaku
│   ├── MusicQueue.ts               # Queue & player management
│   └── utils/
│       ├── embeds.ts               # Discord embed builders
│       └── buttons.ts              # Discord button builders
├── commands/music/                 # Slash commands
│   ├── play.ts
│   ├── pause.ts
│   ├── resume.ts
│   ├── skip.ts
│   ├── stop.ts
│   ├── queue.ts
│   ├── volume.ts
│   └── nowplaying.ts
├── listeners/
│   ├── client/ready.ts             # Bot ready event
│   └── shoukaku/                   # Lavalink node events
│       ├── nodeReady.ts
│       ├── nodeError.ts
│       └── nodeDisconnect.ts
├── interaction-handlers/
│   └── musicButtons.ts             # Button interaction handler
└── web/
    ├── server.ts                   # Express server
    └── public/                     # Dashboard frontend
        ├── index.html
        ├── styles.css
        └── app.js
prisma/
└── schema.prisma                   # Database schema
```

---

## License

MIT
