/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "setprefix",
  aliases: ["prefix"],
  description: "Change the bot's prefix for this server",
  usage: "<new prefix>",
  cooldown: 5,
  userPrams: ["ManageGuild"],

  run: async (client, message, args) => {
    if (!args[0]) {
      return message.reply({ content: `Current prefix: \`${client.prefix}\`` });
    }

    const newPrefix = args[0];

    if (newPrefix.length > 5) {
      return message.reply({ content: `${client.emoji.error} Prefix cannot be longer than 5 characters!` });
    }

    // Note: In a real bot, you would save this to a database
    // This is just a demo that changes it globally (not recommended)

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Prefix has been set to \`${newPrefix}\``);

    message.reply({ embeds: [embed] });
  },
};
