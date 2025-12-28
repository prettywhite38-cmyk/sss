import { Router } from 'express';
import { isAuthenticated } from '../middleware/auth.js';
import db from '../../database/index.js';

const router = Router();

// Get general bot stats
router.get('/', isAuthenticated, (req, res) => {
  try {
    const guildCount = db.prepare('SELECT COUNT(*) as count FROM guilds').get();
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
    const commandCount = db.prepare('SELECT COUNT(*) as count FROM command_stats').get();
    const warningCount = db.prepare('SELECT COUNT(*) as count FROM warnings').get();

    // Get command usage by command
    const topCommands = db.prepare(`
      SELECT command, COUNT(*) as count
      FROM command_stats
      GROUP BY command
      ORDER BY count DESC
      LIMIT 10
    `).all();

    // Get activity over last 7 days
    const weeklyActivity = db.prepare(`
      SELECT DATE(used_at) as date, COUNT(*) as count
      FROM command_stats
      WHERE used_at >= datetime('now', '-7 days')
      GROUP BY DATE(used_at)
      ORDER BY date ASC
    `).all();

    // Get mod action stats
    const modStats = db.prepare(`
      SELECT action, COUNT(*) as count
      FROM mod_logs
      GROUP BY action
      ORDER BY count DESC
    `).all();

    res.json({
      guilds: guildCount.count,
      users: userCount.count,
      commands: commandCount.count,
      warnings: warningCount.count,
      topCommands,
      weeklyActivity,
      modStats
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get stats for a specific guild
router.get('/guild/:guildId', isAuthenticated, (req, res) => {
  const { guildId } = req.params;

  try {
    const memberCount = db.prepare('SELECT COUNT(*) as count FROM guild_members WHERE guild_id = ?').get(guildId);
    const commandCount = db.prepare('SELECT COUNT(*) as count FROM command_stats WHERE guild_id = ?').get(guildId);
    const warningCount = db.prepare('SELECT COUNT(*) as count FROM warnings WHERE guild_id = ?').get(guildId);

    const topCommands = db.prepare(`
      SELECT command, COUNT(*) as count
      FROM command_stats
      WHERE guild_id = ?
      GROUP BY command
      ORDER BY count DESC
      LIMIT 10
    `).all(guildId);

    const weeklyActivity = db.prepare(`
      SELECT DATE(used_at) as date, COUNT(*) as count
      FROM command_stats
      WHERE guild_id = ? AND used_at >= datetime('now', '-7 days')
      GROUP BY DATE(used_at)
      ORDER BY date ASC
    `).all(guildId);

    const topMembers = db.prepare(`
      SELECT user_id, xp, level, messages
      FROM guild_members
      WHERE guild_id = ?
      ORDER BY xp DESC
      LIMIT 10
    `).all(guildId);

    res.json({
      members: memberCount.count,
      commands: commandCount.count,
      warnings: warningCount.count,
      topCommands,
      weeklyActivity,
      topMembers
    });
  } catch (error) {
    console.error('Guild stats error:', error);
    res.status(500).json({ error: 'Failed to fetch guild stats' });
  }
});

export default router;
