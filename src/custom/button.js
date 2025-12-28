/** @format */

const { ButtonBuilder, ButtonStyle, ActionRowBuilder } = require("discord.js");

module.exports = {
  primary: (customId, label, emoji = null, disabled = false) => {
    const button = new ButtonBuilder()
      .setCustomId(customId)
      .setLabel(label)
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled);
    if (emoji) button.setEmoji(emoji);
    return button;
  },

  secondary: (customId, label, emoji = null, disabled = false) => {
    const button = new ButtonBuilder()
      .setCustomId(customId)
      .setLabel(label)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled);
    if (emoji) button.setEmoji(emoji);
    return button;
  },

  success: (customId, label, emoji = null, disabled = false) => {
    const button = new ButtonBuilder()
      .setCustomId(customId)
      .setLabel(label)
      .setStyle(ButtonStyle.Success)
      .setDisabled(disabled);
    if (emoji) button.setEmoji(emoji);
    return button;
  },

  danger: (customId, label, emoji = null, disabled = false) => {
    const button = new ButtonBuilder()
      .setCustomId(customId)
      .setLabel(label)
      .setStyle(ButtonStyle.Danger)
      .setDisabled(disabled);
    if (emoji) button.setEmoji(emoji);
    return button;
  },

  link: (url, label, emoji = null) => {
    const button = new ButtonBuilder().setURL(url).setLabel(label).setStyle(ButtonStyle.Link);
    if (emoji) button.setEmoji(emoji);
    return button;
  },

  row: (...buttons) => {
    return new ActionRowBuilder().addComponents(...buttons);
  },
};
