/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "grab",
  aliases: ["save", "dm"],
  description: "Save the current song to your DMs",
  usage: "",
  cooldown: 5,
  player: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!player.current) {
      return message.reply({ content: `${client.emoji.error} Nothing is playing!` });
    }

    const track = player.current;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.music} Saved Song`)
      .setDescription(`[**${track.title}**](${track.uri})`)
      .setThumbnail(track.thumbnail || null)
      .addFields(
        { name: "Author", value: track.author || "Unknown", inline: true },
        { name: "Duration", value: track.isStream ? "LIVE" : formatDuration(track.length), inline: true },
        { name: "Requested in", value: message.guild.name, inline: true }
      )
      .setTimestamp();

    try {
      await message.author.send({ embeds: [embed] });
      message.reply({ content: `${client.emoji.success} Sent the song to your DMs!` });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} I couldn't send you a DM. Please enable DMs from server members.` });
    }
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
