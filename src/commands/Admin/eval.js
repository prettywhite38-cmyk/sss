/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "eval",
  aliases: ["e", "execute"],
  description: "Execute JavaScript code (Owner only)",
  usage: "<code>",
  cooldown: 0,
  ownerOnly: true,

  run: async (client, message, args) => {
    if (!args.length) {
      return message.reply({ content: `${client.emoji.error} Please provide code to evaluate!` });
    }

    const code = args.join(" ");

    try {
      let evaled = await eval(code);

      if (typeof evaled !== "string") {
        evaled = require("util").inspect(evaled, { depth: 0 });
      }

      // Clean sensitive data
      evaled = evaled.replace(new RegExp(client.token, "gi"), "[TOKEN]");

      if (evaled.length > 1024) {
        evaled = evaled.slice(0, 1021) + "...";
      }

      const embed = new EmbedBuilder()
        .setColor("#00FF00")
        .setTitle("Eval Success")
        .addFields(
          { name: "Input", value: `\`\`\`js\n${code.slice(0, 1000)}\n\`\`\``, inline: false },
          { name: "Output", value: `\`\`\`js\n${evaled}\n\`\`\``, inline: false }
        );

      message.reply({ embeds: [embed] });
    } catch (error) {
      const embed = new EmbedBuilder()
        .setColor("#FF0000")
        .setTitle("Eval Error")
        .addFields(
          { name: "Input", value: `\`\`\`js\n${code.slice(0, 1000)}\n\`\`\``, inline: false },
          { name: "Error", value: `\`\`\`js\n${error.message}\n\`\`\``, inline: false }
        );

      message.reply({ embeds: [embed] });
    }
  },
};
