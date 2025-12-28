/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "pitch",
  aliases: ["ptch"],
  description: "Change audio pitch (0.5 - 2.0)",
  usage: "<pitch>",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!args[0]) {
      const currentPitch = player.data.get("pitch") || 1;
      return message.reply({ content: `Current pitch: **${currentPitch}**` });
    }

    const pitch = parseFloat(args[0]);

    if (isNaN(pitch) || pitch < 0.5 || pitch > 2) {
      return message.reply({ content: `${client.emoji.error} Pitch must be between 0.5 and 2.0!` });
    }

    player.shoukaku.setFilters({
      timescale: {
        speed: 1,
        pitch: pitch,
        rate: 1,
      },
    });
    player.data.set("pitch", pitch);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.settings} Audio pitch set to **${pitch}**`);

    message.reply({ embeds: [embed] });
  },
};
