/** @format */

const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");

module.exports = {
  name: "help",
  description: "Show all commands or info about a specific command",
  cooldown: 3,
  options: [
    {
      name: "command",
      description: "Get info about a specific command",
      type: 3,
      required: false,
    },
  ],

  run: async (client, interaction) => {
    const commandName = interaction.options.getString("command");
    const prefix = client.prefix;

    if (commandName) {
      const command = client.commands.get(commandName.toLowerCase()) || client.slashCommands.get(commandName.toLowerCase());

      if (!command) {
        return interaction.reply({ content: `${client.emoji.error} Command not found!`, ephemeral: true });
      }

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setTitle(`${client.emoji.info} Command: ${command.name}`)
        .setDescription(command.description || "No description")
        .addFields(
          { name: "Category", value: command.category || "None", inline: true },
          { name: "Cooldown", value: `${command.cooldown || 3}s`, inline: true }
        );

      return interaction.reply({ embeds: [embed] });
    }

    const categories = {};
    client.slashCommands.forEach((cmd) => {
      const category = cmd.category || "Uncategorized";
      if (!categories[category]) categories[category] = [];
      categories[category].push(cmd.name);
    });

    const categoryEmojis = {
      Music: "🎵",
      Filters: "🎛️",
      Moderation: "🔨",
      Utility: "⚙️",
      Fun: "🎮",
      Info: "ℹ️",
      Admin: "👑",
    };

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.bot} ${client.user.username} Help`)
      .setDescription(
        `Use \`/help command:<name>\` for more info\n\n` +
        `**Prefix:** \`${prefix}\`\n` +
        `**Slash Commands:** ${client.slashCommands.size}\n` +
        `**Prefix Commands:** ${client.commands.size}`
      )
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        Object.entries(categories).map(([cat, cmds]) => ({
          name: `${categoryEmojis[cat] || "📁"} ${cat} (${cmds.length})`,
          value: cmds.map((c) => `\`/${c}\``).join(", "),
          inline: false,
        }))
      );

    await interaction.reply({ embeds: [embed] });
  },
};
