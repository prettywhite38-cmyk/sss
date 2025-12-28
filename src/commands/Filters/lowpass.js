/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "lowpass",
  aliases: ["lp"],
  description: "Toggle lowpass filter (muffled sound)",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const lowpass = player.data.get("lowpass");

    if (lowpass) {
      player.shoukaku.clearFilters();
      player.data.set("lowpass", false);
    } else {
      player.shoukaku.setFilters({
        lowPass: {
          smoothing: 20.0,
        },
      });
      player.data.set("lowpass", true);
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.lowpass} Lowpass filter is now **${!lowpass ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
