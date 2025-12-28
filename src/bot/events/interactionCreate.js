import { Collection, EmbedBuilder } from 'discord.js';
import { CommandStatsModel } from '../../database/models.js';

export default {
  name: 'interactionCreate',
  async execute(interaction, client) {
    // Handle slash commands
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);

      if (!command) {
        return interaction.reply({
          content: '❌ This command no longer exists.',
          ephemeral: true,
        });
      }

      // Check cooldowns
      const { cooldowns } = client;
      if (!cooldowns.has(command.data.name)) {
        cooldowns.set(command.data.name, new Collection());
      }

      const now = Date.now();
      const timestamps = cooldowns.get(command.data.name);
      const cooldownAmount = (command.cooldown || 3) * 1000;

      if (timestamps.has(interaction.user.id)) {
        const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;

        if (now < expirationTime) {
          const timeLeft = (expirationTime - now) / 1000;
          return interaction.reply({
            content: `⏳ Please wait ${timeLeft.toFixed(1)} more seconds before using \`/${command.data.name}\` again.`,
            ephemeral: true,
          });
        }
      }

      timestamps.set(interaction.user.id, now);
      setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

      try {
        await command.execute(interaction, client);

        // Log command usage
        if (interaction.guild) {
          CommandStatsModel.log(interaction.guild.id, interaction.user.id, command.data.name);
        }
      } catch (error) {
        console.error(`Error executing ${interaction.commandName}:`, error);

        const errorEmbed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('❌ Error')
          .setDescription('There was an error executing this command.')
          .setTimestamp();

        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
        } else {
          await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
      }
    }

    // Handle autocomplete
    if (interaction.isAutocomplete()) {
      const command = client.commands.get(interaction.commandName);

      if (!command || !command.autocomplete) return;

      try {
        await command.autocomplete(interaction);
      } catch (error) {
        console.error('Autocomplete error:', error);
      }
    }

    // Handle buttons
    if (interaction.isButton()) {
      // Handle button interactions here
      console.log(`Button clicked: ${interaction.customId}`);
    }

    // Handle select menus
    if (interaction.isStringSelectMenu()) {
      // Handle select menu interactions here
      console.log(`Select menu used: ${interaction.customId}`);
    }

    // Handle modals
    if (interaction.isModalSubmit()) {
      // Handle modal submissions here
      console.log(`Modal submitted: ${interaction.customId}`);
    }
  },
};
