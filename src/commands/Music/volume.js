/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "volume",
  aliases: ["vol", "v"],
  description: "Set the player volume (0-150)",
  usage: "<0-150>",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    if (!args[0]) {
      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.volume} Current volume: **${player.volume}%**`);
      return message.reply({ embeds: [embed] });
    }

    const volume = parseInt(args[0]);

    if (isNaN(volume) || volume < 0 || volume > 150) {
      return message.reply({ content: `${client.emoji.error} Volume must be between 0 and 150!` });
    }

    player.setVolume(volume);

    const emoji = volume === 0 ? client.emoji.volumemute : volume < 50 ? client.emoji.volumelow : client.emoji.volume;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${emoji} Volume set to **${volume}%**`);

    message.reply({ embeds: [embed] });
  },
};
