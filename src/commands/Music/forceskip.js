/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "forceskip",
  aliases: ["fs"],
  description: "Force skip the current song (DJ/Admin only)",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,
  userPrams: ["ManageMessages"],

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!player.current) {
      return message.reply({ content: `${client.emoji.error} Nothing is playing!` });
    }

    const skippedSong = player.current.title;
    player.skip();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.skip} Force skipped **${skippedSong}**`);

    message.reply({ embeds: [embed] });
  },
};
