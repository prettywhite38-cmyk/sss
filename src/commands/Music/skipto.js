/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "skipto",
  aliases: ["jumpto", "jump"],
  description: "Skip to a specific song in the queue",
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

    player.queue.splice(0, position - 1);
    player.skip();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.skip} Skipped to position **${position}**`);

    message.reply({ embeds: [embed] });
  },
};
