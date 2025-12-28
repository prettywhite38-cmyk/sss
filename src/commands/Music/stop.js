/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "stop",
  aliases: ["st", "disconnect", "dc"],
  description: "Stop the music and clear the queue",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    player.queue.clear();
    player.destroy();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.stop} Stopped the music and cleared the queue`);

    message.reply({ embeds: [embed] });
  },
};
