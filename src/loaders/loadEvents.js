/** @format */

const { readdirSync } = require("fs");
const path = require("path");

module.exports = (client) => {
  const eventsPath = path.join(__dirname, "../events");
  const eventFolders = readdirSync(eventsPath);
  let totalEvents = 0;

  for (const folder of eventFolders) {
    const folderPath = path.join(eventsPath, folder);
    const eventFiles = readdirSync(folderPath).filter((file) => file.endsWith(".js"));

    for (const file of eventFiles) {
      try {
        const event = require(path.join(folderPath, file));
        const eventName = file.replace(".js", "");

        if (event.once) {
          client.once(eventName, (...args) => event.run(client, ...args));
        } else {
          client.on(eventName, (...args) => event.run(client, ...args));
        }
        totalEvents++;
      } catch (error) {
        client.logger.log(`Error loading event ${file}: ${error.message}`, "error");
      }
    }
  }

  client.logger.log(`Loaded ${totalEvents} events`, "ready");
};
