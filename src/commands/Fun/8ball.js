/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "8ball",
  aliases: ["magic8ball", "ask"],
  description: "Ask the magic 8 ball a question",
  usage: "<question>",
  cooldown: 3,

  run: async (client, message, args) => {
    if (!args.length) {
      return message.reply({ content: `${client.emoji.error} Please ask a question!` });
    }

    const responses = [
      "It is certain.",
      "It is decidedly so.",
      "Without a doubt.",
      "Yes, definitely.",
      "You may rely on it.",
      "As I see it, yes.",
      "Most likely.",
      "Outlook good.",
      "Yes.",
      "Signs point to yes.",
      "Reply hazy, try again.",
      "Ask again later.",
      "Better not tell you now.",
      "Cannot predict now.",
      "Concentrate and ask again.",
      "Don't count on it.",
      "My reply is no.",
      "My sources say no.",
      "Outlook not so good.",
      "Very doubtful.",
    ];

    const response = responses[Math.floor(Math.random() * responses.length)];

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle("🎱 Magic 8 Ball")
      .addFields(
        { name: "Question", value: args.join(" "), inline: false },
        { name: "Answer", value: response, inline: false }
      );

    message.reply({ embeds: [embed] });
  },
};
