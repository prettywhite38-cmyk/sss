/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "ban",
  aliases: ["b"],
  description: "Ban a member from the server",
  usage: "<user> [reason]",
  cooldown: 3,
  userPrams: ["BanMembers"],
  botPrams: ["BanMembers"],

  run: async (client, message, args) => {
    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

    if (!member) {
      return message.reply({ content: `${client.emoji.error} Please mention a member to ban!` });
    }

    if (member.id === message.author.id) {
      return message.reply({ content: `${client.emoji.error} You cannot ban yourself!` });
    }

    if (member.id === client.user.id) {
      return message.reply({ content: `${client.emoji.error} I cannot ban myself!` });
    }

    if (!member.bannable) {
      return message.reply({ content: `${client.emoji.error} I cannot ban this member!` });
    }

    if (message.member.roles.highest.position <= member.roles.highest.position) {
      return message.reply({ content: `${client.emoji.error} You cannot ban someone with equal or higher role!` });
    }

    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      await member.ban({ reason });

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.ban} **${member.user.tag}** has been banned`)
        .addFields({ name: "Reason", value: reason }, { name: "Moderator", value: message.author.tag });

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to ban member: ${error.message}` });
    }
  },
};
