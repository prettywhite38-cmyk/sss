/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "play",
  aliases: ["p"],
  description: "Play a song from various sources",
  usage: "<song name or url>",
  cooldown: 3,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    if (!args.length) {
      return message.reply({ content: `${client.emoji.error} Please provide a song name or URL!` });
    }

    const query = args.join(" ");
    const player = await client.manager.createPlayer({
      guildId: message.guild.id,
      voiceId: message.member.voice.channelId,
      textId: message.channel.id,
      deaf: true,
    });

    const result = await player.search(query, { requester: message.author });
    if (!result.tracks.length) {
      return message.reply({ content: `${client.emoji.error} No results found!` });
    }

    if (result.type === "PLAYLIST") {
      for (const track of result.tracks) {
        player.queue.add(track);
      }

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.playlist} Added **${result.tracks.length}** songs from **${result.playlistName}**`);

      message.reply({ embeds: [embed] });
    } else {
      player.queue.add(result.tracks[0]);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.addsong} Added [**${result.tracks[0].title}**](${result.tracks[0].uri}) to the queue`);

      message.reply({ embeds: [embed] });
    }

    if (!player.playing && !player.paused) player.play();
  },
};
