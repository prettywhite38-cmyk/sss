/** @format */

const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");

module.exports = {
  name: "help",
  aliases: ["h", "commands", "cmds"],
  description: "Show all commands or info about a specific command",
  usage: "[command]",
  cooldown: 3,

  run: async (client, message, args) => {
    const prefix = client.prefix;

    if (args[0]) {
      const command = client.commands.get(args[0].toLowerCase()) || client.commands.get(client.aliases.get(args[0].toLowerCase()));

      if (!command) {
        return message.reply({ content: `${client.emoji.error} Command not found!` });
      }

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setTitle(`${client.emoji.info} Command: ${command.name}`)
        .setDescription(command.description || "No description")
        .addFields(
          { name: "Usage", value: `\`${prefix}${command.name} ${command.usage || ""}\``, inline: true },
          { name: "Aliases", value: command.aliases?.join(", ") || "None", inline: true },
          { name: "Cooldown", value: `${command.cooldown || 3}s`, inline: true },
          { name: "Category", value: command.category || "None", inline: true }
        );

      return message.reply({ embeds: [embed] });
    }

    const categories = {};
    client.commands.forEach((cmd) => {
      const category = cmd.category || "Uncategorized";
      if (!categories[category]) categories[category] = [];
      categories[category].push(cmd.name);
    });

    const categoryEmojis = {
      Music: client.emoji.music,
      Filters: client.emoji.equalizer,
      Moderation: client.emoji.ban,
      Utility: client.emoji.settings,
      Fun: client.emoji.happy,
      Info: client.emoji.info,
      Admin: client.emoji.crown,
    };

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.bot} ${client.user.username} Help`)
      .setDescription(
        `Use \`${prefix}help <command>\` for more info\n` +
        `Use the menu below to browse commands\n\n` +
        `**Prefix:** \`${prefix}\`\n` +
        `**Total Commands:** ${client.commands.size}`
      )
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        Object.entries(categories).map(([cat, cmds]) => ({
          name: `${categoryEmojis[cat] || "📁"} ${cat} (${cmds.length})`,
          value: `\`${cmds.join("`, `")}\``,
          inline: false,
        }))
      )
      .setFooter({ text: `Requested by ${message.author.tag}` });

    const options = Object.keys(categories).map((cat) => ({
      label: cat,
      description: `View ${cat} commands`,
      value: cat,
      emoji: categoryEmojis[cat] || "📁",
    }));

    const menu = new StringSelectMenuBuilder()
      .setCustomId("help_menu")
      .setPlaceholder("Select a category")
      .addOptions(options);

    const row = new ActionRowBuilder().addComponents(menu);

    const msg = await message.reply({ embeds: [embed], components: [row] });

    const collector = msg.createMessageComponentCollector({ time: 60000 });

    collector.on("collect", async (i) => {
      if (i.user.id !== message.author.id) {
        return i.reply({ content: "This menu is not for you!", ephemeral: true });
      }

      const category = i.values[0];
      const cmds = categories[category];

      const categoryEmbed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setTitle(`${categoryEmojis[category] || "📁"} ${category} Commands`)
        .setDescription(cmds.map((c) => `\`${prefix}${c}\``).join(", "))
        .setFooter({ text: `Use ${prefix}help <command> for details` });

      await i.update({ embeds: [categoryEmbed] });
    });

    collector.on("end", () => {
      row.components.forEach((c) => c.setDisabled(true));
      msg.edit({ components: [row] }).catch(() => {});
    });
  },
};
