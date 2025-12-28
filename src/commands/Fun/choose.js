/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "choose",
  aliases: ["pick", "decide"],
  description: "Let the bot choose between options",
  usage: "<option1> | <option2> | ...",
  cooldown: 3,

  run: async (client, message, args) => {
    const input = args.join(" ");
    const options = input.split("|").map((o) => o.trim()).filter((o) => o.length > 0);

    if (options.length < 2) {
      return message.reply({ content: `${client.emoji.error} Please provide at least 2 options separated by |` });
    }

    const choice = options[Math.floor(Math.random() * options.length)];

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle("🤔 I choose...")
      .setDescription(`**${choice}**`)
      .setFooter({ text: `From ${options.length} options` });

    message.reply({ embeds: [embed] });
  },
};
