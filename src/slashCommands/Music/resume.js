/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "resume",
  description: "Resume the paused song",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    if (!player.paused) {
      return interaction.reply({ content: `${client.emoji.error} The player is not paused!`, ephemeral: true });
    }

    player.pause(false);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.play} Resumed the music`);

    await interaction.reply({ embeds: [embed] });
  },
};
