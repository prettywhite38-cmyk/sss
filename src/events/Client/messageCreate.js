/** @format */

const { PermissionsBitField } = require("discord.js");

module.exports = {
  run: async (client, message) => {
    if (message.author.bot || !message.guild) return;

    const prefix = client.prefix;
    if (!message.content.toLowerCase().startsWith(prefix.toLowerCase())) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command =
      client.commands.get(commandName) ||
      client.commands.get(client.aliases.get(commandName));

    if (!command) return;

    // Check cooldowns
    if (!client.cooldowns.has(command.name)) {
      client.cooldowns.set(command.name, new Map());
    }

    const now = Date.now();
    const timestamps = client.cooldowns.get(command.name);
    const cooldownAmount = (command.cooldown || 3) * 1000;

    if (timestamps.has(message.author.id)) {
      const expirationTime = timestamps.get(message.author.id) + cooldownAmount;

      if (now < expirationTime) {
        const timeLeft = (expirationTime - now) / 1000;
        return message.reply({
          content: `Please wait ${timeLeft.toFixed(1)} seconds before using \`${command.name}\` again.`,
        });
      }
    }

    timestamps.set(message.author.id, now);
    setTimeout(() => timestamps.delete(message.author.id), cooldownAmount);

    // Check if user needs to be in voice channel
    if (command.inVoiceChannel && !message.member.voice.channel) {
      return message.reply({ content: `${client.emoji.error} You must be in a voice channel!` });
    }

    // Check if user needs to be in same voice channel as bot
    if (command.sameVoiceChannel) {
      const player = client.manager.players.get(message.guild.id);
      if (player && message.member.voice.channelId !== player.voiceId) {
        return message.reply({ content: `${client.emoji.error} You must be in the same voice channel as me!` });
      }
    }

    // Check if player is required
    if (command.player) {
      const player = client.manager.players.get(message.guild.id);
      if (!player) {
        return message.reply({ content: `${client.emoji.error} There is no active player!` });
      }
    }

    // Check bot permissions
    if (command.botPrams && command.botPrams.length > 0) {
      const botPerms = message.guild.members.me.permissions;
      const missingPerms = command.botPrams.filter((perm) => !botPerms.has(PermissionsBitField.Flags[perm]));

      if (missingPerms.length > 0) {
        return message.reply({
          content: `${client.emoji.error} I need the following permissions: ${missingPerms.join(", ")}`,
        });
      }
    }

    // Check user permissions
    if (command.userPrams && command.userPrams.length > 0) {
      const userPerms = message.member.permissions;
      const missingPerms = command.userPrams.filter((perm) => !userPerms.has(PermissionsBitField.Flags[perm]));

      if (missingPerms.length > 0) {
        return message.reply({
          content: `${client.emoji.error} You need the following permissions: ${missingPerms.join(", ")}`,
        });
      }
    }

    // Owner only check
    if (command.ownerOnly && message.author.id !== client.owner) {
      return message.reply({ content: `${client.emoji.error} This command is owner only!` });
    }

    try {
      await command.run(client, message, args);
      client.logger.log(`${message.author.tag} used ${command.name} in ${message.guild.name}`, "cmd");
    } catch (error) {
      client.logger.log(`Error executing ${command.name}: ${error.message}`, "error");
      message.reply({ content: `${client.emoji.error} An error occurred while executing this command!` });
    }
  },
};
