import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { ModLogModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Delete multiple messages')
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Number of messages to delete (1-100)')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true))
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Only delete messages from this user')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  cooldown: 5,

  async execute(interaction) {
    const amount = interaction.options.getInteger('amount');
    const targetUser = interaction.options.getUser('user');

    await interaction.deferReply({ ephemeral: true });

    try {
      let messages = await interaction.channel.messages.fetch({ limit: 100 });

      // Filter messages older than 14 days (Discord limitation)
      const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
      messages = messages.filter(msg => msg.createdTimestamp > twoWeeksAgo);

      // Filter by user if specified
      if (targetUser) {
        messages = messages.filter(msg => msg.author.id === targetUser.id);
      }

      // Limit to requested amount
      messages = [...messages.values()].slice(0, amount);

      if (messages.length === 0) {
        return interaction.editReply('❌ No messages found to delete. Messages older than 14 days cannot be bulk deleted.');
      }

      const deleted = await interaction.channel.bulkDelete(messages, true);

      // Log the action
      ModLogModel.create(
        interaction.guild.id,
        'CLEAR_MESSAGES',
        interaction.user.id,
        targetUser?.id || null,
        `Deleted ${deleted.size} messages in #${interaction.channel.name}`,
        JSON.stringify({ channel: interaction.channel.id, amount: deleted.size })
      );

      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setDescription(`✅ Successfully deleted **${deleted.size}** messages${targetUser ? ` from ${targetUser.tag}` : ''}.`)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error('Clear error:', error);
      await interaction.editReply('❌ Failed to delete messages. Make sure messages are not older than 14 days.');
    }
  },
};
