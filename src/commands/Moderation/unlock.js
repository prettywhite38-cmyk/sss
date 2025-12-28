/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "unlock",
  aliases: [],
  description: "Unlock the channel",
  usage: "[channel]",
  cooldown: 3,
  userPrams: ["ManageChannels"],
  botPrams: ["ManageChannels"],

  run: async (client, message, args) => {
    const channel = message.mentions.channels.first() || message.channel;

    try {
      await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
        SendMessages: null,
      });

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.unlock} ${channel} has been unlocked`);

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to unlock channel: ${error.message}` });
    }
  },
};
