/** @format */

const { PermissionsBitField } = require("discord.js");

module.exports = {
  run: async (client, interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.slashCommands.get(interaction.commandName);
    if (!command) return;

    // Check cooldowns
    if (!client.cooldowns.has(command.name)) {
      client.cooldowns.set(command.name, new Map());
    }

    const now = Date.now();
    const timestamps = client.cooldowns.get(command.name);
    const cooldownAmount = (command.cooldown || 3) * 1000;

    if (timestamps.has(interaction.user.id)) {
      const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;

      if (now < expirationTime) {
        const timeLeft = (expirationTime - now) / 1000;
        return interaction.reply({
          content: `Please wait ${timeLeft.toFixed(1)} seconds before using \`${command.name}\` again.`,
          ephemeral: true,
        });
      }
    }

    timestamps.set(interaction.user.id, now);
    setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

    // Check if user needs to be in voice channel
    if (command.inVoiceChannel && !interaction.member.voice.channel) {
      return interaction.reply({
        content: `${client.emoji.error} You must be in a voice channel!`,
        ephemeral: true,
      });
    }

    // Check if user needs to be in same voice channel as bot
    if (command.sameVoiceChannel) {
      const player = client.manager.players.get(interaction.guild.id);
      if (player && interaction.member.voice.channelId !== player.voiceId) {
        return interaction.reply({
          content: `${client.emoji.error} You must be in the same voice channel as me!`,
          ephemeral: true,
        });
      }
    }

    // Check if player is required
    if (command.player) {
      const player = client.manager.players.get(interaction.guild.id);
      if (!player) {
        return interaction.reply({
          content: `${client.emoji.error} There is no active player!`,
          ephemeral: true,
        });
      }
    }

    // Check bot permissions
    if (command.botPrams && command.botPrams.length > 0) {
      const botPerms = interaction.guild.members.me.permissions;
      const missingPerms = command.botPrams.filter((perm) => !botPerms.has(PermissionsBitField.Flags[perm]));

      if (missingPerms.length > 0) {
        return interaction.reply({
          content: `${client.emoji.error} I need the following permissions: ${missingPerms.join(", ")}`,
          ephemeral: true,
        });
      }
    }

    // Owner only check
    if (command.ownerOnly && interaction.user.id !== client.owner) {
      return interaction.reply({
        content: `${client.emoji.error} This command is owner only!`,
        ephemeral: true,
      });
    }

    try {
      await command.run(client, interaction);
      client.logger.log(`${interaction.user.tag} used /${command.name} in ${interaction.guild.name}`, "cmd");
    } catch (error) {
      client.logger.log(`Error executing ${command.name}: ${error.message}`, "error");
      const reply = interaction.deferred || interaction.replied
        ? interaction.editReply
        : interaction.reply;

      await reply.call(interaction, {
        content: `${client.emoji.error} An error occurred while executing this command!`,
        ephemeral: true,
      });
    }
  },
};
