const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) { res.status(401); throw new Error('Not authorised, token missing'); }
  let decoded;
  try { decoded = jwt.verify(header.split(' ')[1], process.env.JWT_ACCESS_SECRET); }
  catch { res.status(401); throw new Error('Token invalid or expired'); }
  const user = await User.findById(decoded.id);
  if (!user || user.isBlocked) { res.status(401); throw new Error('User not found or blocked'); }
  req.user = user;
  next();
});

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) { res.status(403); return next(new Error('Forbidden: insufficient role')); }
  next();
};
