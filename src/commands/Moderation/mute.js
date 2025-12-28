/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "mute",
  aliases: ["timeout", "tm"],
  description: "Timeout a member",
  usage: "<user> <duration> [reason]",
  cooldown: 3,
  userPrams: ["ModerateMembers"],
  botPrams: ["ModerateMembers"],

  run: async (client, message, args) => {
    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

    if (!member) {
      return message.reply({ content: `${client.emoji.error} Please mention a member to timeout!` });
    }

    if (member.id === message.author.id) {
      return message.reply({ content: `${client.emoji.error} You cannot timeout yourself!` });
    }

    if (!member.moderatable) {
      return message.reply({ content: `${client.emoji.error} I cannot timeout this member!` });
    }

    if (!args[1]) {
      return message.reply({ content: `${client.emoji.error} Please provide a duration (e.g., 10m, 1h, 1d)!` });
    }

    const durationStr = args[1].toLowerCase();
    let duration = 0;

    const match = durationStr.match(/^(\d+)(s|m|h|d)$/);
    if (!match) {
      return message.reply({ content: `${client.emoji.error} Invalid duration format! Use: 10s, 10m, 1h, 1d` });
    }

    const amount = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case "s":
        duration = amount * 1000;
        break;
      case "m":
        duration = amount * 60 * 1000;
        break;
      case "h":
        duration = amount * 60 * 60 * 1000;
        break;
      case "d":
        duration = amount * 24 * 60 * 60 * 1000;
        break;
    }

    if (duration > 28 * 24 * 60 * 60 * 1000) {
      return message.reply({ content: `${client.emoji.error} Timeout duration cannot exceed 28 days!` });
    }

    const reason = args.slice(2).join(" ") || "No reason provided";

    try {
      await member.timeout(duration, reason);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.mute} **${member.user.tag}** has been timed out`)
        .addFields(
          { name: "Duration", value: durationStr, inline: true },
          { name: "Reason", value: reason, inline: true },
          { name: "Moderator", value: message.author.tag, inline: true }
        );

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to timeout member: ${error.message}` });
    }
  },
};
