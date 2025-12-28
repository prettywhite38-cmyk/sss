/** @format */

const { EmbedBuilder } = require("discord.js");
const { progressBar } = require("../../utils/convert");

module.exports = {
  name: "nowplaying",
  aliases: ["np", "current", "playing"],
  description: "Show the currently playing song",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!player.current) {
      return message.reply({ content: `${client.emoji.error} Nothing is playing!` });
    }

    const track = player.current;
    const position = player.position;
    const duration = track.length;

    const bar = progressBar(position, duration, 20);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.music} Now Playing`)
      .setDescription(`[**${track.title}**](${track.uri})`)
      .setThumbnail(track.thumbnail || null)
      .addFields(
        { name: "Author", value: track.author || "Unknown", inline: true },
        { name: "Requested by", value: `${track.requester}`, inline: true },
        { name: "Duration", value: `\`${formatDuration(position)} / ${track.isStream ? "LIVE" : formatDuration(duration)}\``, inline: true },
        { name: "Progress", value: bar, inline: false }
      )
      .setFooter({ text: `Loop: ${player.loop || "off"} | Volume: ${player.volume}%` });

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
