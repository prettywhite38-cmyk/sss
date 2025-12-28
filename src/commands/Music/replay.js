/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "replay",
  aliases: ["restart"],
  description: "Replay the current song from the beginning",
  usage: "",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!player.current) {
      return message.reply({ content: `${client.emoji.error} Nothing is playing!` });
    }

    player.seek(0);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.loop} Replaying **${player.current.title}** from the beginning`);

    message.reply({ embeds: [embed] });
  },
};
