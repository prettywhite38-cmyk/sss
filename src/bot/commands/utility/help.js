import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available commands')
    .addStringOption(option =>
      option.setName('command')
        .setDescription('Get detailed info about a specific command')
        .setRequired(false)),

  cooldown: 3,

  async execute(interaction, client) {
    const commandName = interaction.options.getString('command');

    if (commandName) {
      // Show specific command info
      const command = client.commands.get(commandName.toLowerCase());
      if (!command) {
        return interaction.reply({
          content: `❌ Command \`${commandName}\` not found.`,
          ephemeral: true
        });
      }

      const embed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle(`📖 Command: /${command.data.name}`)
        .setDescription(command.data.description)
        .addFields(
          { name: 'Cooldown', value: `${command.cooldown || 3} seconds`, inline: true }
        );

      if (command.data.options?.length > 0) {
        const options = command.data.options.map(opt =>
          `\`${opt.name}\` - ${opt.description}${opt.required ? ' (required)' : ''}`
        ).join('\n');
        embed.addFields({ name: 'Options', value: options });
      }

      return interaction.reply({ embeds: [embed] });
    }

    // Categorize commands
    const categories = {
      '🛡️ Moderation': [],
      '🎮 Fun': [],
      '⚙️ Utility': [],
      '📊 Leveling': [],
      '👑 Admin': [],
    };

    client.commands.forEach(cmd => {
      const name = cmd.data.name;
      const desc = cmd.data.description;

      // Categorize based on command folder (we'll infer from name patterns)
      if (['kick', 'ban', 'warn', 'timeout', 'clear', 'warnings', 'clearwarns', 'unban', 'modlogs'].includes(name)) {
        categories['🛡️ Moderation'].push({ name, desc });
      } else if (['level', 'rank', 'leaderboard', 'xp'].includes(name)) {
        categories['📊 Leveling'].push({ name, desc });
      } else if (['8ball', 'coinflip', 'roll', 'avatar', 'meme'].includes(name)) {
        categories['🎮 Fun'].push({ name, desc });
      } else if (['setup', 'settings', 'automod', 'welcome', 'autorole', 'customcmd'].includes(name)) {
        categories['👑 Admin'].push({ name, desc });
      } else {
        categories['⚙️ Utility'].push({ name, desc });
      }
    });

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('📚 Bot Commands')
      .setDescription('Here are all available commands. Use `/help <command>` for details.')
      .setThumbnail(client.user.displayAvatarURL())
      .setTimestamp()
      .setFooter({ text: `Total: ${client.commands.size} commands` });

    for (const [category, commands] of Object.entries(categories)) {
      if (commands.length > 0) {
        const value = commands.map(c => `\`/${c.name}\``).join(', ');
        embed.addFields({ name: category, value });
      }
    }

    await interaction.reply({ embeds: [embed] });
  },
};
