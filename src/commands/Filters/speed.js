/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "speed",
  aliases: ["spd"],
  description: "Change playback speed (0.5 - 2.0)",
  usage: "<speed>",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!args[0]) {
      const currentSpeed = player.data.get("speed") || 1;
      return message.reply({ content: `Current speed: **${currentSpeed}x**` });
    }

    const speed = parseFloat(args[0]);

    if (isNaN(speed) || speed < 0.5 || speed > 2) {
      return message.reply({ content: `${client.emoji.error} Speed must be between 0.5 and 2.0!` });
    }

    player.shoukaku.setFilters({
      timescale: {
        speed: speed,
        pitch: 1,
        rate: 1,
      },
    });
    player.data.set("speed", speed);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.settings} Playback speed set to **${speed}x**`);

    message.reply({ embeds: [embed] });
  },
};
