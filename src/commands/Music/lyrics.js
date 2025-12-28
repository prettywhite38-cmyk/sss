/** @format */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const { getLyrics } = require("../../utils/lyrics");

module.exports = {
  name: "lyrics",
  aliases: ["ly"],
  description: "Get lyrics for the current song or a search query",
  usage: "[song name]",
  cooldown: 5,

  run: async (client, message, args) => {
    let query;

    if (args.length > 0) {
      query = args.join(" ");
    } else {
      const player = client.manager.players.get(message.guild.id);
      if (!player || !player.current) {
        return message.reply({ content: `${client.emoji.error} Nothing is playing and no search query provided!` });
      }
      query = `${player.current.author} ${player.current.title}`;
    }

    const msg = await message.reply({ content: `${client.emoji.loading} Searching for lyrics...` });

    const result = await getLyrics(query.split(" ").slice(1).join(" ") || query, query.split(" ")[0] || "");

    if (!result) {
      return msg.edit({ content: `${client.emoji.error} No lyrics found for **${query}**` });
    }

    const lyrics = result.lyrics;
    const chunks = [];

    if (lyrics.length > 4096) {
      for (let i = 0; i < lyrics.length; i += 4096) {
        chunks.push(lyrics.slice(i, i + 4096));
      }
    } else {
      chunks.push(lyrics);
    }

    let currentPage = 0;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.lyrics} ${result.title}`)
      .setDescription(chunks[currentPage])
      .setThumbnail(result.thumbnail || null)
      .setFooter({ text: `Artist: ${result.artist} | Page ${currentPage + 1}/${chunks.length}` });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("lyrics_prev")
        .setLabel("Previous")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(currentPage === 0),
      new ButtonBuilder()
        .setCustomId("lyrics_next")
        .setLabel("Next")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(chunks.length <= 1 || currentPage === chunks.length - 1),
      new ButtonBuilder()
        .setLabel("View on Genius")
        .setStyle(ButtonStyle.Link)
        .setURL(result.url)
    );

    await msg.edit({ content: null, embeds: [embed], components: chunks.length > 1 ? [row] : [new ActionRowBuilder().addComponents(row.components[2])] });

    if (chunks.length <= 1) return;

    const collector = msg.createMessageComponentCollector({ time: 120000 });

    collector.on("collect", async (i) => {
      if (i.user.id !== message.author.id) {
        return i.reply({ content: "This is not your lyrics view!", ephemeral: true });
      }

      if (i.customId === "lyrics_prev") currentPage--;
      else if (i.customId === "lyrics_next") currentPage++;

      embed.setDescription(chunks[currentPage]);
      embed.setFooter({ text: `Artist: ${result.artist} | Page ${currentPage + 1}/${chunks.length}` });

      row.components[0].setDisabled(currentPage === 0);
      row.components[1].setDisabled(currentPage === chunks.length - 1);

      await i.update({ embeds: [embed], components: [row] });
    });

    collector.on("end", () => {
      row.components[0].setDisabled(true);
      row.components[1].setDisabled(true);
      msg.edit({ components: [row] }).catch(() => {});
    });
  },
};
