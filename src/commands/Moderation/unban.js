/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "unban",
  aliases: ["ub"],
  description: "Unban a user from the server",
  usage: "<user id> [reason]",
  cooldown: 3,
  userPrams: ["BanMembers"],
  botPrams: ["BanMembers"],

  run: async (client, message, args) => {
    if (!args[0]) {
      return message.reply({ content: `${client.emoji.error} Please provide a user ID to unban!` });
    }

    const userId = args[0];
    const reason = args.slice(1).join(" ") || "No reason provided";

    try {
      const bans = await message.guild.bans.fetch();
      const bannedUser = bans.get(userId);

      if (!bannedUser) {
        return message.reply({ content: `${client.emoji.error} This user is not banned!` });
      }

      await message.guild.members.unban(userId, reason);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.success} **${bannedUser.user.tag}** has been unbanned`)
        .addFields({ name: "Reason", value: reason }, { name: "Moderator", value: message.author.tag });

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to unban user: ${error.message}` });
    }
  },
};
