/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "poll",
  aliases: ["vote"],
  description: "Create a simple poll",
  usage: "<question>",
  cooldown: 5,

  run: async (client, message, args) => {
    if (!args.length) {
      return message.reply({ content: `${client.emoji.error} Please provide a question for the poll!` });
    }

    const question = args.join(" ");

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.star} Poll`)
      .setDescription(question)
      .setFooter({ text: `Poll by ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    try {
      await message.delete();
      const pollMsg = await message.channel.send({ embeds: [embed] });
      await pollMsg.react("👍");
      await pollMsg.react("👎");
      await pollMsg.react("🤷");
    } catch (error) {
      message.channel.send({ content: `${client.emoji.error} Failed to create poll!` });
    }
  },
};
