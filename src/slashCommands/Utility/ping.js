/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "ping",
  description: "Check the bot's latency",
  cooldown: 3,

  run: async (client, interaction) => {
    const sent = await interaction.reply({ content: "Pinging...", fetchReply: true });

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.ping} Pong!`)
      .addFields(
        {
          name: "Bot Latency",
          value: `\`${sent.createdTimestamp - interaction.createdTimestamp}ms\``,
          inline: true,
        },
        {
          name: "API Latency",
          value: `\`${Math.round(client.ws.ping)}ms\``,
          inline: true,
        }
      );

    await interaction.editReply({ content: null, embeds: [embed] });
  },
};
