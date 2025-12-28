/** @format */

const { EmbedBuilder } = require("discord.js");

// In-memory warnings storage (use a database in production)
const warnings = new Map();

module.exports = {
  name: "warnings",
  aliases: ["warns", "infractions"],
  description: "View warnings for a member",
  usage: "[user]",
  cooldown: 3,

  run: async (client, message, args) => {
    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]) || message.member;
    const key = `${message.guild.id}-${member.id}`;

    const userWarnings = warnings.get(key) || [];

    if (userWarnings.length === 0) {
      return message.reply({ content: `${client.emoji.success} **${member.user.tag}** has no warnings!` });
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.warning} Warnings for ${member.user.tag}`)
      .setDescription(
        userWarnings
          .map(
            (w, i) =>
              `**${i + 1}.** ${w.reason}\n` +
              `   Moderator: <@${w.moderator}> | <t:${Math.floor(w.timestamp / 1000)}:R>`
          )
          .join("\n\n")
      )
      .setFooter({ text: `Total: ${userWarnings.length} warnings` });

    message.reply({ embeds: [embed] });
  },
};
