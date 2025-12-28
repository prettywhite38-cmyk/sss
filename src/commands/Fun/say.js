/** @format */

module.exports = {
  name: "say",
  aliases: ["echo"],
  description: "Make the bot say something",
  usage: "<message>",
  cooldown: 3,
  userPrams: ["ManageMessages"],

  run: async (client, message, args) => {
    if (!args.length) {
      return message.reply({ content: `${client.emoji.error} Please provide a message!` });
    }

    const text = args.join(" ");

    try {
      await message.delete();
      await message.channel.send({ content: text });
    } catch (error) {
      message.reply({ content: `${client.emoji.error} Failed to send message!` });
    }
  },
};
