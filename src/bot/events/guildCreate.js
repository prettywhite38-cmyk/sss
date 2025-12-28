import { EmbedBuilder } from 'discord.js';
import { GuildModel } from '../../database/models.js';

export default {
  name: 'guildCreate',
  async execute(guild, client) {
    console.log(`✅ Joined new guild: ${guild.name} (${guild.id})`);

    // Save guild to database
    GuildModel.create({
      id: guild.id,
      name: guild.name,
      icon: guild.iconURL(),
      ownerId: guild.ownerId,
    });

    // Try to send a welcome message to the system channel
    const systemChannel = guild.systemChannel;
    if (systemChannel) {
      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle('👋 Thanks for adding me!')
        .setDescription(
          `Hello **${guild.name}**! I'm your new all-in-one Discord bot!\n\n` +
          `**Getting Started:**\n` +
          `• Use \`/help\` to see all available commands\n` +
          `• Use \`/setup\` to configure the bot\n` +
          `• Visit the dashboard for advanced settings\n\n` +
          `**Features:**\n` +
          `• 🛡️ Moderation (kick, ban, warn, mute)\n` +
          `• 📊 Leveling & XP system\n` +
          `• ⚙️ Auto-moderation\n` +
          `• 🎨 Custom commands\n` +
          `• 📝 Logging\n` +
          `• And much more!`
        )
        .setThumbnail(client.user.displayAvatarURL())
        .setFooter({ text: `Serving ${client.guilds.cache.size} servers` })
        .setTimestamp();

      try {
        await systemChannel.send({ embeds: [embed] });
      } catch (error) {
        console.error('Failed to send welcome message:', error);
      }
    }
  },
};
