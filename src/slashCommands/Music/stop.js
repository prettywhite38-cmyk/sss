/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "stop",
  description: "Stop the music and clear the queue",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    player.queue.clear();
    player.destroy();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.stop} Stopped the music and cleared the queue`);

    await interaction.reply({ embeds: [embed] });
  },
};
