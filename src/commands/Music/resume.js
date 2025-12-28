/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "resume",
  aliases: ["rs", "unpause"],
  description: "Resume the paused song",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!player.paused) {
      return message.reply({ content: `${client.emoji.error} The player is not paused!` });
    }

    player.pause(false);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.play} Resumed the music`);

    message.reply({ embeds: [embed] });
  },
};
