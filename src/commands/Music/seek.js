/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "seek",
  aliases: ["goto"],
  description: "Seek to a specific position in the song",
  usage: "<time (e.g. 1:30 or 90)>",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!player.current) {
      return message.reply({ content: `${client.emoji.error} Nothing is playing!` });
    }

    if (player.current.isStream) {
      return message.reply({ content: `${client.emoji.error} Cannot seek in a live stream!` });
    }

    if (!args[0]) {
      return message.reply({ content: `${client.emoji.error} Please provide a time to seek to!` });
    }

    let time;
    const input = args[0];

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
      return message.reply({ content: `${client.emoji.error} Invalid time format!` });
    }

    if (time > player.current.length) {
      return message.reply({ content: `${client.emoji.error} Time exceeds song duration!` });
    }

    player.seek(time);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.time} Seeked to **${formatDuration(time)}**`);

    message.reply({ embeds: [embed] });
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
