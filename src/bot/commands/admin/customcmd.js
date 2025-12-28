import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { CustomCommandModel, GuildModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('customcmd')
    .setDescription('Manage custom commands')
    .addSubcommand(sub =>
      sub.setName('add')
        .setDescription('Add a custom command')
        .addStringOption(opt =>
          opt.setName('name')
            .setDescription('Command name (without prefix)')
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('response')
            .setDescription('Response message. Use {user}, {username}, {server}, {channel}, {membercount}')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('remove')
        .setDescription('Remove a custom command')
        .addStringOption(opt =>
          opt.setName('name')
            .setDescription('Command name to remove')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('edit')
        .setDescription('Edit a custom command')
        .addStringOption(opt =>
          opt.setName('name')
            .setDescription('Command name to edit')
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('response')
            .setDescription('New response message')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('List all custom commands'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  cooldown: 3,

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guildSettings = GuildModel.findById(interaction.guild.id);
    const prefix = guildSettings?.prefix || '!';

    switch (subcommand) {
      case 'add': {
        const name = interaction.options.getString('name').toLowerCase();
        const response = interaction.options.getString('response');

        // Check if command already exists
        const existing = CustomCommandModel.find(interaction.guild.id, name);
        if (existing) {
          return interaction.reply({
            content: `❌ Custom command \`${prefix}${name}\` already exists. Use \`/customcmd edit\` to modify it.`,
            ephemeral: true
          });
        }

        // Check if it conflicts with a slash command
        if (interaction.client.commands.has(name)) {
          return interaction.reply({
            content: `❌ \`${name}\` conflicts with a built-in command.`,
            ephemeral: true
          });
        }

        try {
          CustomCommandModel.create(interaction.guild.id, name, response, interaction.user.id);

          const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('✅ Custom Command Created')
            .addFields(
              { name: 'Command', value: `\`${prefix}${name}\``, inline: true },
              { name: 'Response', value: response.length > 100 ? response.substring(0, 100) + '...' : response }
            )
            .setTimestamp();

          await interaction.reply({ embeds: [embed] });
        } catch (error) {
          await interaction.reply({ content: '❌ Failed to create custom command.', ephemeral: true });
        }
        break;
      }

      case 'remove': {
        const name = interaction.options.getString('name').toLowerCase();

        const existing = CustomCommandModel.find(interaction.guild.id, name);
        if (!existing) {
          return interaction.reply({
            content: `❌ Custom command \`${prefix}${name}\` not found.`,
            ephemeral: true
          });
        }

        CustomCommandModel.delete(interaction.guild.id, name);

        const embed = new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('🗑️ Custom Command Deleted')
          .setDescription(`Deleted \`${prefix}${name}\``)
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'edit': {
        const name = interaction.options.getString('name').toLowerCase();
        const response = interaction.options.getString('response');

        const existing = CustomCommandModel.find(interaction.guild.id, name);
        if (!existing) {
          return interaction.reply({
            content: `❌ Custom command \`${prefix}${name}\` not found.`,
            ephemeral: true
          });
        }

        CustomCommandModel.update(interaction.guild.id, name, response);

        const embed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Custom Command Updated')
          .addFields(
            { name: 'Command', value: `\`${prefix}${name}\``, inline: true },
            { name: 'New Response', value: response.length > 100 ? response.substring(0, 100) + '...' : response }
          )
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'list': {
        const commands = CustomCommandModel.findByGuild(interaction.guild.id);

        if (commands.length === 0) {
          return interaction.reply({
            embeds: [new EmbedBuilder()
              .setColor('#5865F2')
              .setDescription('No custom commands configured. Use `/customcmd add` to create one.')
            ]
          });
        }

        const embed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle('📝 Custom Commands')
          .setDescription(commands.map(c => `\`${prefix}${c.name}\``).join(', '))
          .setFooter({ text: `${commands.length} commands • Prefix: ${prefix}` })
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }
    }
  },
};
