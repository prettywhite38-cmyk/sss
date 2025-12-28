import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Get a user\'s avatar')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to get the avatar of')
        .setRequired(false)),

  cooldown: 3,

  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;

    const avatarURL = user.displayAvatarURL({ dynamic: true, size: 4096 });

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(`🖼️ ${user.tag}'s Avatar`)
      .setImage(avatarURL)
      .setDescription(`[Download Avatar](${avatarURL})`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
