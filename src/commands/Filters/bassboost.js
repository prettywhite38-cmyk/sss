/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "bassboost",
  aliases: ["bb", "bass"],
  description: "Toggle bass boost filter",
  usage: "[level: low/medium/high/off]",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const levels = {
      off: 0,
      low: 0.15,
      medium: 0.25,
      high: 0.35,
    };

    const level = args[0]?.toLowerCase() || "medium";

    if (!levels.hasOwnProperty(level)) {
      return message.reply({ content: `${client.emoji.error} Invalid level! Use: off, low, medium, or high` });
    }

    const gain = levels[level];

    if (gain === 0) {
      player.shoukaku.clearFilters();
    } else {
      player.shoukaku.setFilters({
        equalizer: [
          { band: 0, gain: gain },
          { band: 1, gain: gain },
          { band: 2, gain: gain - 0.05 },
          { band: 3, gain: gain - 0.1 },
        ],
      });
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.bassboost} Bass boost set to **${level}**`);

    message.reply({ embeds: [embed] });
  },
};
