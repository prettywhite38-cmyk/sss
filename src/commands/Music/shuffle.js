/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "shuffle",
  aliases: ["sh", "mix"],
  description: "Shuffle the queue",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (player.queue.length < 2) {
      return message.reply({ content: `${client.emoji.error} Not enough songs to shuffle!` });
    }

    player.queue.shuffle();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.shuffle} Shuffled **${player.queue.length}** songs`);

    message.reply({ embeds: [embed] });
  },
};
