import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { WarningModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View warnings for a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to check warnings for')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  cooldown: 3,

  async execute(interaction) {
    const target = interaction.options.getUser('user');

    const warnings = WarningModel.findByUser(interaction.guild.id, target.id);

    if (warnings.length === 0) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#00FF00')
            .setDescription(`✅ ${target.tag} has no warnings.`)
        ]
      });
    }

    const embed = new EmbedBuilder()
      .setColor('#FFFF00')
      .setTitle(`⚠️ Warnings for ${target.tag}`)
      .setThumbnail(target.displayAvatarURL())
      .setDescription(`Total warnings: **${warnings.length}**`)
      .setTimestamp();

    // Show last 10 warnings
    const recentWarnings = warnings.slice(0, 10);
    for (const warn of recentWarnings) {
      embed.addFields({
        name: `#${warn.id} - ${new Date(warn.created_at).toLocaleDateString()}`,
        value: `**Reason:** ${warn.reason}\n**Moderator:** <@${warn.moderator_id}>`
      });
    }

    if (warnings.length > 10) {
      embed.setFooter({ text: `Showing 10 of ${warnings.length} warnings` });
    }

    await interaction.reply({ embeds: [embed] });
  },
};
