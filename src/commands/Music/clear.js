/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "clear",
  aliases: ["cls", "clearqueue"],
  description: "Clear the queue",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (player.queue.length === 0) {
      return message.reply({ content: `${client.emoji.error} The queue is already empty!` });
    }

    const length = player.queue.length;
    player.queue.clear();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Cleared **${length}** songs from the queue`);

    message.reply({ embeds: [embed] });
  },
};
