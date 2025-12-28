/** @format */

const { EmbedBuilder, ChannelType } = require("discord.js");

module.exports = {
  name: "serverinfo",
  description: "Show information about the server",
  cooldown: 5,

  run: async (client, interaction) => {
    const guild = interaction.guild;

    const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;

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
        { name: "Boost Level", value: `\`${guild.premiumTier || 0}\``, inline: true },
        { name: "Created", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true }
      )
      .setFooter({ text: `ID: ${guild.id}` });

    await interaction.reply({ embeds: [embed] });
  },
};
