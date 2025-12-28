/** @format */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "avatar",
  description: "Show a user's avatar",
  cooldown: 3,
  options: [
    {
      name: "user",
      description: "The user to get avatar for",
      type: 6,
      required: false,
    },
  ],

  run: async (client, interaction) => {
    const user = interaction.options.getUser("user") || interaction.user;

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

    await interaction.reply({ embeds: [embed], components: [row] });
  },
};
