# Discord Bot Dashboard

An all-in-one Discord bot with a full-featured web dashboard, SQLite database, and Express.js backend.

## Features

### Bot Features
- **Moderation**: Kick, ban, warn, timeout, clear messages
- **Leveling System**: XP, levels, leaderboard, custom level-up messages
- **Auto-Moderation**: Anti-spam, anti-links, anti-invites, banned words
- **Custom Commands**: Create text commands with variables
- **Logging**: Full moderation action logs
- **Welcome System**: Custom welcome messages and auto-role

### Dashboard Features
- Discord OAuth2 Login
- Server selection and management
- Real-time statistics and charts
- Settings configuration
- Moderation logs viewer
- Leaderboard viewer
- Custom command management
- Auto-mod configuration

## Tech Stack

- **Bot**: Discord.js v14
- **Backend**: Express.js
- **Database**: SQLite with better-sqlite3
- **Frontend**: React + Vite
- **Auth**: Passport.js with Discord OAuth2

## Setup

### Prerequisites
- Node.js 18+
- A Discord Bot Token
- Discord Application Client ID and Secret

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd discord-bot-dashboard
```

2. Install dependencies:
```bash
npm install
cd dashboard && npm install && cd ..
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=your_client_id
DISCORD_CLIENT_SECRET=your_client_secret
SESSION_SECRET=random_secret_key
```

5. Set up Discord OAuth2:
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Select your application
   - Go to OAuth2 > General
   - Add redirect URI: `http://localhost:3000/api/auth/callback`

### Running the Bot

**Development mode (all services):**
```bash
npm run dev
```

**Or run separately:**
```bash
# Bot only
npm run bot:dev

# API server only
npm run server:dev

# Dashboard only (in dashboard folder)
cd dashboard && npm run dev
```

**Production:**
```bash
# Build dashboard
npm run dashboard:build

# Start bot
npm start

# Start server (serves built dashboard)
npm run server
```

## Project Structure

```
├── src/
│   ├── bot/                 # Discord bot
│   │   ├── commands/        # Slash commands
│   │   │   ├── admin/       # Admin commands
│   │   │   ├── fun/         # Fun commands
│   │   │   ├── leveling/    # Leveling commands
│   │   │   ├── moderation/  # Moderation commands
│   │   │   └── utility/     # Utility commands
│   │   ├── events/          # Discord events
│   │   └── index.js         # Bot entry point
│   ├── server/              # Express API
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth middleware
│   │   └── index.js         # Server entry point
│   └── database/            # Database models
├── dashboard/               # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context
│   │   ├── hooks/           # Custom hooks
│   │   ├── styles/          # CSS styles
│   │   └── utils/           # Utilities
│   └── index.html
├── data/                    # SQLite database (created automatically)
├── package.json
└── .env
```

## Bot Commands

### Moderation
- `/kick` - Kick a member
- `/ban` - Ban a member
- `/warn` - Warn a member
- `/timeout` - Timeout a member
- `/clear` - Delete messages
- `/warnings` - View warnings
- `/clearwarns` - Clear warnings
- `/modlogs` - View mod logs

### Leveling
- `/rank` - View your rank
- `/leaderboard` - View server leaderboard

### Admin
- `/setup` - Configure bot settings
- `/automod` - Configure auto-moderation
- `/customcmd` - Manage custom commands

### Utility
- `/help` - View all commands
- `/ping` - Check latency
- `/serverinfo` - Server information
- `/userinfo` - User information

### Fun
- `/8ball` - Magic 8-ball
- `/coinflip` - Flip a coin
- `/roll` - Roll dice
- `/avatar` - Get avatar

## API Endpoints

- `GET /api/auth/login` - Discord OAuth login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/logout` - Logout
- `GET /api/guilds` - Get manageable guilds
- `GET /api/guilds/:id` - Get guild settings
- `PATCH /api/guilds/:id` - Update guild settings
- `GET /api/guilds/:id/leaderboard` - Get leaderboard
- `GET /api/guilds/:id/modlogs` - Get mod logs
- `GET /api/guilds/:id/automod` - Get automod settings
- `PATCH /api/guilds/:id/automod` - Update automod settings
- `GET /api/guilds/:id/customcommands` - Get custom commands
- `POST /api/guilds/:id/customcommands` - Create custom command
- `DELETE /api/guilds/:id/customcommands/:name` - Delete custom command
- `GET /api/stats` - Get global stats
- `GET /api/stats/guild/:id` - Get guild stats

## License

MIT
