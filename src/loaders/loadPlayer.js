/** @format */

const { Kazagumo, Plugins } = require("kazagumo");
const { Connectors } = require("shoukaku");
const Spotify = require("kazagumo-spotify");

module.exports = (client) => {
  const nodes = client.config.nodes;

  client.manager = new Kazagumo(
    {
      defaultSearchEngine: client.config.node_source || "youtube",
      plugins: [
        new Spotify({
          clientId: client.config.SpotifyID,
          clientSecret: client.config.SpotifySecret,
          playlistPageLimit: 1,
          albumPageLimit: 1,
          searchLimit: 10,
          searchMarket: "US",
        }),
        new Plugins.PlayerMoved(client),
      ],
      send: (guildId, payload) => {
        const guild = client.guilds.cache.get(guildId);
        if (guild) guild.shard.send(payload);
      },
    },
    new Connectors.DiscordJS(client),
    nodes,
    client.config.node_options
  );

  client.manager.shoukaku.on("ready", (name) => {
    client.logger.log(`Node ${name} is ready!`, "ready");
  });

  client.manager.shoukaku.on("error", (name, error) => {
    client.logger.log(`Node ${name} error: ${error}`, "error");
  });

  client.manager.shoukaku.on("close", (name, code, reason) => {
    client.logger.log(`Node ${name} closed: ${code} - ${reason}`, "warn");
  });

  client.manager.shoukaku.on("disconnect", (name, players, moved) => {
    if (moved) return;
    players.forEach((player) => player.connection.disconnect());
    client.logger.log(`Node ${name} disconnected`, "warn");
  });

  client.manager.on("playerStart", (player, track) => {
    const channel = client.channels.cache.get(player.textId);
    if (channel) {
      const { EmbedBuilder } = require("discord.js");
      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.play} Now playing: **[${track.title}](${track.uri})**`)
        .setThumbnail(track.thumbnail || null)
        .addFields(
          { name: "Duration", value: track.isStream ? "LIVE" : formatDuration(track.length), inline: true },
          { name: "Requested by", value: `${track.requester}`, inline: true }
        );
      channel.send({ embeds: [embed] }).catch(() => {});
    }
  });

  client.manager.on("playerEnd", (player) => {
    // Queue ended handling
  });

  client.manager.on("playerEmpty", (player) => {
    const channel = client.channels.cache.get(player.textId);
    if (channel) {
      channel.send({ content: `${client.emoji.warning} Queue ended, leaving voice channel...` }).catch(() => {});
    }
    player.destroy();
  });

  client.manager.on("playerDestroy", (player) => {
    // Player destroyed handling
  });

  client.logger.log("Player manager loaded", "ready");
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
