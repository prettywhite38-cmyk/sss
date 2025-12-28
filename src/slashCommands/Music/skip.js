/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "skip",
  description: "Skip the current song",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    if (!player.current) {
      return interaction.reply({ content: `${client.emoji.error} Nothing is playing!`, ephemeral: true });
    }

    const skippedSong = player.current.title;
    player.skip();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.skip} Skipped **${skippedSong}**`);

    await interaction.reply({ embeds: [embed] });
  },
};
