/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "shutdown",
  aliases: ["die", "exit"],
  description: "Shutdown the bot (Owner only)",
  usage: "",
  cooldown: 0,
  ownerOnly: true,

  run: async (client, message, args) => {
    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Shutting down...`);

    await message.reply({ embeds: [embed] });

    client.destroy();
    process.exit(0);
  },
};
