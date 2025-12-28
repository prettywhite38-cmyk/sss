import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { ModLogModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('modlogs')
    .setDescription('View moderation logs')
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('View logs for a specific user')
        .setRequired(false))
    .addIntegerOption(opt =>
      opt.setName('limit')
        .setDescription('Number of logs to show (default: 10)')
        .setMinValue(1)
        .setMaxValue(50)
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  cooldown: 5,

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user');
    const limit = interaction.options.getInteger('limit') || 10;

    await interaction.deferReply();

    let logs;
    if (targetUser) {
      logs = ModLogModel.findByUser(interaction.guild.id, targetUser.id).slice(0, limit);
    } else {
      logs = ModLogModel.findByGuild(interaction.guild.id, limit);
    }

    if (logs.length === 0) {
      return interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor('#5865F2')
          .setDescription('No moderation logs found.')
        ]
      });
    }

    const actionEmojis = {
      'KICK': '👢',
      'BAN': '🔨',
      'UNBAN': '🔓',
      'WARN': '⚠️',
      'TIMEOUT': '⏰',
      'CLEAR_WARNINGS': '🧹',
      'CLEAR_MESSAGES': '🗑️',
    };

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(`📋 Moderation Logs${targetUser ? ` for ${targetUser.tag}` : ''}`)
      .setTimestamp();

    const logEntries = await Promise.all(logs.map(async log => {
      const emoji = actionEmojis[log.action] || '📝';
      const date = new Date(log.created_at).toLocaleDateString();

      let moderator = 'Unknown';
      try {
        const mod = await interaction.client.users.fetch(log.moderator_id);
        moderator = mod.tag;
      } catch {}

      let target = '';
      if (log.target_id) {
        try {
          const user = await interaction.client.users.fetch(log.target_id);
          target = ` → ${user.tag}`;
        } catch {
          target = ` → <@${log.target_id}>`;
        }
      }

      return `${emoji} **${log.action}**${target}\n` +
        `   By: ${moderator} • ${date}\n` +
        `   ${log.reason || 'No reason'}`;
    }));

    embed.setDescription(logEntries.join('\n\n'));
    embed.setFooter({ text: `Showing ${logs.length} logs` });

    await interaction.editReply({ embeds: [embed] });
  },
};
