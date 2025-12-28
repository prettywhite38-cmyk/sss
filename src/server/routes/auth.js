import { Router } from 'express';
import passport from 'passport';

const router = Router();

// Login with Discord
router.get('/login', passport.authenticate('discord'));

// OAuth2 callback
router.get('/callback',
  passport.authenticate('discord', {
    failureRedirect: '/login-failed'
  }),
  (req, res) => {
    // Redirect to dashboard after successful login
    res.redirect(process.env.DASHBOARD_URL || 'http://localhost:5173');
  }
);

// Get current user
router.get('/me', (req, res) => {
  if (req.isAuthenticated()) {
    const { id, username, discriminator, avatar, guilds } = req.user;
    res.json({
      id,
      username,
      discriminator,
      avatar,
      avatarURL: avatar
        ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png`
        : `https://cdn.discordapp.com/embed/avatars/${parseInt(discriminator) % 5}.png`,
      guilds: guilds?.filter(g => {
        // Only return guilds where user has manage permissions
        const ADMINISTRATOR = 0x8;
        const MANAGE_GUILD = 0x20;
        return (g.permissions & ADMINISTRATOR) === ADMINISTRATOR ||
               (g.permissions & MANAGE_GUILD) === MANAGE_GUILD ||
               g.owner;
      }).map(g => ({
        id: g.id,
        name: g.name,
        icon: g.icon,
        iconURL: g.icon
          ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png`
          : null,
        owner: g.owner
      })) || []
    });
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.json({ success: true });
  });
});

// Check auth status
router.get('/status', (req, res) => {
  res.json({ authenticated: req.isAuthenticated() });
});

export default router;
