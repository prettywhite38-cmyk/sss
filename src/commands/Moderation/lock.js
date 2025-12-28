/** @format */

const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "lock",
  aliases: ["lockdown"],
  description: "Lock the channel (prevent everyone from sending messages)",
  usage: "[channel]",
  cooldown: 3,
  userPrams: ["ManageChannels"],
  botPrams: ["ManageChannels"],

  run: async (client, message, args) => {
    const channel = message.mentions.channels.first() || message.channel;

    try {
      await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
        SendMessages: false,
      });

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.lock} ${channel} has been locked`);

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to lock channel: ${error.message}` });
    }
  },
};
