/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "clearfilters",
  aliases: ["cf", "resetfilters"],
  description: "Clear all audio filters",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    player.shoukaku.clearFilters();

    // Reset all filter data
    player.data.set("nightcore", false);
    player.data.set("vaporwave", false);
    player.data.set("8d", false);
    player.data.set("karaoke", false);
    player.data.set("tremolo", false);
    player.data.set("vibrato", false);
    player.data.set("lowpass", false);
    player.data.set("speed", 1);
    player.data.set("pitch", 1);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Cleared all audio filters`);

    message.reply({ embeds: [embed] });
  },
};
