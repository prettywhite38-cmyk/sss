/** @format */

const { readdirSync } = require("fs");
const { REST, Routes } = require("discord.js");
const path = require("path");

module.exports = async (client) => {
  const slashCommandsPath = path.join(__dirname, "../slashCommands");
  const categories = readdirSync(slashCommandsPath);
  const slashCommandsArray = [];
  let totalSlash = 0;

  for (const category of categories) {
    const categoryPath = path.join(slashCommandsPath, category);
    const commandFiles = readdirSync(categoryPath).filter((file) => file.endsWith(".js"));

    for (const file of commandFiles) {
      try {
        const command = require(path.join(categoryPath, file));
        command.category = category;
        client.slashCommands.set(command.name, command);

        slashCommandsArray.push({
          name: command.name,
          description: command.description,
          options: command.options || [],
          dm_permission: command.dm_permission || false,
          default_member_permissions: command.default_member_permissions || null,
        });
        totalSlash++;
      } catch (error) {
        client.logger.log(`Error loading slash command ${file}: ${error.message}`, "error");
      }
    }
  }

  client.on("ready", async () => {
    const rest = new REST({ version: "10" }).setToken(client.token);

    try {
      await rest.put(Routes.applicationCommands(client.user.id), {
        body: slashCommandsArray,
      });
      client.logger.log(`Registered ${totalSlash} slash commands`, "ready");
    } catch (error) {
      client.logger.log(`Error registering slash commands: ${error.message}`, "error");
    }
  });
};
