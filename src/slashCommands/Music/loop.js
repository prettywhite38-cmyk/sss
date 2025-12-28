/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "loop",
  description: "Toggle loop mode",
  cooldown: 3,
  player: true,
  inVoiceChannel: true,
  sameVoiceChannel: true,
  options: [
    {
      name: "mode",
      description: "Loop mode",
      type: 3,
      required: false,
      choices: [
        { name: "Off", value: "none" },
        { name: "Track", value: "track" },
        { name: "Queue", value: "queue" },
      ],
    },
  ],

  run: async (client, interaction) => {
    const player = client.manager.players.get(interaction.guildId);

    const modes = ["none", "track", "queue"];
    let mode = interaction.options.getString("mode");

    if (!mode) {
      const currentIndex = modes.indexOf(player.loop || "none");
      mode = modes[(currentIndex + 1) % 3];
    }

    player.setLoop(mode);

    const modeText = mode === "none" ? "Off" : mode === "track" ? "Track" : "Queue";
    const emoji = mode === "none" ? client.emoji.success : mode === "track" ? client.emoji.loopone : client.emoji.loop;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${emoji} Loop mode set to **${modeText}**`);

    await interaction.reply({ embeds: [embed] });
  },
};
