/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "unmute",
  aliases: ["untimeout", "utm"],
  description: "Remove timeout from a member",
  usage: "<user> [reason]",
  cooldown: 3,
  userPrams: ["ModerateMembers"],
  botPrams: ["ModerateMembers"],

  run: async (client, message, args) => {
    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

    if (!member) {
      return message.reply({ content: `${client.emoji.error} Please mention a member to unmute!` });
    }

    if (!member.isCommunicationDisabled()) {
      return message.reply({ content: `${client.emoji.error} This member is not timed out!` });
    }

    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      await member.timeout(null, reason);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.unmute} **${member.user.tag}**'s timeout has been removed`)
        .addFields({ name: "Reason", value: reason }, { name: "Moderator", value: message.author.tag });

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to unmute member: ${error.message}` });
    }
  },
};
