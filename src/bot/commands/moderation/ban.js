import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { ModLogModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to ban')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the ban')
        .setRequired(false))
    .addIntegerOption(option =>
      option.setName('delete_days')
        .setDescription('Number of days of messages to delete (0-7)')
        .setMinValue(0)
        .setMaxValue(7)
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  cooldown: 5,

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const deleteDays = interaction.options.getInteger('delete_days') || 0;

    if (!target) {
      return interaction.reply({ content: '❌ User not found.', ephemeral: true });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({ content: '❌ You cannot ban yourself.', ephemeral: true });
    }

    if (target.id === interaction.guild.ownerId) {
      return interaction.reply({ content: '❌ You cannot ban the server owner.', ephemeral: true });
    }

    const member = await interaction.guild.members.fetch(target.id).catch(() => null);

    if (member) {
      if (interaction.member.roles.highest.position <= member.roles.highest.position) {
        return interaction.reply({ content: '❌ You cannot ban someone with equal or higher role.', ephemeral: true });
      }

      if (!member.bannable) {
        return interaction.reply({ content: '❌ I cannot ban this user. They may have higher permissions than me.', ephemeral: true });
      }
    }

    try {
      // Try to DM the user before banning
      try {
        await target.send({
          embeds: [
            new EmbedBuilder()
              .setColor('#FF0000')
              .setTitle('🔨 You have been banned')
              .setDescription(`You have been banned from **${interaction.guild.name}**`)
              .addFields({ name: 'Reason', value: reason })
              .setTimestamp()
          ]
        });
      } catch (e) {
        // User has DMs disabled
      }

      await interaction.guild.members.ban(target, {
        deleteMessageDays: deleteDays,
        reason: `${reason} (by ${interaction.user.tag})`
      });

      // Log the action
      ModLogModel.create(
        interaction.guild.id,
        'BAN',
        interaction.user.id,
        target.id,
        reason
      );

      const embed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle('🔨 Member Banned')
        .addFields(
          { name: 'User', value: `${target.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: interaction.user.tag, inline: true },
          { name: 'Reason', value: reason },
          { name: 'Messages Deleted', value: `${deleteDays} days`, inline: true }
        )
        .setThumbnail(target.displayAvatarURL())
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Ban error:', error);
      await interaction.reply({ content: '❌ Failed to ban the user.', ephemeral: true });
    }
  },
};
