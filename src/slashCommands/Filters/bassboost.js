/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "bassboost",
  description: "Toggle bass boost filter",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,
  options: [
    {
      name: "level",
      description: "Bass boost level",
      type: 3,
      required: false,
      choices: [
        { name: "Off", value: "off" },
        { name: "Low", value: "low" },
        { name: "Medium", value: "medium" },
        { name: "High", value: "high" },
      ],
    },
  ],

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    const levels = {
      off: 0,
      low: 0.15,
      medium: 0.25,
      high: 0.35,
    };

    const level = interaction.options.getString("level") || "medium";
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

    await interaction.reply({ embeds: [embed] });
  },
};
