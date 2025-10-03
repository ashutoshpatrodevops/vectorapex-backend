const User = require('../models/User');
const passport = require('passport');
module.exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const newUser = new User({ username, email });
    const registeredUser = await User.register(newUser, password);

    // Auto-login after signup
    req.logIn(registeredUser, (err) => {
      if (err) return res.status(500).json({ error: err.message });

      res.status(201).json({
        msg: "User registered successfully",
        user: {
          username: registeredUser.username,
          email: registeredUser.email
        }
      });
    });
  } catch (err) {
    console.error("Error signing up:", err);
    res.status(500).json({ error: err.message });
  }
};

module.exports.login = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(400).json({ error: "Invalid username or password" });

    req.logIn(user, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(200).json({ msg: "Login successful", user });
    });
  })(req, res, next);
};

module.exports.logout = (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: "Logout failed" });
    res.status(200).json({ msg: "Logout successful" });
  });
};
