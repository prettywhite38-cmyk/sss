/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "leave",
  aliases: ["bye", "quit"],
  description: "Leave the voice channel",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const channelId = player.voiceId;
    player.destroy();

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Left <#${channelId}>`);

    message.reply({ embeds: [embed] });
  },
};
