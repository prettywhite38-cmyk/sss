/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "userinfo",
  description: "Show information about a user",
  cooldown: 5,
  options: [
    {
      name: "user",
      description: "The user to get info about",
      type: 6,
      required: false,
    },
  ],

  run: async (client, interaction) => {
    const user = interaction.options.getUser("user") || interaction.user;
    const member = interaction.guild.members.cache.get(user.id);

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
      embed.addFields(
        { name: "Joined", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
        { name: "Nickname", value: member.nickname || "None", inline: true },
        { name: "Highest Role", value: `${member.roles.highest}`, inline: true }
      );
    }

    await interaction.reply({ embeds: [embed] });
  },
};
