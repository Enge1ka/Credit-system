import { Router } from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { ensureAuth } from '../middleware/auth.middleware';

const router = Router();

// 1. Initiate Google OAuth flow
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// 2. Google OAuth callback
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${process.env.CLIENT_URL}/login/failed`,
    session: false, // We are using JWT, not sessions
  }),
  (req, res) => {
    // 3. Successful authentication, create JWT
    const user = req.user as any;
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '1d' }
    );

    // 4. Redirect to frontend with token
    res.redirect(`${process.env.CLIENT_URL}/auth/callback?token=${token}`);
  }
);

// 5. Get current user profile (protected)
router.get('/me', ensureAuth, (req, res) => {
  res.json(req.user);
});


// 6. Logout
router.get('/logout', (req, res, next) => {
    req.logout(function(err) {
        if (err) { return next(err); }
        res.redirect(process.env.CLIENT_URL || '/');
    });
});


export default router;
