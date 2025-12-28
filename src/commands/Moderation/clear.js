/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "purge",
  aliases: ["prune", "bulkdelete"],
  description: "Delete multiple messages at once",
  usage: "<amount> [user]",
  cooldown: 5,
  userPrams: ["ManageMessages"],
  botPrams: ["ManageMessages"],

  run: async (client, message, args) => {
    const amount = parseInt(args[0]);

    if (!amount || amount < 1 || amount > 100) {
      return message.reply({ content: `${client.emoji.error} Please provide a number between 1 and 100!` });
    }

    const target = message.mentions.users.first();

    try {
      await message.delete();

      let messages = await message.channel.messages.fetch({ limit: amount });

      if (target) {
        messages = messages.filter((m) => m.author.id === target.id);
      }

      const deleted = await message.channel.bulkDelete(messages, true);

      const embed = new EmbedBuilder()
        .setColor(client.embedColor)
        .setDescription(`${client.emoji.success} Deleted **${deleted.size}** messages${target ? ` from ${target}` : ""}`);

      const msg = await message.channel.send({ embeds: [embed] });
      setTimeout(() => msg.delete().catch(() => {}), 5000);
    } catch (error) {
      message.channel.send({ content: `${client.emoji.error} Failed to delete messages: ${error.message}` });
    }
  },
};
