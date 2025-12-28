/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "ping",
  aliases: ["pong", "latency"],
  description: "Check the bot's latency",
  usage: "",
  cooldown: 3,

  run: async (client, message, args) => {
    const sent = await message.reply({ content: "Pinging..." });

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.ping} Pong!`)
      .addFields(
        {
          name: "Bot Latency",
          value: `\`${sent.createdTimestamp - message.createdTimestamp}ms\``,
          inline: true,
        },
        {
          name: "API Latency",
          value: `\`${Math.round(client.ws.ping)}ms\``,
          inline: true,
        }
      );

    await sent.edit({ content: null, embeds: [embed] });
  },
};
