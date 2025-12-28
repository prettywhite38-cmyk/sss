/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "remove",
  aliases: ["rm", "delete"],
  description: "Remove a song from the queue",
  usage: "<position>",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!args[0]) {
      return message.reply({ content: `${client.emoji.error} Please provide a position!` });
    }

    const position = parseInt(args[0]);

    if (isNaN(position) || position < 1 || position > player.queue.length) {
      return message.reply({ content: `${client.emoji.error} Invalid position! Queue has ${player.queue.length} songs.` });
    }

    const removed = player.queue.splice(position - 1, 1)[0];

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Removed **[${removed.title}](${removed.uri})** from the queue`);

    message.reply({ embeds: [embed] });
  },
};
