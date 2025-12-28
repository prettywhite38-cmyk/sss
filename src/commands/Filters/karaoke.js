/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "karaoke",
  aliases: ["kr"],
  description: "Toggle karaoke filter (reduces vocals)",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const karaoke = player.data.get("karaoke");

    if (karaoke) {
      player.shoukaku.clearFilters();
      player.data.set("karaoke", false);
    } else {
      player.shoukaku.setFilters({
        karaoke: {
          level: 1.0,
          monoLevel: 1.0,
          filterBand: 220.0,
          filterWidth: 100.0,
        },
      });
      player.data.set("karaoke", true);
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.karaoke} Karaoke mode is now **${!karaoke ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
