/** @format */

const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "kick",
  aliases: ["k"],
  description: "Kick a member from the server",
  usage: "<user> [reason]",
  cooldown: 3,
  userPrams: ["KickMembers"],
  botPrams: ["KickMembers"],

  run: async (client, message, args) => {
    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

    if (!member) {
      return message.reply({ content: `${client.emoji.error} Please mention a member to kick!` });
    }

    if (member.id === message.author.id) {
      return message.reply({ content: `${client.emoji.error} You cannot kick yourself!` });
    }

    if (member.id === client.user.id) {
      return message.reply({ content: `${client.emoji.error} I cannot kick myself!` });
    }

    if (!member.kickable) {
      return message.reply({ content: `${client.emoji.error} I cannot kick this member!` });
    }

    if (message.member.roles.highest.position <= member.roles.highest.position) {
      return message.reply({ content: `${client.emoji.error} You cannot kick someone with equal or higher role!` });
    }

    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      await member.kick(reason);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.kick} **${member.user.tag}** has been kicked`)
        .addFields({ name: "Reason", value: reason }, { name: "Moderator", value: message.author.tag });

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to kick member: ${error.message}` });
    }
  },
};
