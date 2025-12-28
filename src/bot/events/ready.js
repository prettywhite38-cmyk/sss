import { ActivityType, REST, Routes } from 'discord.js';

export default {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Logged in as ${client.user.tag}!`);
    console.log(`📊 Serving ${client.guilds.cache.size} servers`);
    console.log(`👥 Watching ${client.users.cache.size} users`);

    // Set bot status
    client.user.setPresence({
      activities: [
        {
          name: `${client.guilds.cache.size} servers | /help`,
          type: ActivityType.Watching,
        },
      ],
      status: 'online',
    });

    // Register slash commands
    const commands = [];
    client.commands.forEach(command => {
      commands.push(command.data.toJSON());
    });

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

    try {
      console.log('🔄 Registering slash commands...');

      await rest.put(
        Routes.applicationCommands(client.user.id),
        { body: commands }
      );

      console.log(`✅ Successfully registered ${commands.length} slash commands`);
    } catch (error) {
      console.error('Failed to register commands:', error);
    }

    // Update status periodically
    setInterval(() => {
      client.user.setPresence({
        activities: [
          {
            name: `${client.guilds.cache.size} servers | /help`,
            type: ActivityType.Watching,
          },
        ],
        status: 'online',
      });
    }, 60000); // Update every minute
  },
};
