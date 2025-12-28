import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } from 'discord.js';
import { GuildModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Setup bot settings for this server')
    .addSubcommand(sub =>
      sub.setName('welcome')
        .setDescription('Setup welcome messages')
        .addChannelOption(opt =>
          opt.setName('channel')
            .setDescription('Channel for welcome messages')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('message')
            .setDescription('Welcome message. Use {user}, {username}, {server}, {membercount}')
            .setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('logs')
        .setDescription('Setup mod logs channel')
        .addChannelOption(opt =>
          opt.setName('channel')
            .setDescription('Channel for mod logs')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('autorole')
        .setDescription('Setup auto-role for new members')
        .addRoleOption(opt =>
          opt.setName('role')
            .setDescription('Role to give new members')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('prefix')
        .setDescription('Set custom command prefix')
        .addStringOption(opt =>
          opt.setName('prefix')
            .setDescription('New prefix (1-5 characters)')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('levelup')
        .setDescription('Setup level up notifications')
        .addChannelOption(opt =>
          opt.setName('channel')
            .setDescription('Channel for level up messages (leave empty for same channel)')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(false))
        .addStringOption(opt =>
          opt.setName('message')
            .setDescription('Level up message. Use {user}, {level}')
            .setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('view')
        .setDescription('View current server settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  cooldown: 5,

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    // Ensure guild exists in database
    GuildModel.create({
      id: interaction.guild.id,
      name: interaction.guild.name,
      icon: interaction.guild.iconURL(),
      ownerId: interaction.guild.ownerId
    });

    switch (subcommand) {
      case 'welcome': {
        const channel = interaction.options.getChannel('channel');
        const message = interaction.options.getString('message') || 'Welcome {user} to **{server}**! You are member #{membercount}.';

        GuildModel.update(interaction.guild.id, {
          welcome_channel: channel.id,
          welcome_message: message
        });

        const embed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Welcome Setup Complete')
          .addFields(
            { name: 'Channel', value: channel.toString(), inline: true },
            { name: 'Message', value: message }
          )
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'logs': {
        const channel = interaction.options.getChannel('channel');

        GuildModel.update(interaction.guild.id, {
          log_channel: channel.id
        });

        const embed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Mod Logs Setup Complete')
          .setDescription(`Mod logs will be sent to ${channel}`)
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'autorole': {
        const role = interaction.options.getRole('role');

        if (role.position >= interaction.guild.members.me.roles.highest.position) {
          return interaction.reply({
            content: '❌ I cannot assign this role as it is higher than or equal to my highest role.',
            ephemeral: true
          });
        }

        GuildModel.update(interaction.guild.id, {
          auto_role: role.id
        });

        const embed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Auto-Role Setup Complete')
          .setDescription(`New members will automatically receive ${role}`)
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'prefix': {
        const prefix = interaction.options.getString('prefix');

        if (prefix.length > 5) {
          return interaction.reply({
            content: '❌ Prefix must be 5 characters or less.',
            ephemeral: true
          });
        }

        GuildModel.update(interaction.guild.id, { prefix });

        const embed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Prefix Updated')
          .setDescription(`Custom command prefix is now \`${prefix}\``)
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'levelup': {
        const channel = interaction.options.getChannel('channel');
        const message = interaction.options.getString('message');

        const updates = {};
        if (channel) updates.level_up_channel = channel.id;
        if (message) updates.level_up_message = message;

        if (Object.keys(updates).length > 0) {
          GuildModel.update(interaction.guild.id, updates);
        }

        const embed = new EmbedBuilder()
          .setColor('#00FF00')
          .setTitle('✅ Level Up Notifications Updated')
          .addFields(
            { name: 'Channel', value: channel ? channel.toString() : 'Same channel', inline: true },
            { name: 'Message', value: message || 'Default message', inline: true }
          )
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'view': {
        const settings = GuildModel.getSettings(interaction.guild.id);

        const embed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle(`⚙️ Server Settings - ${interaction.guild.name}`)
          .addFields(
            { name: 'Prefix', value: settings?.prefix || '!', inline: true },
            { name: 'Levels', value: settings?.levels_enabled ? 'Enabled' : 'Disabled', inline: true },
            { name: 'Welcome Channel', value: settings?.welcome_channel ? `<#${settings.welcome_channel}>` : 'Not set', inline: true },
            { name: 'Log Channel', value: settings?.log_channel ? `<#${settings.log_channel}>` : 'Not set', inline: true },
            { name: 'Auto Role', value: settings?.auto_role ? `<@&${settings.auto_role}>` : 'Not set', inline: true },
            { name: 'Level Up Channel', value: settings?.level_up_channel ? `<#${settings.level_up_channel}>` : 'Same channel', inline: true }
          )
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }
    }
  },
};
