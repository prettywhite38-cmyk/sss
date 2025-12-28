/** @format */

const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");

module.exports = {
  name: "search",
  aliases: ["find", "sr"],
  description: "Search for a song and select from results",
  usage: "<query>",
  cooldown: 5,
  inVoiceChannel: true,
  sameVoiceChannel: true,

  run: async (client, message, args) => {
    if (!args.length) {
      return message.reply({ content: `${client.emoji.error} Please provide a search query!` });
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

    const tracks = result.tracks.slice(0, 10);

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.search} Search Results`)
      .setDescription(tracks.map((t, i) => `**${i + 1}.** [${t.title}](${t.uri}) - \`${formatDuration(t.length)}\``).join("\n"))
      .setFooter({ text: "Select a song from the menu below" });

    const menu = new StringSelectMenuBuilder()
      .setCustomId("search_select")
      .setPlaceholder("Select a song")
      .addOptions(
        tracks.map((t, i) => ({
          label: t.title.slice(0, 100),
          description: t.author?.slice(0, 100) || "Unknown",
          value: i.toString(),
        }))
      );

    const row = new ActionRowBuilder().addComponents(menu);

    const msg = await message.reply({ embeds: [embed], components: [row] });

    const collector = msg.createMessageComponentCollector({
      filter: (i) => i.user.id === message.author.id,
      time: 30000,
    });

    collector.on("collect", async (i) => {
      const index = parseInt(i.values[0]);
      const track = tracks[index];

      player.queue.add(track);

      const addEmbed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.addsong} Added [**${track.title}**](${track.uri}) to the queue`);

      await i.update({ embeds: [addEmbed], components: [] });

      if (!player.playing && !player.paused) player.play();
      collector.stop();
    });

    collector.on("end", (collected, reason) => {
      if (reason === "time") {
        const timeoutEmbed = new EmbedBuilder()
          .setColor(client.embedColor)
          .setDescription(`${client.emoji.error} Search timed out`);

        msg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
      }
    });
  },
};

function formatDuration(ms) {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor(ms / (1000 * 60 * 60));

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
