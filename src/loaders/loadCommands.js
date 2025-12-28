/** @format */

const { readdirSync } = require("fs");
const path = require("path");

module.exports = (client) => {
  const commandsPath = path.join(__dirname, "../commands");
  const categories = readdirSync(commandsPath);
  let totalCommands = 0;

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category);
    const commandFiles = readdirSync(categoryPath).filter((file) => file.endsWith(".js"));

    for (const file of commandFiles) {
      try {
        const command = require(path.join(categoryPath, file));
        command.category = category;
        client.commands.set(command.name, command);

        if (command.aliases && Array.isArray(command.aliases)) {
          command.aliases.forEach((alias) => {
            client.aliases.set(alias, command.name);
          });
        }
        totalCommands++;
      } catch (error) {
        client.logger.log(`Error loading command ${file}: ${error.message}`, "error");
      }
    }
  }

  client.logger.log(`Loaded ${totalCommands} prefix commands`, "ready");
};
