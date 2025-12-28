/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "skip",
  aliases: ["s", "next"],
  description: "Skip the current song",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!player.current) {
      return message.reply({ content: `${client.emoji.error} Nothing is playing!` });
    }

    const skippedSong = player.current.title;
    player.skip();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.skip} Skipped **${skippedSong}**`);

    message.reply({ embeds: [embed] });
  },
};
