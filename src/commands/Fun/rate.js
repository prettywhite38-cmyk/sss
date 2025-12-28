/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "rate",
  aliases: ["ratewaifu"],
  description: "Rate something from 0 to 10",
  usage: "<thing>",
  cooldown: 3,

  run: async (client, message, args) => {
    if (!args.length) {
      return message.reply({ content: `${client.emoji.error} Please provide something to rate!` });
    }

    const thing = args.join(" ");
    const rating = Math.floor(Math.random() * 11);

    let emoji;
    if (rating <= 3) emoji = "😔";
    else if (rating <= 6) emoji = "😐";
    else if (rating <= 8) emoji = "😊";
    else emoji = "😍";

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.star} Rating`)
      .setDescription(`I rate **${thing}** a **${rating}/10** ${emoji}`);

    message.reply({ embeds: [embed] });
  },
};
