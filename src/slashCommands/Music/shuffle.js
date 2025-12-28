/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "shuffle",
  description: "Shuffle the queue",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    if (player.queue.length < 2) {
      return interaction.reply({ content: `${client.emoji.error} Not enough songs to shuffle!`, ephemeral: true });
    }

    player.queue.shuffle();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.shuffle} Shuffled **${player.queue.length}** songs`);

    await interaction.reply({ embeds: [embed] });
  },
};
