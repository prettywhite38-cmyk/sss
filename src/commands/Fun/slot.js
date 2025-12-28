/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "slot",
  aliases: ["slots", "slotmachine"],
  description: "Play the slot machine",
  usage: "",
  cooldown: 5,

  run: async (client, message, args) => {
    const emojis = ["🍎", "🍊", "🍋", "🍇", "🍒", "💎", "7️⃣"];

    const slot1 = emojis[Math.floor(Math.random() * emojis.length)];
    const slot2 = emojis[Math.floor(Math.random() * emojis.length)];
    const slot3 = emojis[Math.floor(Math.random() * emojis.length)];

    let result;
    let color = client.embedColor;

    if (slot1 === slot2 && slot2 === slot3) {
      result = "🎉 JACKPOT! All three match!";
      color = "#FFD700";
    } else if (slot1 === slot2 || slot2 === slot3 || slot1 === slot3) {
      result = "✨ Two match! Small win!";
      color = "#00FF00";
    } else {
      result = "😢 No matches. Try again!";
      color = "#FF0000";
    }

    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle("🎰 Slot Machine")
      .setDescription(
        `╔══════════╗\n` +
        `║ ${slot1} │ ${slot2} │ ${slot3} ║\n` +
        `╚══════════╝\n\n` +
        result
      );

    message.reply({ embeds: [embed] });
  },
};
