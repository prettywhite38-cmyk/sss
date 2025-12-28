/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "vibrato",
  aliases: ["vib"],
  description: "Toggle vibrato filter",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const vibrato = player.data.get("vibrato");

    if (vibrato) {
      player.shoukaku.clearFilters();
      player.data.set("vibrato", false);
    } else {
      player.shoukaku.setFilters({
        vibrato: {
          frequency: 4.0,
          depth: 0.75,
        },
      });
      player.data.set("vibrato", true);
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.vibrato} Vibrato is now **${!vibrato ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
