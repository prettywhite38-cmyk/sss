import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { ModLogModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to kick')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the kick')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  cooldown: 5,

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!target) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({ content: '❌ You cannot kick yourself.', ephemeral: true });
    }

    if (target.id === interaction.guild.ownerId) {
      return interaction.reply({ content: '❌ You cannot kick the server owner.', ephemeral: true });
    }

    if (interaction.member.roles.highest.position <= target.roles.highest.position) {
      return interaction.reply({ content: '❌ You cannot kick someone with equal or higher role.', ephemeral: true });
    }

    if (!target.kickable) {
      return interaction.reply({ content: '❌ I cannot kick this user. They may have higher permissions than me.', ephemeral: true });
    }

    try {
      // Try to DM the user before kicking
      try {
        await target.send({
          embeds: [
            new EmbedBuilder()
              .setColor('#FF6600')
              .setTitle('👢 You have been kicked')
              .setDescription(`You have been kicked from **${interaction.guild.name}**`)
              .addFields({ name: 'Reason', value: reason })
              .setTimestamp()
          ]
        });
      } catch (e) {
        // User has DMs disabled
      }

      await target.kick(reason);

      // Log the action
      ModLogModel.create(
        interaction.guild.id,
        'KICK',
        interaction.user.id,
        target.id,
        reason
      );

      const embed = new EmbedBuilder()
        .setColor('#FF6600')
        .setTitle('👢 Member Kicked')
        .addFields(
          { name: 'User', value: `${target.user.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: interaction.user.tag, inline: true },
          { name: 'Reason', value: reason }
        )
        .setThumbnail(target.user.displayAvatarURL())
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Kick error:', error);
      await interaction.reply({ content: '❌ Failed to kick the user.', ephemeral: true });
    }
  },
};
