const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify token
function auth(req, res, next) {
  const token = req.header("Authorization");
  if (!token) return res.status(401).json({ msg: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id;
    req.isAdmin = decoded.isAdmin;
    next();
  } catch (err) {
    res.status(400).json({ msg: "Invalid token" });
  }
}

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, location } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ msg: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      location
    });

    res.json({ msg: "User registered", user });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: "Wrong password" });

    const token = jwt.sign({ id: user._id, isAdmin: user.isAdmin }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({ msg: "Logged in", token });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// GET USER PROFILE (Protected)
router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user).select("-password");
  res.json(user);
});

// UPDATE USER (Protected)
router.put('/me', auth, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user, req.body, { new: true });
  res.json(user);
});

// DELETE ACCOUNT (Protected)
router.delete('/me', auth, async (req, res) => {
  await User.findByIdAndDelete(req.user);
  res.json({ msg: "Account deleted" });
});


// -----------------------
// ADMIN ENDPOINTS

function admin(req, res, next) {
  if (!req.user) return res.status(401).json({ msg: "Not authenticated" });

  User.findById(req.user)
    .then(user => {
      if (!user || !user.isAdmin) {
        return res.status(403).json({ msg: "Access denied: Admins only" });
      }
      next();
    })
    .catch(err => res.status(500).json({ error: err.message }));
}

// GET ALL USERS
router.get('/admin/users', auth, admin, async (req, res) => {
  try {
  const users = await User.find().select("-password");
  res.json(users);
}
catch(err) {
  console.error("ADMIN ERROR:", err);
  res.status(404).json({ error: err.message });
}

});

// DELETE ANY USER
router.delete('/admin/users/:id', auth, admin, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ msg: "User deleted" });
});

// PROMOTE USER TO AN ADMIN
router.put('/admin/promote/:id', auth, admin, async (req, res) => {
  const updated = await User.findByIdAndUpdate(
    req.params.id,
    { isAdmin: true },
    { new: true }
  );
  res.json(updated);
});



module.exports = router;
