/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "uptime",
  aliases: ["up"],
  description: "Show the bot's uptime",
  usage: "",
  cooldown: 3,

  run: async (client, message, args) => {
    const uptime = client.uptime;

    const days = Math.floor(uptime / (1000 * 60 * 60 * 24));
    const hours = Math.floor((uptime / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((uptime / (1000 * 60)) % 60);
    const seconds = Math.floor((uptime / 1000) % 60);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.uptime} Uptime`)
      .setDescription(`\`${days}d ${hours}h ${minutes}m ${seconds}s\``)
      .setFooter({ text: `Online since` })
      .setTimestamp(Date.now() - uptime);

    message.reply({ embeds: [embed] });
  },
};
