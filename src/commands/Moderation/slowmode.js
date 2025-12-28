/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "slowmode",
  aliases: ["sm", "slow"],
  description: "Set slowmode for the channel",
  usage: "<duration>",
  cooldown: 3,
  userPrams: ["ManageChannels"],
  botPrams: ["ManageChannels"],

  run: async (client, message, args) => {
    if (!args[0]) {
      const current = message.channel.rateLimitPerUser;
      return message.reply({ content: `Current slowmode: **${current}** seconds` });
    }

    const input = args[0].toLowerCase();
    let duration = 0;

    if (input === "off" || input === "0") {
      duration = 0;
    } else {
      const match = input.match(/^(\d+)(s|m|h)?$/);
      if (!match) {
        return message.reply({ content: `${client.emoji.error} Invalid duration format! Use: 10s, 5m, 1h, or off` });
      }

      const amount = parseInt(match[1]);
      const unit = match[2] || "s";

      switch (unit) {
        case "s":
          duration = amount;
          break;
        case "m":
          duration = amount * 60;
          break;
        case "h":
          duration = amount * 3600;
          break;
      }
    }

    if (duration > 21600) {
      return message.reply({ content: `${client.emoji.error} Slowmode cannot exceed 6 hours!` });
    }

    try {
      await message.channel.setRateLimitPerUser(duration);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(
          duration === 0
            ? `${client.emoji.success} Slowmode has been disabled`
            : `${client.emoji.success} Slowmode set to **${duration}** seconds`
        );

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to set slowmode: ${error.message}` });
    }
  },
};
