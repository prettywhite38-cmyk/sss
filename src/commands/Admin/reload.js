/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "reload",
  aliases: ["rl"],
  description: "Reload a command (Owner only)",
  usage: "<command>",
  cooldown: 0,
  ownerOnly: true,

  run: async (client, message, args) => {
    if (!args[0]) {
      return message.reply({ content: `${client.emoji.error} Please provide a command to reload!` });
    }

    const commandName = args[0].toLowerCase();
    const command = client.commands.get(commandName) || client.commands.get(client.aliases.get(commandName));

    if (!command) {
      return message.reply({ content: `${client.emoji.error} Command not found!` });
    }

    try {
      const commandPath = require.resolve(`../${command.category}/${command.name}.js`);
      delete require.cache[commandPath];

      const newCommand = require(commandPath);
      newCommand.category = command.category;

      client.commands.delete(command.name);
      if (command.aliases) {
        command.aliases.forEach((alias) => client.aliases.delete(alias));
      }

      client.commands.set(newCommand.name, newCommand);
      if (newCommand.aliases) {
        newCommand.aliases.forEach((alias) => client.aliases.set(alias, newCommand.name));
      }

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.success} Reloaded command \`${newCommand.name}\``);

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to reload: ${error.message}` });
    }
  },
};
