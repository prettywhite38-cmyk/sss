import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { ModLogModel } from '../../../database/models.js';
import ms from 'ms';

export default {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout a member')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to timeout')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('duration')
        .setDescription('Duration (e.g., 10m, 1h, 1d)')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the timeout')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  cooldown: 3,

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!target) {
      return interaction.reply({ content: '❌ User not found in this server.', ephemeral: true });
    }

    const duration = ms(durationStr);
    if (!duration || duration < 1000 || duration > 2419200000) { // Max 28 days
      return interaction.reply({
        content: '❌ Invalid duration. Use formats like `10m`, `1h`, `1d`. Maximum: 28 days.',
        ephemeral: true
      });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({ content: '❌ You cannot timeout yourself.', ephemeral: true });
    }

    if (target.id === interaction.guild.ownerId) {
      return interaction.reply({ content: '❌ You cannot timeout the server owner.', ephemeral: true });
    }

    if (!target.moderatable) {
      return interaction.reply({
        content: '❌ I cannot timeout this user. They may have higher permissions than me.',
        ephemeral: true
      });
    }

    try {
      await target.timeout(duration, reason);

      // Log the action
      ModLogModel.create(
        interaction.guild.id,
        'TIMEOUT',
        interaction.user.id,
        target.id,
        reason,
        JSON.stringify({ duration: durationStr })
      );

      // Try to DM the user
      try {
        await target.send({
          embeds: [
            new EmbedBuilder()
              .setColor('#FFA500')
              .setTitle('⏰ You have been timed out')
              .setDescription(`You have been timed out in **${interaction.guild.name}**`)
              .addFields(
                { name: 'Duration', value: durationStr, inline: true },
                { name: 'Reason', value: reason }
              )
              .setTimestamp()
          ]
        });
      } catch (e) {
        // User has DMs disabled
      }

      const embed = new EmbedBuilder()
        .setColor('#FFA500')
        .setTitle('⏰ Member Timed Out')
        .addFields(
          { name: 'User', value: `${target.user.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: interaction.user.tag, inline: true },
          { name: 'Duration', value: durationStr, inline: true },
          { name: 'Reason', value: reason }
        )
        .setThumbnail(target.user.displayAvatarURL())
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      console.error('Timeout error:', error);
      await interaction.reply({ content: '❌ Failed to timeout the user.', ephemeral: true });
    }
  },
};
