import db from './index.js';

// ============ GUILD OPERATIONS ============
export const GuildModel = {
  findById(id) {
    return db.prepare('SELECT * FROM guilds WHERE id = ?').get(id);
  },

  findAll() {
    return db.prepare('SELECT * FROM guilds').all();
  },

  create(guild) {
    const stmt = db.prepare(`
      INSERT INTO guilds (id, name, icon, owner_id)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        icon = excluded.icon,
        updated_at = CURRENT_TIMESTAMP
    `);
    return stmt.run(guild.id, guild.name, guild.icon, guild.ownerId);
  },

  update(id, data) {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];
    const stmt = db.prepare(`UPDATE guilds SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`);
    return stmt.run(...values);
  },

  delete(id) {
    return db.prepare('DELETE FROM guilds WHERE id = ?').run(id);
  },

  getSettings(id) {
    return db.prepare(`
      SELECT g.*, a.anti_spam, a.anti_links, a.anti_invites, a.max_mentions, a.max_emojis, a.banned_words
      FROM guilds g
      LEFT JOIN automod_settings a ON g.id = a.guild_id
      WHERE g.id = ?
    `).get(id);
  }
};

// ============ USER OPERATIONS ============
export const UserModel = {
  findById(id) {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },

  create(user) {
    const stmt = db.prepare(`
      INSERT INTO users (id, username, discriminator, avatar)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        username = excluded.username,
        discriminator = excluded.discriminator,
        avatar = excluded.avatar,
        updated_at = CURRENT_TIMESTAMP
    `);
    return stmt.run(user.id, user.username, user.discriminator, user.avatar);
  },

  update(id, data) {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];
    const stmt = db.prepare(`UPDATE users SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`);
    return stmt.run(...values);
  }
};

