/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "play",
  description: "Play a song from various sources",
  cooldown: 3,
  inVoiceChannel: true,
  sameVoiceChannel: true,
  botPrams: ["Connect", "Speak"],
  options: [
    {
      name: "query",
      description: "The song name or URL to play",
      type: 3,
      required: true,
    },
  ],

  run: async (client, interaction) => {
    await interaction.deferReply();

    const query = interaction.options.getString("query");
    const player = await client.manager.createPlayer({
      guildId: interaction.guildId,
      voiceId: interaction.member.voice.channelId,
      textId: interaction.channelId,
      deaf: true,
    });

    const result = await player.search(query, { requester: interaction.user });

    if (!result.tracks.length) {
      return interaction.editReply({ content: `${client.emoji.error} No results found!` });
    }

    if (result.type === "PLAYLIST") {
      for (const track of result.tracks) {
        player.queue.add(track);
      }

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.playlist} Added **${result.tracks.length}** songs from **${result.playlistName}**`);

      await interaction.editReply({ embeds: [embed] });
    } else {
      player.queue.add(result.tracks[0]);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.addsong} Added [**${result.tracks[0].title}**](${result.tracks[0].uri}) to the queue`);

      await interaction.editReply({ embeds: [embed] });
    }

    if (!player.playing && !player.paused) player.play();
  },
};
