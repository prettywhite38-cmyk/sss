/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "vaporwave",
  aliases: ["vw", "vapor"],
  description: "Toggle vaporwave filter",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const vaporwave = player.data.get("vaporwave");

    if (vaporwave) {
      player.shoukaku.clearFilters();
      player.data.set("vaporwave", false);
    } else {
      player.shoukaku.setFilters({
        timescale: {
          speed: 0.85,
          pitch: 0.85,
          rate: 1,
        },
      });
      player.data.set("vaporwave", true);
      player.data.set("nightcore", false);
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.vaporwave} Vaporwave is now **${!vaporwave ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
