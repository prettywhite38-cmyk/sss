/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "pause",
  description: "Pause the current song",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    if (player.paused) {
      return interaction.reply({ content: `${client.emoji.error} The player is already paused!`, ephemeral: true });
    }

    player.pause(true);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.pause} Paused the music`);

    await interaction.reply({ embeds: [embed] });
  },
};
