/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "rps",
  aliases: ["rockpaperscissors"],
  description: "Play rock paper scissors",
  usage: "<rock|paper|scissors>",
  cooldown: 3,

  run: async (client, message, args) => {
    const choices = ["rock", "paper", "scissors"];
    const emojis = { rock: "🪨", paper: "📄", scissors: "✂️" };

    if (!args[0] || !choices.includes(args[0].toLowerCase())) {
      return message.reply({ content: `${client.emoji.error} Please choose rock, paper, or scissors!` });
    }

    const userChoice = args[0].toLowerCase();
    const botChoice = choices[Math.floor(Math.random() * choices.length)];

    let result;
    if (userChoice === botChoice) {
      result = "It's a tie!";
    } else if (
      (userChoice === "rock" && botChoice === "scissors") ||
      (userChoice === "paper" && botChoice === "rock") ||
      (userChoice === "scissors" && botChoice === "paper")
    ) {
      result = "You win! 🎉";
    } else {
      result = "You lose! 😢";
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle("🎮 Rock Paper Scissors")
      .addFields(
        { name: "Your Choice", value: `${emojis[userChoice]} ${userChoice}`, inline: true },
        { name: "My Choice", value: `${emojis[botChoice]} ${botChoice}`, inline: true },
        { name: "Result", value: result, inline: false }
      );

    message.reply({ embeds: [embed] });
  },
};
