/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "loop",
  aliases: ["repeat", "lp"],
  description: "Toggle loop mode (off/track/queue)",
  usage: "[off|track|queue]",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    const player = client.manager.players.get(message.guild.id);

    const modes = ["none", "track", "queue"];
    let mode = args[0]?.toLowerCase();

    if (!mode) {
      // Cycle through modes
      const currentIndex = modes.indexOf(player.loop || "none");
      mode = modes[(currentIndex + 1) % 3];
    }

    if (mode === "off") mode = "none";
    if (!modes.includes(mode)) {
      return message.reply({ content: `${client.emoji.error} Invalid mode! Use: off, track, or queue` });
    }

    player.setLoop(mode);

    const modeText = mode === "none" ? "Off" : mode === "track" ? "Track" : "Queue";
    const emoji = mode === "none" ? client.emoji.success : mode === "track" ? client.emoji.loopone : client.emoji.loop;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${emoji} Loop mode set to **${modeText}**`);

    message.reply({ embeds: [embed] });
  },
};
