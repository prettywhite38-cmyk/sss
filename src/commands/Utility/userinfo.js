/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "userinfo",
  aliases: ["ui", "whois", "user"],
  description: "Show information about a user",
  usage: "[user]",
  cooldown: 5,

  run: async (client, message, args) => {
    const user = message.mentions.users.first() || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : message.author);

    if (!user) {
      return message.reply({ content: `${client.emoji.error} User not found!` });
    }

    const member = message.guild.members.cache.get(user.id);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.user} ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
      .addFields(
        { name: "ID", value: `\`${user.id}\``, inline: true },
        { name: "Bot", value: user.bot ? "Yes" : "No", inline: true },
        { name: "Created", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true }
      );

    if (member) {
      const roles = member.roles.cache
        .filter((r) => r.id !== message.guild.id)
        .sort((a, b) => b.position - a.position)
        .map((r) => r.toString())
        .slice(0, 10);

      embed.addFields(
        { name: "Joined", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
        { name: "Nickname", value: member.nickname || "None", inline: true },
        { name: "Highest Role", value: `${member.roles.highest}`, inline: true },
        { name: `Roles (${member.roles.cache.size - 1})`, value: roles.join(", ") || "None", inline: false }
      );
    }

    message.reply({ embeds: [embed] });
  },
};
