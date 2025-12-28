/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "8d",
  aliases: ["eightd", "rotating"],
  description: "Toggle 8D audio filter",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const eightD = player.data.get("8d");

    if (eightD) {
      player.shoukaku.clearFilters();
      player.data.set("8d", false);
    } else {
      player.shoukaku.setFilters({
        rotation: {
          rotationHz: 0.2,
        },
      });
      player.data.set("8d", true);
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.eightd} 8D audio is now **${!eightD ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
