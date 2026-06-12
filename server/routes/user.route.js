const express = require('express');
const passport = require('passport');

const User = require('../models/user.model');
const authenticate = require('../authenticate');

const router = express.Router();

router.post('/signup', async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');

    if (username.length < 3 || password.length < 6) {
      return res.status(400).json({
        message: 'Username must have at least 3 characters and password at least 6 characters'
      });
    }

    const user = new User({
      username,
      admin: false
    });

    const registeredUser = await User.register(user, req.body.password);
    res.status(201).json({
      success: true,
      user: toPublicUser(registeredUser)
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (error, user) => {
    if (error) return next(error);
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    return res.json({
      success: true,
      token: authenticate.getToken(user),
      user: toPublicUser(user)
    });
  })(req, res, next);
});

router.get('/me', authenticate.verifyUser, (req, res) => {
  res.json({
    user: toPublicUser(req.user)
  });
});

router.get('/', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const users = await User.find().select('username admin createdAt updatedAt').sort({ username: 1 });
    res.json(users.map(toPublicUser));
  } catch (error) {
    next(error);
  }
});

function toPublicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    admin: Boolean(user.admin)
  };
}

module.exports = router;
