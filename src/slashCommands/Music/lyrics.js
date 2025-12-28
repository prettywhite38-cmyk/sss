/** @format */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const { getLyrics } = require("../../utils/lyrics");

module.exports = {
  name: "lyrics",
  description: "Get lyrics for the current song or a search query",
  cooldown: 5,
  options: [
    {
      name: "query",
      description: "Song name to search (optional - uses current song if not provided)",
      type: 3,
      required: false,
    },
  ],

  run: async (client, interaction) => {
    await interaction.deferReply();

    let query = interaction.options.getString("query");

    if (!query) {
      const player = client.manager.players.get(interaction.guildId);
      if (!player || !player.current) {
        return interaction.editReply({ content: `${client.emoji.error} Nothing is playing and no search query provided!` });
      }
      query = `${player.current.author} ${player.current.title}`;
    }

    const result = await getLyrics(query.split(" ").slice(1).join(" ") || query, query.split(" ")[0] || "");

    if (!result) {
      return interaction.editReply({ content: `${client.emoji.error} No lyrics found for **${query}**` });
    }

    const lyrics = result.lyrics;
    const truncated = lyrics.length > 4096 ? lyrics.slice(0, 4093) + "..." : lyrics;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.lyrics} ${result.title}`)
      .setDescription(truncated)
      .setThumbnail(result.thumbnail || null)
      .setFooter({ text: `Artist: ${result.artist}` });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("View on Genius")
        .setStyle(ButtonStyle.Link)
        .setURL(result.url)
    );

    await interaction.editReply({ embeds: [embed], components: [row] });
  },
};
