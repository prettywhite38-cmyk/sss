/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "coinflip",
  aliases: ["coin", "flip", "cf"],
  description: "Flip a coin",
  usage: "",
  cooldown: 3,

  run: async (client, message, args) => {
    const result = Math.random() < 0.5 ? "Heads" : "Tails";
    const emoji = result === "Heads" ? "🪙" : "💿";

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${emoji} Coin Flip`)
      .setDescription(`The coin landed on **${result}**!`);

    message.reply({ embeds: [embed] });
  },
};
