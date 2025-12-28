import { EmbedBuilder } from 'discord.js';
import { GuildModel, UserModel } from '../../database/models.js';

export default {
  name: 'guildMemberAdd',
  async execute(member, client) {
    // Save user to database
    UserModel.create({
      id: member.user.id,
      username: member.user.username,
      discriminator: member.user.discriminator,
      avatar: member.user.displayAvatarURL(),
    });

    const guildSettings = GuildModel.findById(member.guild.id);

    // Auto-role
    if (guildSettings?.auto_role) {
      const role = member.guild.roles.cache.get(guildSettings.auto_role);
      if (role) {
        try {
          await member.roles.add(role);
        } catch (error) {
          console.error('Failed to add auto-role:', error);
        }
      }
    }

    // Welcome message
    if (guildSettings?.welcome_channel) {
      const channel = member.guild.channels.cache.get(guildSettings.welcome_channel);
      if (channel) {
        const welcomeMessage = (guildSettings.welcome_message || 'Welcome {user} to **{server}**! You are member #{membercount}.')
          .replace(/{user}/g, member.toString())
          .replace(/{username}/g, member.user.username)
          .replace(/{server}/g, member.guild.name)
          .replace(/{membercount}/g, member.guild.memberCount);

        const embed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('👋 Welcome!')
          .setDescription(welcomeMessage)
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
          .setFooter({ text: `Member #${member.guild.memberCount}` })
          .setTimestamp();

        try {
          await channel.send({ embeds: [embed] });
        } catch (error) {
          console.error('Failed to send welcome message:', error);
        }
      }
    }
  },
};
