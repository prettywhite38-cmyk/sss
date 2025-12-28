/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "tremolo",
  aliases: ["trem"],
  description: "Toggle tremolo filter",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const tremolo = player.data.get("tremolo");

    if (tremolo) {
      player.shoukaku.clearFilters();
      player.data.set("tremolo", false);
    } else {
      player.shoukaku.setFilters({
        tremolo: {
          frequency: 4.0,
          depth: 0.75,
        },
      });
      player.data.set("tremolo", true);
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.tremolo} Tremolo is now **${!tremolo ? "enabled" : "disabled"}**`);

    message.reply({ embeds: [embed] });
  },
};
