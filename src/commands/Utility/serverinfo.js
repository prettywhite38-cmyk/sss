/** @format */

const { EmbedBuilder, ChannelType } = require("discord.js");

module.exports = {
  name: "serverinfo",
  aliases: ["si", "guildinfo", "server"],
  description: "Show information about the server",
  usage: "",
  cooldown: 5,

  run: async (client, message, args) => {
    const guild = message.guild;

    const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;
    const categories = guild.channels.cache.filter((c) => c.type === ChannelType.GuildCategory).size;

    const embed = new EmbedBuilder()
      .setColor(client.embedColor)
      .setTitle(`${client.emoji.server} ${guild.name}`)
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .addFields(
        { name: "Owner", value: `<@${guild.ownerId}>`, inline: true },
        { name: "Members", value: `\`${guild.memberCount}\``, inline: true },
        { name: "Roles", value: `\`${guild.roles.cache.size}\``, inline: true },
        { name: "Text Channels", value: `\`${textChannels}\``, inline: true },
        { name: "Voice Channels", value: `\`${voiceChannels}\``, inline: true },
        { name: "Categories", value: `\`${categories}\``, inline: true },
        { name: "Boost Level", value: `\`${guild.premiumTier || 0}\``, inline: true },
        { name: "Boosts", value: `\`${guild.premiumSubscriptionCount || 0}\``, inline: true },
        { name: "Verification", value: `\`${guild.verificationLevel}\``, inline: true },
        { name: "Created", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true }
      )
      .setFooter({ text: `ID: ${guild.id}` });

    if (guild.banner) {
      embed.setImage(guild.bannerURL({ size: 1024 }));
    }

    message.reply({ embeds: [embed] });
  },
};
