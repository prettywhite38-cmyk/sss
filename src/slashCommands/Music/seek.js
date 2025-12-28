/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "seek",
  description: "Seek to a specific position in the song",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,
  options: [
    {
      name: "time",
      description: "Time to seek to (e.g., 1:30 or 90 for seconds)",
      type: 3,
      required: true,
    },
  ],

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    if (!player.current) {
      return interaction.reply({ content: `${client.emoji.error} Nothing is playing!`, ephemeral: true });
    }

    if (player.current.isStream) {
      return interaction.reply({ content: `${client.emoji.error} Cannot seek in a live stream!`, ephemeral: true });
    }

    const input = interaction.options.getString("time");
    let time;

    if (input.includes(":")) {
      const parts = input.split(":").map(Number);
      if (parts.length === 2) {
        time = (parts[0] * 60 + parts[1]) * 1000;
      } else if (parts.length === 3) {
        time = (parts[0] * 3600 + parts[1] * 60 + parts[2]) * 1000;
      }
    } else {
      time = parseInt(input) * 1000;
    }

    if (isNaN(time) || time < 0) {
      return interaction.reply({ content: `${client.emoji.error} Invalid time format!`, ephemeral: true });
    }

    if (time > player.current.length) {
      return interaction.reply({ content: `${client.emoji.error} Time exceeds song duration!`, ephemeral: true });
    }

    player.seek(time);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.time} Seeked to **${formatDuration(time)}**`);

    await interaction.reply({ embeds: [embed] });
  },
};

function formatDuration(ms) {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor(ms / (1000 * 60 * 60));

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
