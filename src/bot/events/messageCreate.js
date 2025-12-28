import { EmbedBuilder } from 'discord.js';
import { GuildModel, GuildMemberModel, CustomCommandModel, AutoModModel } from '../../database/models.js';

// XP cooldown to prevent spam
const xpCooldowns = new Map();

export default {
  name: 'messageCreate',
  async execute(message, client) {
    // Ignore bots and DMs for most features
    if (message.author.bot) return;
    if (!message.guild) return;

    const guildSettings = GuildModel.findById(message.guild.id);

    // ============ AUTO MODERATION ============
    const autoModSettings = AutoModModel.get(message.guild.id);

    // Anti-spam check
    if (autoModSettings?.anti_spam) {
      // Simple spam detection (you can make this more sophisticated)
      const userMessages = message.channel.messages.cache
        .filter(m => m.author.id === message.author.id && Date.now() - m.createdTimestamp < 5000);

      if (userMessages.size >= 5) {
        try {
          await message.delete();
          await message.channel.send({
            content: `⚠️ ${message.author}, slow down! You're sending messages too fast.`,
          });
          return;
        } catch (err) {
          console.error('Failed to delete spam message:', err);
        }
      }
    }

    // Anti-invite check
    if (autoModSettings?.anti_invites) {
      const inviteRegex = /(discord\.(gg|io|me|li)|discordapp\.com\/invite)\/[a-zA-Z0-9]+/gi;
      if (inviteRegex.test(message.content)) {
        try {
          await message.delete();
          await message.channel.send({
            content: `⚠️ ${message.author}, Discord invites are not allowed in this server.`,
          });
          return;
        } catch (err) {
          console.error('Failed to delete invite message:', err);
        }
      }
    }

    // Anti-links check
    if (autoModSettings?.anti_links) {
      const linkRegex = /(https?:\/\/[^\s]+)/gi;
      if (linkRegex.test(message.content)) {
        // Allow certain domains if needed
        try {
          await message.delete();
          await message.channel.send({
            content: `⚠️ ${message.author}, links are not allowed in this server.`,
          });
          return;
        } catch (err) {
          console.error('Failed to delete link message:', err);
        }
      }
    }

    // Banned words check
    if (autoModSettings?.banned_words) {
      try {
        const bannedWords = JSON.parse(autoModSettings.banned_words);
        const lowerContent = message.content.toLowerCase();

        for (const word of bannedWords) {
          if (lowerContent.includes(word.toLowerCase())) {
            try {
              await message.delete();
              await message.channel.send({
                content: `⚠️ ${message.author}, your message contained a banned word.`,
              });
              return;
            } catch (err) {
              console.error('Failed to delete banned word message:', err);
            }
          }
        }
      } catch (e) {
        // Invalid JSON, skip
      }
    }

    // ============ LEVELING SYSTEM ============
    if (guildSettings?.levels_enabled !== 0) {
      const cooldownKey = `${message.guild.id}-${message.author.id}`;
      const now = Date.now();
      const cooldownTime = 60000; // 1 minute cooldown

      if (!xpCooldowns.has(cooldownKey) || now - xpCooldowns.get(cooldownKey) > cooldownTime) {
        xpCooldowns.set(cooldownKey, now);

        // Award random XP between 15-25
        const xpGain = Math.floor(Math.random() * 11) + 15;
        const result = GuildMemberModel.addXp(message.guild.id, message.author.id, xpGain);

        // Level up notification
        if (result.leveledUp) {
          const levelUpMessage = (guildSettings?.level_up_message || 'Congratulations {user}! You reached level {level}!')
            .replace('{user}', message.author.toString())
            .replace('{level}', result.newLevel);

          const levelUpEmbed = new EmbedBuilder()
            .setColor('#FFD700')
            .setTitle('🎉 Level Up!')
            .setDescription(levelUpMessage)
            .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
            .addFields(
              { name: 'New Level', value: `${result.newLevel}`, inline: true },
              { name: 'Total XP', value: `${result.newXp}`, inline: true }
            )
            .setTimestamp();

          // Send to level up channel or current channel
          const levelUpChannel = guildSettings?.level_up_channel
            ? message.guild.channels.cache.get(guildSettings.level_up_channel)
            : message.channel;

          if (levelUpChannel) {
            levelUpChannel.send({ embeds: [levelUpEmbed] }).catch(() => {});
          }
        }
      }
    }

    // ============ CUSTOM COMMANDS ============
    const prefix = guildSettings?.prefix || '!';
    if (message.content.startsWith(prefix)) {
      const args = message.content.slice(prefix.length).trim().split(/ +/);
      const commandName = args.shift().toLowerCase();

      const customCmd = CustomCommandModel.find(message.guild.id, commandName);
      if (customCmd) {
        // Replace placeholders
        const response = customCmd.response
          .replace(/{user}/g, message.author.toString())
          .replace(/{username}/g, message.author.username)
          .replace(/{server}/g, message.guild.name)
          .replace(/{channel}/g, message.channel.toString())
          .replace(/{membercount}/g, message.guild.memberCount);

        await message.channel.send(response);
      }
    }
  },
};
