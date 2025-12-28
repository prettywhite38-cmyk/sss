import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('roll')
    .setDescription('Roll dice')
    .addStringOption(option =>
      option.setName('dice')
        .setDescription('Dice notation (e.g., 2d6, 1d20+5)')
        .setRequired(false)),

  cooldown: 2,

  async execute(interaction) {
    const diceNotation = interaction.options.getString('dice') || '1d6';

    // Parse dice notation (e.g., 2d6+5)
    const match = diceNotation.toLowerCase().match(/^(\d*)d(\d+)([+-]\d+)?$/);

    if (!match) {
      return interaction.reply({
        content: '❌ Invalid dice notation. Use format like `2d6` or `1d20+5`.',
        ephemeral: true
      });
    }

    const count = parseInt(match[1]) || 1;
    const sides = parseInt(match[2]);
    const modifier = parseInt(match[3]) || 0;

    if (count < 1 || count > 100) {
      return interaction.reply({ content: '❌ You can roll between 1 and 100 dice.', ephemeral: true });
    }

    if (sides < 2 || sides > 1000) {
      return interaction.reply({ content: '❌ Dice must have between 2 and 1000 sides.', ephemeral: true });
    }

    const rolls = [];
    for (let i = 0; i < count; i++) {
      rolls.push(Math.floor(Math.random() * sides) + 1);
    }

    const sum = rolls.reduce((a, b) => a + b, 0);
    const total = sum + modifier;

    const embed = new EmbedBuilder()
      .setColor('#FF6600')
      .setTitle('🎲 Dice Roll')
      .addFields(
        { name: 'Notation', value: diceNotation.toUpperCase(), inline: true },
        { name: 'Rolls', value: rolls.join(', ') || 'None', inline: true },
        { name: 'Sum', value: `${sum}`, inline: true }
      );

    if (modifier !== 0) {
      embed.addFields(
        { name: 'Modifier', value: `${modifier > 0 ? '+' : ''}${modifier}`, inline: true },
        { name: 'Total', value: `**${total}**`, inline: true }
      );
    } else {
      embed.addFields({ name: 'Total', value: `**${total}**`, inline: true });
    }

    embed.setFooter({ text: `Rolled by ${interaction.user.tag}` }).setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
