/** @format */

const { EmbedBuilder, version: djsVersion } = require("discord.js");
const { formatBytes } = require("../../utils/convert");
const os = require("os");

module.exports = {
  name: "botinfo",
  aliases: ["bi", "stats", "about"],
  description: "Show information about the bot",
  usage: "",
  cooldown: 5,

  run: async (client, message, args) => {
    const uptime = formatUptime(client.uptime);
    const memUsage = formatBytes(process.memoryUsage().heapUsed);
    const totalMem = formatBytes(os.totalmem());

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.bot} ${client.user.username} Stats`)
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: "Servers", value: `\`${client.guilds.cache.size}\``, inline: true },
        { name: "Users", value: `\`${client.guilds.cache.reduce((a, g) => a + g.memberCount, 0)}\``, inline: true },
        { name: "Channels", value: `\`${client.channels.cache.size}\``, inline: true },
        { name: "Uptime", value: `\`${uptime}\``, inline: true },
        { name: "Memory", value: `\`${memUsage} / ${totalMem}\``, inline: true },
        { name: "Ping", value: `\`${Math.round(client.ws.ping)}ms\``, inline: true },
        { name: "Node.js", value: `\`${process.version}\``, inline: true },
        { name: "Discord.js", value: `\`v${djsVersion}\``, inline: true },
        { name: "Commands", value: `\`${client.commands.size}\``, inline: true }
      )
      .setFooter({ text: `Made with love by ${client.config.team.owner.name}` });

    message.reply({ embeds: [embed] });
  },
};

function formatUptime(ms) {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));

  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (seconds) parts.push(`${seconds}s`);

  return parts.join(" ") || "0s";
}
