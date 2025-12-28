/** @format */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "avatar",
  aliases: ["av", "pfp", "icon"],
  description: "Show a user's avatar",
  usage: "[user]",
  cooldown: 3,

  run: async (client, message, args) => {
    const user = message.mentions.users.first() || (args[0] ? await client.users.fetch(args[0]).catch(() => null) : message.author);

    if (!user) {
      return message.reply({ content: `${client.emoji.error} User not found!` });
    }

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${user.tag}'s Avatar`)
      .setImage(user.displayAvatarURL({ dynamic: true, size: 4096 }));

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("PNG")
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ extension: "png", size: 4096 })),
      new ButtonBuilder()
        .setLabel("JPG")
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ extension: "jpg", size: 4096 })),
      new ButtonBuilder()
        .setLabel("WEBP")
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ extension: "webp", size: 4096 }))
    );

    message.reply({ embeds: [embed], components: [row] });
  },
};
