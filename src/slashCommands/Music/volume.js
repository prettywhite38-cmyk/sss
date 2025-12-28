/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "volume",
  description: "Set the player volume (0-150)",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,
  options: [
    {
      name: "level",
      description: "Volume level (0-150)",
      type: 4,
      required: false,
      min_value: 0,
      max_value: 150,
    },
  ],

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);
    const volume = interaction.options.getInteger("level");

    if (volume === null) {
      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.volume} Current volume: **${player.volume}%**`);
      return interaction.reply({ embeds: [embed] });
    }

    player.setVolume(volume);

    const emoji = volume === 0 ? client.emoji.volumemute : volume < 50 ? client.emoji.volumelow : client.emoji.volume;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${emoji} Volume set to **${volume}%**`);

    await interaction.reply({ embeds: [embed] });
  },
};
