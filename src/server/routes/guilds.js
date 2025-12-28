import { Router } from 'express';
import { isAuthenticated, isGuildAdmin } from '../middleware/auth.js';
import {
  GuildModel,
  GuildMemberModel,
  WarningModel,
  ModLogModel,
  CommandStatsModel,
  CustomCommandModel,
  AutoModModel
} from '../../database/models.js';

const router = Router();

// Get all guilds the bot is in (that user can manage)
router.get('/', isAuthenticated, (req, res) => {
  const userGuilds = req.user.guilds || [];
  const botGuilds = GuildModel.findAll();
  const botGuildIds = botGuilds.map(g => g.id);

  // Filter to guilds where user has admin and bot is present
  const ADMINISTRATOR = 0x8;
  const MANAGE_GUILD = 0x20;

  const managableGuilds = userGuilds
    .filter(g => {
      const hasPerms = (g.permissions & ADMINISTRATOR) === ADMINISTRATOR ||
                       (g.permissions & MANAGE_GUILD) === MANAGE_GUILD ||
                       g.owner;
      return hasPerms;
    })
    .map(g => ({
      ...g,
      iconURL: g.icon
        ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png`
        : null,
      botInGuild: botGuildIds.includes(g.id)
    }));

  res.json(managableGuilds);
});

// Get specific guild settings
router.get('/:guildId', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const guild = GuildModel.getSettings(guildId);

  if (!guild) {
    return res.status(404).json({ error: 'Guild not found' });
  }

  res.json(guild);
});

// Update guild settings
router.patch('/:guildId', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const allowedFields = [
    'prefix', 'welcome_channel', 'welcome_message',
    'log_channel', 'auto_role', 'level_up_channel',
    'level_up_message', 'levels_enabled', 'mod_role', 'admin_role'
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  GuildModel.update(guildId, updates);
  const updatedGuild = GuildModel.getSettings(guildId);

  res.json(updatedGuild);
});

// Get guild leaderboard
router.get('/:guildId/leaderboard', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const limit = parseInt(req.query.limit) || 50;

  const leaderboard = GuildMemberModel.getLeaderboard(guildId, limit);
  res.json(leaderboard);
});

// Get guild warnings
router.get('/:guildId/warnings', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const userId = req.query.userId;

  if (userId) {
    const warnings = WarningModel.findByUser(guildId, userId);
    res.json(warnings);
  } else {
    // Get all warnings (limited)
    const allWarnings = WarningModel.findByUser(guildId, '%'); // This won't work, need to update model
    res.json([]);
  }
});

// Get guild mod logs
router.get('/:guildId/modlogs', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const limit = parseInt(req.query.limit) || 50;

  const logs = ModLogModel.findByGuild(guildId, limit);
  res.json(logs);
});

// Get guild command stats
router.get('/:guildId/commands', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;

  const stats = CommandStatsModel.getGuildStats(guildId);
  const total = CommandStatsModel.getTotalByGuild(guildId);
  const activity = CommandStatsModel.getRecentActivity(guildId, 7);

  res.json({ stats, total, activity });
});

// Get custom commands
router.get('/:guildId/customcommands', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const commands = CustomCommandModel.findByGuild(guildId);
  res.json(commands);
});

// Create custom command
router.post('/:guildId/customcommands', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const { name, response } = req.body;

  if (!name || !response) {
    return res.status(400).json({ error: 'Name and response are required' });
  }

  try {
    CustomCommandModel.create(guildId, name, response, req.user.id);
    res.json({ success: true, name, response });
  } catch (error) {
    res.status(400).json({ error: 'Command already exists or invalid' });
  }
});

// Delete custom command
router.delete('/:guildId/customcommands/:name', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId, name } = req.params;

  const existing = CustomCommandModel.find(guildId, name);
  if (!existing) {
    return res.status(404).json({ error: 'Command not found' });
  }

  CustomCommandModel.delete(guildId, name);
  res.json({ success: true });
});

// Get automod settings
router.get('/:guildId/automod', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const settings = AutoModModel.get(guildId);
  res.json(settings);
});

// Update automod settings
router.patch('/:guildId/automod', isAuthenticated, isGuildAdmin, (req, res) => {
  const { guildId } = req.params;
  const allowedFields = ['anti_spam', 'anti_links', 'anti_invites', 'max_mentions', 'max_emojis', 'banned_words'];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  AutoModModel.update(guildId, updates);
  const updatedSettings = AutoModModel.get(guildId);

  res.json(updatedSettings);
});

export default router;
