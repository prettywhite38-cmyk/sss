/** @format */

const { EmbedBuilder } = require("discord.js");

// In-memory warnings storage (use a database in production)
const warnings = new Map();

module.exports = {
  name: "warn",
  aliases: ["w"],
  description: "Warn a member",
  usage: "<user> [reason]",
  cooldown: 3,
  userPrams: ["ModerateMembers"],

  run: async (client, message, args) => {
    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

    if (!member) {
      return message.reply({ content: `${client.emoji.error} Please mention a member to warn!` });
    }

    if (member.id === message.author.id) {
      return message.reply({ content: `${client.emoji.error} You cannot warn yourself!` });
    }

    if (member.id === client.user.id) {
      return message.reply({ content: `${client.emoji.error} You cannot warn me!` });
    }

    const reason = args.slice(1).join(" ") || "No reason provided";
    const key = `${message.guild.id}-${member.id}`;

    if (!warnings.has(key)) {
      warnings.set(key, []);
    }

    warnings.get(key).push({
      reason,
      moderator: message.author.id,
      timestamp: Date.now(),
    });

    const warnCount = warnings.get(key).length;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.warning} **${member.user.tag}** has been warned`)
      .addFields(
        { name: "Reason", value: reason, inline: true },
        { name: "Warnings", value: `${warnCount}`, inline: true },
        { name: "Moderator", value: message.author.tag, inline: true }
      );

    message.reply({ embeds: [embed] });

    // Try to DM the user
    try {
      await member.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.embedColor)
            .setTitle(`You have been warned in ${message.guild.name}`)
            .addFields({ name: "Reason", value: reason }, { name: "Warning #", value: `${warnCount}` }),
        ],
      });
    } catch (e) {}
  },
};
