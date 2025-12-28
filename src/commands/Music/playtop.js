/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "playtop",
  aliases: ["pt", "ptop"],
  description: "Add a song to the top of the queue",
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

    const track = result.tracks[0];
    player.queue.unshift(track);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setDescription(`${client.emoji.addsong} Added [**${track.title}**](${track.uri}) to the top of the queue`);

    message.reply({ embeds: [embed] });

    if (!player.playing && !player.paused) player.play();
  },
};
