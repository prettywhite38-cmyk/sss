import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { WarningModel, ModLogModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('clearwarns')
    .setDescription('Clear all warnings for a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to clear warnings for')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  cooldown: 5,

  async execute(interaction) {
    const target = interaction.options.getUser('user');

    const warningCount = WarningModel.count(interaction.guild.id, target.id);

    if (warningCount === 0) {
      return interaction.reply({
        content: `❌ ${target.tag} has no warnings to clear.`,
        ephemeral: true
      });
    }

    WarningModel.clearUser(interaction.guild.id, target.id);

    // Log the action
    ModLogModel.create(
      interaction.guild.id,
      'CLEAR_WARNINGS',
      interaction.user.id,
      target.id,
      `Cleared ${warningCount} warnings`
    );

    const embed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Warnings Cleared')
      .setDescription(`Cleared **${warningCount}** warnings for ${target.tag}`)
      .addFields(
        { name: 'User', value: `${target.tag} (${target.id})`, inline: true },
        { name: 'Moderator', value: interaction.user.tag, inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
