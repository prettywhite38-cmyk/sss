/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "nightcore",
  aliases: ["nc"],
  description: "Toggle nightcore filter",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const nightcore = player.data.get("nightcore");

    if (nightcore) {
      player.shoukaku.clearFilters();
      player.data.set("nightcore", false);
    } else {
      player.shoukaku.setFilters({
        timescale: {
          speed: 1.25,
          pitch: 1.25,
          rate: 1,
        },
      });
      player.data.set("nightcore", true);
      player.data.set("vaporwave", false);
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.nightcore} Nightcore is now **${!nightcore ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
