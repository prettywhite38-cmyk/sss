/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "nodes",
  aliases: ["lavalink", "nodestats"],
  description: "Show Lavalink node status",
  usage: "",
  cooldown: 5,

  run: async (client, message, args) => {
    const nodes = client.manager.shoukaku.nodes;

    if (nodes.size === 0) {
      return message.reply({ content: `${client.emoji.error} No nodes connected!` });
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.settings} Lavalink Nodes`)
      .setDescription(`Total nodes: ${nodes.size}`);

    nodes.forEach((node, name) => {
      const stats = node.stats;
      const status = node.state === 2 ? "🟢 Connected" : "🔴 Disconnected";

      embed.addFields({
        name: `${name}`,
        value:
          `Status: ${status}\n` +
          `Players: ${stats?.playingPlayers || 0}/${stats?.players || 0}\n` +
          `Uptime: ${stats ? formatUptime(stats.uptime) : "N/A"}\n` +
          `Memory: ${stats ? formatBytes(stats.memory.used) : "N/A"} / ${stats ? formatBytes(stats.memory.reservable) : "N/A"}\n` +
          `CPU: ${stats ? stats.cpu.systemLoad.toFixed(2) : "N/A"}%`,
        inline: true,
      });
    });

    message.reply({ embeds: [embed] });
  },
};

function formatUptime(ms) {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  return `${hours}h ${minutes}m`;
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
