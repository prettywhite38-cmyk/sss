/** @format */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "queue",
  aliases: ["q", "list"],
  description: "Show the current queue",
  usage: "[page]",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);
    const queue = player.queue;

    if (!player.current && queue.length === 0) {
      return message.reply({ content: `${client.emoji.error} The queue is empty!` });
    }

    const songsPerPage = 10;
    const totalPages = Math.ceil(queue.length / songsPerPage) || 1;
    let currentPage = parseInt(args[0]) || 1;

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
      .setTitle(`${client.emoji.queue} Queue for ${message.guild.name}`)
      .setDescription(
        `**Now Playing:**\n[${player.current.title}](${player.current.uri}) - \`${formatDuration(player.current.length)}\`\n\n` +
        `**Up Next:**\n${queueList || "No more songs in queue"}`
      )
      .setFooter({ text: `Page ${currentPage}/${totalPages} | ${queue.length} songs in queue` });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("queue_prev")
        .setLabel("Previous")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(currentPage === 1),
      new ButtonBuilder()
        .setCustomId("queue_next")
        .setLabel("Next")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(currentPage === totalPages)
    );

    const msg = await message.reply({ embeds: [embed], components: totalPages > 1 ? [row] : [] });

    if (totalPages <= 1) return;

    const collector = msg.createMessageComponentCollector({ time: 60000 });

    collector.on("collect", async (i) => {
      if (i.user.id !== message.author.id) {
        return i.reply({ content: "This is not your queue!", ephemeral: true });
      }

      if (i.customId === "queue_prev") currentPage--;
      else if (i.customId === "queue_next") currentPage++;

      const newStart = (currentPage - 1) * songsPerPage;
      const newEnd = newStart + songsPerPage;
      const newTracks = queue.slice(newStart, newEnd);

      const newQueueList = newTracks
        .map((track, index) => `**${newStart + index + 1}.** [${track.title}](${track.uri}) - \`${formatDuration(track.length)}\``)
        .join("\n");

      embed.setDescription(
        `**Now Playing:**\n[${player.current.title}](${player.current.uri}) - \`${formatDuration(player.current.length)}\`\n\n` +
        `**Up Next:**\n${newQueueList || "No more songs in queue"}`
      );
      embed.setFooter({ text: `Page ${currentPage}/${totalPages} | ${queue.length} songs in queue` });

      row.components[0].setDisabled(currentPage === 1);
      row.components[1].setDisabled(currentPage === totalPages);

      await i.update({ embeds: [embed], components: [row] });
    });

    collector.on("end", () => {
      row.components.forEach((btn) => btn.setDisabled(true));
      msg.edit({ components: [row] }).catch(() => {});
    });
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
