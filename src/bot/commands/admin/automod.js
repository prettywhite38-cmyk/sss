import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { AutoModModel, GuildModel } from '../../../database/models.js';

export default {
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure auto-moderation settings')
    .addSubcommand(sub =>
      sub.setName('antispam')
        .setDescription('Toggle anti-spam protection')
        .addBooleanOption(opt =>
          opt.setName('enabled')
            .setDescription('Enable or disable anti-spam')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('antilinks')
        .setDescription('Toggle anti-links protection')
        .addBooleanOption(opt =>
          opt.setName('enabled')
            .setDescription('Enable or disable anti-links')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('antiinvites')
        .setDescription('Toggle anti-Discord-invites protection')
        .addBooleanOption(opt =>
          opt.setName('enabled')
            .setDescription('Enable or disable anti-invites')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('bannedwords')
        .setDescription('Manage banned words list')
        .addStringOption(opt =>
          opt.setName('action')
            .setDescription('Add or remove words')
            .addChoices(
              { name: 'Add', value: 'add' },
              { name: 'Remove', value: 'remove' },
              { name: 'List', value: 'list' },
              { name: 'Clear', value: 'clear' }
            )
            .setRequired(true))
        .addStringOption(opt =>
          opt.setName('word')
            .setDescription('The word to add/remove')
            .setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('view')
        .setDescription('View current auto-mod settings'))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  cooldown: 5,

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    // Ensure guild exists
    GuildModel.create({
      id: interaction.guild.id,
      name: interaction.guild.name,
      icon: interaction.guild.iconURL(),
      ownerId: interaction.guild.ownerId
    });

    const settings = AutoModModel.get(interaction.guild.id);

    switch (subcommand) {
      case 'antispam': {
        const enabled = interaction.options.getBoolean('enabled');
        AutoModModel.update(interaction.guild.id, { anti_spam: enabled ? 1 : 0 });

        const embed = new EmbedBuilder()
          .setColor(enabled ? '#00FF00' : '#FF0000')
          .setTitle(`${enabled ? '✅' : '❌'} Anti-Spam ${enabled ? 'Enabled' : 'Disabled'}`)
          .setDescription(enabled
            ? 'Messages from users sending too fast will be deleted.'
            : 'Anti-spam protection has been disabled.')
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'antilinks': {
        const enabled = interaction.options.getBoolean('enabled');
        AutoModModel.update(interaction.guild.id, { anti_links: enabled ? 1 : 0 });

        const embed = new EmbedBuilder()
          .setColor(enabled ? '#00FF00' : '#FF0000')
          .setTitle(`${enabled ? '✅' : '❌'} Anti-Links ${enabled ? 'Enabled' : 'Disabled'}`)
          .setDescription(enabled
            ? 'All links will be automatically deleted.'
            : 'Anti-links protection has been disabled.')
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'antiinvites': {
        const enabled = interaction.options.getBoolean('enabled');
        AutoModModel.update(interaction.guild.id, { anti_invites: enabled ? 1 : 0 });

        const embed = new EmbedBuilder()
          .setColor(enabled ? '#00FF00' : '#FF0000')
          .setTitle(`${enabled ? '✅' : '❌'} Anti-Invites ${enabled ? 'Enabled' : 'Disabled'}`)
          .setDescription(enabled
            ? 'Discord invite links will be automatically deleted.'
            : 'Anti-invites protection has been disabled.')
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'bannedwords': {
        const action = interaction.options.getString('action');
        const word = interaction.options.getString('word');
        let bannedWords = [];

        try {
          bannedWords = JSON.parse(settings.banned_words || '[]');
        } catch {
          bannedWords = [];
        }

        switch (action) {
          case 'add': {
            if (!word) {
              return interaction.reply({ content: '❌ Please provide a word to add.', ephemeral: true });
            }
            if (bannedWords.includes(word.toLowerCase())) {
              return interaction.reply({ content: '❌ This word is already banned.', ephemeral: true });
            }
            bannedWords.push(word.toLowerCase());
            AutoModModel.update(interaction.guild.id, { banned_words: JSON.stringify(bannedWords) });

            await interaction.reply({
              embeds: [new EmbedBuilder()
                .setColor('#00FF00')
                .setDescription(`✅ Added \`${word}\` to banned words list.`)
              ],
              ephemeral: true
            });
            break;
          }

          case 'remove': {
            if (!word) {
              return interaction.reply({ content: '❌ Please provide a word to remove.', ephemeral: true });
            }
            const index = bannedWords.indexOf(word.toLowerCase());
            if (index === -1) {
              return interaction.reply({ content: '❌ This word is not in the banned list.', ephemeral: true });
            }
            bannedWords.splice(index, 1);
            AutoModModel.update(interaction.guild.id, { banned_words: JSON.stringify(bannedWords) });

            await interaction.reply({
              embeds: [new EmbedBuilder()
                .setColor('#00FF00')
                .setDescription(`✅ Removed \`${word}\` from banned words list.`)
              ],
              ephemeral: true
            });
            break;
          }

          case 'list': {
            const embed = new EmbedBuilder()
              .setColor('#5865F2')
              .setTitle('🚫 Banned Words')
              .setDescription(bannedWords.length > 0
                ? bannedWords.map(w => `\`${w}\``).join(', ')
                : 'No banned words configured.')
              .setTimestamp();

            await interaction.reply({ embeds: [embed], ephemeral: true });
            break;
          }

          case 'clear': {
            AutoModModel.update(interaction.guild.id, { banned_words: '[]' });

            await interaction.reply({
              embeds: [new EmbedBuilder()
                .setColor('#00FF00')
                .setDescription('✅ Cleared all banned words.')
              ]
            });
            break;
          }
        }
        break;
      }

      case 'view': {
        let bannedWords = [];
        try {
          bannedWords = JSON.parse(settings.banned_words || '[]');
        } catch {
          bannedWords = [];
        }

        const embed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle('🛡️ Auto-Mod Settings')
          .addFields(
            { name: 'Anti-Spam', value: settings.anti_spam ? '✅ Enabled' : '❌ Disabled', inline: true },
            { name: 'Anti-Links', value: settings.anti_links ? '✅ Enabled' : '❌ Disabled', inline: true },
            { name: 'Anti-Invites', value: settings.anti_invites ? '✅ Enabled' : '❌ Disabled', inline: true },
            { name: 'Banned Words', value: `${bannedWords.length} words`, inline: true }
          )
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }
    }
  },
};
