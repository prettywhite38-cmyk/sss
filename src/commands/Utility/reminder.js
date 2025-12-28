/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "reminder",
  aliases: ["remind", "remindme"],
  description: "Set a reminder",
  usage: "<time> <message>",
  cooldown: 5,

  run: async (client, message, args) => {
    if (args.length < 2) {
      return message.reply({ content: `${client.emoji.error} Usage: ${client.prefix}reminder <time> <message>\nExample: ${client.prefix}reminder 10m Take a break` });
    }

    const timeStr = args[0].toLowerCase();
    const reminderText = args.slice(1).join(" ");

    const match = timeStr.match(/^(\d+)(s|m|h|d)$/);
    if (!match) {
      return message.reply({ content: `${client.emoji.error} Invalid time format! Use: 30s, 10m, 1h, 1d` });
    }

    const amount = parseInt(match[1]);
    const unit = match[2];
    let ms = 0;

    switch (unit) {
      case "s":
        ms = amount * 1000;
        break;
      case "m":
        ms = amount * 60 * 1000;
        break;
      case "h":
        ms = amount * 60 * 60 * 1000;
        break;
      case "d":
        ms = amount * 24 * 60 * 60 * 1000;
        break;
    }

    if (ms > 7 * 24 * 60 * 60 * 1000) {
      return message.reply({ content: `${client.emoji.error} Reminder time cannot exceed 7 days!` });
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} I will remind you in **${timeStr}**`)
      .setFooter({ text: reminderText });

    await message.reply({ embeds: [embed] });

    setTimeout(async () => {
      const reminderEmbed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setTitle(`${client.emoji.time} Reminder!`)
        .setDescription(reminderText)
        .setFooter({ text: `Set ${timeStr} ago` });

      try {
        await message.author.send({ embeds: [reminderEmbed] });
      } catch (e) {
        message.channel.send({ content: `<@${message.author.id}>`, embeds: [reminderEmbed] });
      }
    }, ms);
  },
};
