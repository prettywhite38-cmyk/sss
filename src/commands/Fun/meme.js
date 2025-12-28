/** @format */

const { EmbedBuilder } = require("discord.js");
const axios = require("axios");

module.exports = {
  name: "meme",
  aliases: ["reddit"],
  description: "Get a random meme from Reddit",
  usage: "",
  cooldown: 5,

  run: async (client, message, args) => {
    try {
      const response = await axios.get("https://meme-api.com/gimme");
      const meme = response.data;

      if (meme.nsfw && !message.channel.nsfw) {
        return message.reply({ content: `${client.emoji.error} Cannot show NSFW content in this channel!` });
      }

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setTitle(meme.title)
        .setURL(meme.postLink)
        .setImage(meme.url)
        .setFooter({ text: `👍 ${meme.ups} | r/${meme.subreddit}` });

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to fetch meme!` });
    }
  },
};
