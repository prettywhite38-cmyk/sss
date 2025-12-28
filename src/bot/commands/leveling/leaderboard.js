import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { GuildMemberModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View the server XP leaderboard')
    .addIntegerOption(option =>
      option.setName('page')
        .setDescription('Page number')
        .setMinValue(1)
        .setRequired(false)),

  cooldown: 10,

  async execute(interaction) {
    await interaction.deferReply();

    const page = interaction.options.getInteger('page') || 1;
    const perPage = 10;
    const offset = (page - 1) * perPage;

    // Get all members for pagination
    const allMembers = GuildMemberModel.getLeaderboard(interaction.guild.id, 1000);
    const totalPages = Math.ceil(allMembers.length / perPage);

    if (page > totalPages && totalPages > 0) {
      return interaction.editReply(`❌ Invalid page. There are only ${totalPages} pages.`);
    }

    const pageMembers = allMembers.slice(offset, offset + perPage);

    if (pageMembers.length === 0) {
      return interaction.editReply('❌ No leveling data found for this server.');
    }

    const medals = ['🥇', '🥈', '🥉'];

    const leaderboardText = await Promise.all(
      pageMembers.map(async (member, index) => {
        const position = offset + index + 1;
        const medal = medals[position - 1] || `**${position}.**`;

        try {
          const user = await interaction.client.users.fetch(member.user_id);
          return `${medal} ${user.tag}\n   Level ${member.level} • ${member.xp.toLocaleString()} XP • ${member.messages.toLocaleString()} messages`;
        } catch {
          return `${medal} Unknown User\n   Level ${member.level} • ${member.xp.toLocaleString()} XP`;
        }
      })
    );

    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle(`🏆 ${interaction.guild.name} Leaderboard`)
      .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
      .setDescription(leaderboardText.join('\n\n'))
      .setFooter({ text: `Page ${page}/${totalPages} • ${allMembers.length} ranked members` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
