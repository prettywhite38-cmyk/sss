/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "pause",
  aliases: ["ps"],
  description: "Pause the current song",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (player.paused) {
      return message.reply({ content: `${client.emoji.error} The player is already paused!` });
    }

    player.pause(true);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.pause} Paused the music`);

    message.reply({ embeds: [embed] });
  },
};
