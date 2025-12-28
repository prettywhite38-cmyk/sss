import { Router } from 'express';
import { isAuthenticated } from '../middleware/auth.js';
import { UserModel, GuildMemberModel } from '../../database/models.js';

const router = Router();

// Get user profile
router.get('/:userId', isAuthenticated, (req, res) => {
  const { userId } = req.params;
  const user = UserModel.findById(userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
});

// Get user's rank in a guild
router.get('/:userId/rank/:guildId', isAuthenticated, (req, res) => {
  const { userId, guildId } = req.params;

  const member = GuildMemberModel.find(guildId, userId);
  if (!member) {
    return res.json({ level: 0, xp: 0, rank: null });
  }

  const rank = GuildMemberModel.getRank(guildId, userId);

  res.json({
    ...member,
    rank
  });
});

export default router;
