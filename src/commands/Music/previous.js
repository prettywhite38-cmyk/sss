/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "previous",
  aliases: ["prev", "back"],
  description: "Play the previous song",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const previous = player.queue.previous;

    if (!previous) {
      return message.reply({ content: `${client.emoji.error} There is no previous song!` });
    }

    player.queue.unshift(previous);
    player.skip();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.previous} Playing previous song: **${previous.title}**`);

    message.reply({ embeds: [embed] });
  },
};
