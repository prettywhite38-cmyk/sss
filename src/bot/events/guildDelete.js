import { GuildModel } from '../../database/models.js';

export default {
  name: 'guildDelete',
  async execute(guild, client) {
    console.log(`❌ Left guild: ${guild.name} (${guild.id})`);

    // Optionally keep data for a while before deleting
    // For now, we'll keep the data in case they re-add the bot
    // GuildModel.delete(guild.id);
  },
};
