/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "join",
  aliases: ["connect", "j"],
  description: "Join your voice channel",
  usage: "",
  cooldown: 3,
  inVoiceChannel: true,
  botPrams: ["Connect", "Speak"],

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (player) {
      return message.reply({ content: `${client.emoji.error} I'm already connected to a voice channel!` });
    }

    await client.manager.createPlayer({
      guildId: message.guild.id,
      voiceId: message.member.voice.channelId,
      textId: message.channel.id,
      deaf: true,
    });

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.success} Joined <#${message.member.voice.channelId}>`);

    message.reply({ embeds: [embed] });
  },
};
