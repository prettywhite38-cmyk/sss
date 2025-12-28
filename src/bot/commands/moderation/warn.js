import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { WarningModel, ModLogModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to warn')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the warning')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  cooldown: 3,

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason');

    if (!target) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({ content: '❌ You cannot warn yourself.', ephemeral: true });
    }

    if (target.user.bot) {
      return interaction.reply({ content: '❌ You cannot warn a bot.', ephemeral: true });
    }

    try {
      // Add warning to database
      WarningModel.create(
        interaction.guild.id,
        target.id,
        interaction.user.id,
        reason
      );

      // Get total warnings
      const warningCount = WarningModel.count(interaction.guild.id, target.id);

      // Log the action
      ModLogModel.create(
        interaction.guild.id,
        'WARN',
        interaction.user.id,
        target.id,
        reason
      );

      // Try to DM the user
      try {
        await target.send({
          embeds: [
            new EmbedBuilder()
              .setColor('#FFFF00')
              .setTitle('⚠️ You have been warned')
              .setDescription(`You have received a warning in **${interaction.guild.name}**`)
              .addFields(
                { name: 'Reason', value: reason },
                { name: 'Total Warnings', value: `${warningCount}` }
              )
              .setTimestamp()
          ]
        });
      } catch (e) {
        // User has DMs disabled
      }

      const embed = new EmbedBuilder()
        .setColor('#FFFF00')
        .setTitle('⚠️ Member Warned')
        .addFields(
          { name: 'User', value: `${target.user.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: interaction.user.tag, inline: true },
          { name: 'Reason', value: reason },
          { name: 'Total Warnings', value: `${warningCount}`, inline: true }
        )
        .setThumbnail(target.user.displayAvatarURL())
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });

      // Auto-action based on warning count (optional)
      if (warningCount >= 5) {
        await interaction.followUp({
          content: `⚠️ ${target.user.tag} now has ${warningCount} warnings. Consider taking further action.`,
          ephemeral: true
        });
      }
    } catch (error) {
      console.error('Warn error:', error);
      await interaction.reply({ content: '❌ Failed to warn the user.', ephemeral: true });
    }
  },
};
