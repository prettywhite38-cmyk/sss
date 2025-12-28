/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "247",
  aliases: ["twentyfourseven", "stay"],
  description: "Toggle 24/7 mode (bot stays in voice channel)",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const twentyFourSeven = !player.data.get("247");
    player.data.set("247", twentyFourSeven);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.time} 24/7 mode is now **${twentyFourSeven ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
