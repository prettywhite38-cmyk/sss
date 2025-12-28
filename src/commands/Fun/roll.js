/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "roll",
  aliases: ["dice", "d"],
  description: "Roll a dice",
  usage: "[sides] or [XdY format]",
  cooldown: 3,

  run: async (client, message, args) => {
    let sides = 6;
    let count = 1;
    let results = [];

    if (args[0]) {
      if (args[0].includes("d")) {
        const parts = args[0].toLowerCase().split("d");
        count = parseInt(parts[0]) || 1;
        sides = parseInt(parts[1]) || 6;

        if (count > 10) count = 10;
        if (sides > 100) sides = 100;
      } else {
        sides = parseInt(args[0]) || 6;
      }
    }

    for (let i = 0; i < count; i++) {
      results.push(Math.floor(Math.random() * sides) + 1);
    }

    const total = results.reduce((a, b) => a + b, 0);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle("🎲 Dice Roll")
      .setDescription(
        count > 1
          ? `**Results:** ${results.join(", ")}\n**Total:** ${total}`
          : `You rolled a **${results[0]}**!`
      )
      .setFooter({ text: `${count}d${sides}` });

    message.reply({ embeds: [embed] });
  },
};
