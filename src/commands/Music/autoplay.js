/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "autoplay",
  aliases: ["ap", "auto"],
  description: "Toggle autoplay mode",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const autoplay = !player.data.get("autoplay");
    player.data.set("autoplay", autoplay);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.autoplay} Autoplay is now **${autoplay ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
