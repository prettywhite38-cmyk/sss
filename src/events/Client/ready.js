/** @format */

module.exports = {
  once: true,
  run: async (client) => {
    client.logger.log(`Logged in as ${client.user.tag}`, "ready");
    client.logger.log(`Serving ${client.guilds.cache.size} guilds`, "ready");

    client.user.setPresence({
      activities: [
        {
          name: `${client.prefix}help | ${client.guilds.cache.size} servers`,
          type: 2, // Listening
        },
      ],
      status: "online",
    });
  },
};
