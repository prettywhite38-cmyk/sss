import { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import { GuildMemberModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Check your or another user\'s rank')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to check rank for')
        .setRequired(false)),

  cooldown: 5,

  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const member = GuildMemberModel.findOrCreate(interaction.guild.id, user.id);
    const rank = GuildMemberModel.getRank(interaction.guild.id, user.id);

    // Calculate XP needed for next level
    const currentLevel = member.level;
    const nextLevel = currentLevel + 1;
    const currentLevelXp = Math.pow(currentLevel * 10, 2);
    const nextLevelXp = Math.pow(nextLevel * 10, 2);
    const xpNeeded = nextLevelXp - member.xp;
    const progress = ((member.xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100;

    // Create progress bar
    const progressBar = createProgressBar(Math.max(0, progress));

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(`📊 Rank Card`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setDescription(`**${user.tag}**`)
      .addFields(
        { name: '🏆 Rank', value: `#${rank}`, inline: true },
        { name: '📈 Level', value: `${member.level}`, inline: true },
        { name: '✨ XP', value: `${member.xp.toLocaleString()}`, inline: true },
        { name: '💬 Messages', value: `${member.messages.toLocaleString()}`, inline: true },
        { name: '📊 Progress', value: `${progressBar}\n${Math.max(0, progress).toFixed(1)}% to Level ${nextLevel}` }
      )
      .setTimestamp();

    if (xpNeeded > 0) {
      embed.addFields({ name: '⏳ XP to Next Level', value: `${xpNeeded.toLocaleString()} XP`, inline: true });
    }

    await interaction.reply({ embeds: [embed] });
  },
};

function createProgressBar(percent) {
  const filled = Math.round(percent / 10);
  const empty = 10 - filled;
  return '▓'.repeat(filled) + '░'.repeat(empty);
}
