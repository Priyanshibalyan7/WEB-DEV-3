const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { signAccess, signRefresh } = require('../utils/tokens');

const issue = async (user) => {
  const accessToken = signAccess(user._id, user.role);
  const refreshToken = signRefresh(user._id);
  user.refreshToken = refreshToken;
  await user.save();
  return { accessToken, refreshToken };
};
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!['client', 'freelancer'].includes(role)) { res.status(400); throw new Error('Role must be client or freelancer'); }
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ user: publicUser(user), ...(await issue(user)) });
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) { res.status(401); throw new Error('Invalid email or password'); }
  if (user.isBlocked) { res.status(403); throw new Error('Account blocked'); }
  res.json({ user: publicUser(user), ...(await issue(user)) });
});

exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) { res.status(401); throw new Error('Refresh token required'); }
  let decoded;
  try { decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET); }
  catch { res.status(401); throw new Error('Refresh token invalid or expired'); }
  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== refreshToken) { res.status(401); throw new Error('Refresh token revoked'); }
  res.json(await issue(user));
});

exports.logout = asyncHandler(async (req, res) => {
  req.user.refreshToken = null;
  await req.user.save();
  res.json({ message: 'Logged out' });
});

exports.me = asyncHandler(async (req, res) => res.json({ user: req.user }));
