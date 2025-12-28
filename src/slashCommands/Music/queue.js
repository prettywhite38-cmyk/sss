/** @format */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "queue",
  description: "Show the current queue",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,
  options: [
    {
      name: "page",
      description: "Page number to view",
      type: 4,
      required: false,
    },
  ],

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);
    const queue = player.queue;

    if (!player.current && queue.length === 0) {
      return interaction.reply({ content: `${client.emoji.error} The queue is empty!`, ephemeral: true });
    }

    const songsPerPage = 10;
    const totalPages = Math.ceil(queue.length / songsPerPage) || 1;
    let currentPage = interaction.options.getInteger("page") || 1;

    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const start = (currentPage - 1) * songsPerPage;
    const end = start + songsPerPage;
    const tracks = queue.slice(start, end);

    const queueList = tracks
      .map((track, index) => `**${start + index + 1}.** [${track.title}](${track.uri}) - \`${formatDuration(track.length)}\``)
      .join("\n");

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.queue} Queue for ${interaction.guild.name}`)
      .setDescription(
        `**Now Playing:**\n[${player.current.title}](${player.current.uri}) - \`${formatDuration(player.current.length)}\`\n\n` +
        `**Up Next:**\n${queueList || "No more songs in queue"}`
      )
      .setFooter({ text: `Page ${currentPage}/${totalPages} | ${queue.length} songs in queue` });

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
