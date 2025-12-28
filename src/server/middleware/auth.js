// Authentication middleware
export function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

// Check if user is admin of a guild
export function isGuildAdmin(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const guildId = req.params.guildId || req.body.guildId;
  const userGuilds = req.user.guilds || [];

  const guild = userGuilds.find(g => g.id === guildId);

  if (!guild) {
    return res.status(403).json({ error: 'You are not a member of this server' });
  }

  // Check for ADMINISTRATOR or MANAGE_GUILD permission
  const ADMINISTRATOR = 0x8;
  const MANAGE_GUILD = 0x20;

  if ((guild.permissions & ADMINISTRATOR) !== ADMINISTRATOR &&
      (guild.permissions & MANAGE_GUILD) !== MANAGE_GUILD &&
      !guild.owner) {
    return res.status(403).json({ error: 'You do not have permission to manage this server' });
  }

  next();
}

export default { isAuthenticated, isGuildAdmin };
