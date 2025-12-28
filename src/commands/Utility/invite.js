/** @format */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "invite",
  aliases: ["inv"],
  description: "Get the bot's invite link",
  usage: "",
  cooldown: 3,

  run: async (client, message, args) => {
    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.invite} Invite ${client.user.username}`)
      .setDescription("Click the buttons below to invite me or join the support server!")
      .setThumbnail(client.user.displayAvatarURL());

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Invite Bot")
        .setStyle(ButtonStyle.Link)
        .setURL(client.config.links.invite)
        .setEmoji("🤖"),
      new ButtonBuilder()
        .setLabel("Support Server")
        .setStyle(ButtonStyle.Link)
        .setURL(client.config.links.support)
        .setEmoji("💬"),
      new ButtonBuilder()
        .setLabel("Vote")
        .setStyle(ButtonStyle.Link)
        .setURL(client.config.links.topgg)
        .setEmoji("⬆️")
    );

    message.reply({ embeds: [embed], components: [row] });
  },
};
