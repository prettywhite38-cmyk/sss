/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "move",
  aliases: ["mv"],
  description: "Move a song to a different position in the queue",
  usage: "<from> <to>",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (args.length < 2) {
      return message.reply({ content: `${client.emoji.error} Usage: ${client.prefix}move <from> <to>` });
    }

    const from = parseInt(args[0]);
    const to = parseInt(args[1]);

    if (isNaN(from) || isNaN(to) || from < 1 || to < 1 || from > player.queue.length || to > player.queue.length) {
      return message.reply({ content: `${client.emoji.error} Invalid positions! Queue has ${player.queue.length} songs.` });
    }

    if (from === to) {
      return message.reply({ content: `${client.emoji.error} Positions cannot be the same!` });
    }

    const track = player.queue.splice(from - 1, 1)[0];
    player.queue.splice(to - 1, 0, track);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Moved **${track.title}** from position **${from}** to **${to}**`);

    message.reply({ embeds: [embed] });
  },
};