// ============ GUILD MEMBER (LEVELING) OPERATIONS ============
export const GuildMemberModel = {
  find(guildId, userId) {
    return db.prepare('SELECT * FROM guild_members WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
  },

  findOrCreate(guildId, userId) {
    let member = this.find(guildId, userId);
    if (!member) {
      db.prepare('INSERT INTO guild_members (guild_id, user_id) VALUES (?, ?)').run(guildId, userId);
      member = this.find(guildId, userId);
    }
    return member;
  },

  addXp(guildId, userId, xp) {
    const member = this.findOrCreate(guildId, userId);
    const newXp = member.xp + xp;
    const newLevel = Math.floor(0.1 * Math.sqrt(newXp));
    const leveledUp = newLevel > member.level;

    db.prepare(`
      UPDATE guild_members
      SET xp = ?, level = ?, messages = messages + 1, last_xp_gain = CURRENT_TIMESTAMP
      WHERE guild_id = ? AND user_id = ?
    `).run(newXp, newLevel, guildId, userId);

    return { newXp, newLevel, leveledUp };
  },

  getLeaderboard(guildId, limit = 10) {
    return db.prepare(`
      SELECT * FROM guild_members
      WHERE guild_id = ?
      ORDER BY xp DESC
      LIMIT ?
    `).all(guildId, limit);
  },

  getRank(guildId, userId) {
    const result = db.prepare(`
      SELECT COUNT(*) + 1 as rank
      FROM guild_members
      WHERE guild_id = ? AND xp > (SELECT xp FROM guild_members WHERE guild_id = ? AND user_id = ?)
    `).get(guildId, guildId, userId);
    return result?.rank || 1;
  },

  resetLevels(guildId) {
    return db.prepare('UPDATE guild_members SET xp = 0, level = 0 WHERE guild_id = ?').run(guildId);
  }
};

// ============ WARNING OPERATIONS ============
export const WarningModel = {
  create(guildId, userId, moderatorId, reason) {
    const stmt = db.prepare(`
      INSERT INTO warnings (guild_id, user_id, moderator_id, reason)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(guildId, userId, moderatorId, reason);
  },

  findByUser(guildId, userId) {
    return db.prepare('SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC').all(guildId, userId);
  },

  findById(id) {
    return db.prepare('SELECT * FROM warnings WHERE id = ?').get(id);
  },

  delete(id) {
    return db.prepare('DELETE FROM warnings WHERE id = ?').run(id);
  },

  clearUser(guildId, userId) {
    return db.prepare('DELETE FROM warnings WHERE guild_id = ? AND user_id = ?').run(guildId, userId);
  },

  count(guildId, userId) {
    const result = db.prepare('SELECT COUNT(*) as count FROM warnings WHERE guild_id = ? AND user_id = ?').get(guildId, userId);
    return result?.count || 0;
  }
};

// ============ MOD LOG OPERATIONS ============
export const ModLogModel = {
  create(guildId, action, moderatorId, targetId, reason, details = null) {
    const stmt = db.prepare(`
      INSERT INTO mod_logs (guild_id, action, moderator_id, target_id, reason, details)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(guildId, action, moderatorId, targetId, reason, details);
  },

  findByGuild(guildId, limit = 50) {
    return db.prepare(`
      SELECT * FROM mod_logs
      WHERE guild_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `).all(guildId, limit);
  },

  findByUser(guildId, userId) {
    return db.prepare(`
      SELECT * FROM mod_logs
      WHERE guild_id = ? AND target_id = ?
      ORDER BY created_at DESC
    `).all(guildId, userId);
  },

  getStats(guildId) {
    return db.prepare(`
      SELECT action, COUNT(*) as count
      FROM mod_logs
      WHERE guild_id = ?
      GROUP BY action
    `).all(guildId);
  }
};

// ============ COMMAND STATS OPERATIONS ============
export const CommandStatsModel = {
  log(guildId, userId, command) {
    const stmt = db.prepare('INSERT INTO command_stats (guild_id, user_id, command) VALUES (?, ?, ?)');
    return stmt.run(guildId, userId, command);
  },

  getGuildStats(guildId) {
    return db.prepare(`
      SELECT command, COUNT(*) as count
      FROM command_stats
      WHERE guild_id = ?
      GROUP BY command
      ORDER BY count DESC
    `).all(guildId);
  },

  getTotalByGuild(guildId) {
    const result = db.prepare('SELECT COUNT(*) as count FROM command_stats WHERE guild_id = ?').get(guildId);
    return result?.count || 0;
  },

  getRecentActivity(guildId, days = 7) {
    return db.prepare(`
      SELECT DATE(used_at) as date, COUNT(*) as count
      FROM command_stats
      WHERE guild_id = ? AND used_at >= datetime('now', '-${days} days')
      GROUP BY DATE(used_at)
      ORDER BY date ASC
    `).all(guildId);
  }
};

// ============ CUSTOM COMMANDS OPERATIONS ============
export const CustomCommandModel = {
  create(guildId, name, response, createdBy) {
    const stmt = db.prepare(`
      INSERT INTO custom_commands (guild_id, name, response, created_by)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(guildId, name.toLowerCase(), response, createdBy);
  },

  find(guildId, name) {
    return db.prepare('SELECT * FROM custom_commands WHERE guild_id = ? AND name = ?').get(guildId, name.toLowerCase());
  },

  findByGuild(guildId) {
    return db.prepare('SELECT * FROM custom_commands WHERE guild_id = ?').all(guildId);
  },

  update(guildId, name, response) {
    return db.prepare('UPDATE custom_commands SET response = ? WHERE guild_id = ? AND name = ?').run(response, guildId, name.toLowerCase());
  },

  delete(guildId, name) {
    return db.prepare('DELETE FROM custom_commands WHERE guild_id = ? AND name = ?').run(guildId, name.toLowerCase());
  }
};

// ============ AUTOMOD SETTINGS OPERATIONS ============
export const AutoModModel = {
  get(guildId) {
    let settings = db.prepare('SELECT * FROM automod_settings WHERE guild_id = ?').get(guildId);
    if (!settings) {
      db.prepare('INSERT INTO automod_settings (guild_id) VALUES (?)').run(guildId);
      settings = db.prepare('SELECT * FROM automod_settings WHERE guild_id = ?').get(guildId);
    }
    return settings;
  },

  update(guildId, data) {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), guildId];
    return db.prepare(`UPDATE automod_settings SET ${fields} WHERE guild_id = ?`).run(...values);
  }
};

export default {
  GuildModel,
  UserModel,
  GuildMemberModel,
  WarningModel,
  ModLogModel,
  CommandStatsModel,
  CustomCommandModel,
  AutoModModel
};
