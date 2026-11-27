const mongoose = require('mongoose');
const User = require('../models/User');
const Project = require('../models/Project');
const Review = require('../models/Review');
const asyncHandler = require('../utils/asyncHandler');

exports.updateProfile = asyncHandler(async (req, res) => {
  ['name', 'headline', 'bio', 'skills', 'hourlyRate'].forEach((k) => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
  res.json(await req.user.save());
});

// Freelancer directory with average rating (aggregation + $lookup)
exports.freelancers = asyncHandler(async (req, res) => {
  const match = { role: 'freelancer', isBlocked: false };
  if (req.query.skill) match.skills = new RegExp('^' + req.query.skill + '$', 'i');
  res.json(await User.aggregate([
    { $match: match },
    { $lookup: { from: 'reviews', localField: '_id', foreignField: 'freelancer', as: 'reviews' } },
    { $addFields: { avgRating: { $round: [{ $ifNull: [{ $avg: '$reviews.rating' }, 0] }, 1] }, reviewCount: { $size: '$reviews' } } },
    { $project: { name: 1, headline: 1, bio: 1, skills: 1, hourlyRate: 1, avgRating: 1, reviewCount: 1 } },
    { $sort: { avgRating: -1, reviewCount: -1 } },
  ]));
});

exports.setBlocked = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  if (user.role === 'admin') { res.status(400); throw new Error('Cannot block an admin'); }
  user.isBlocked = !!req.body.blocked;
  await user.save();
  res.json({ id: user._id, isBlocked: user.isBlocked });
});

exports.listUsers = asyncHandler(async (req, res) => {
  res.json(await User.find({ role: { $ne: 'admin' } }).select('name email role isBlocked').sort('-createdAt'));
});

// Single freelancer profile, hired/completed projects, matching open projects, and reviews
exports.freelancerDetail = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) { res.status(404); throw new Error('Freelancer not found'); }
  const freelancer = await User.findOne({ _id: req.params.id, role: 'freelancer', isBlocked: false })
    .select('name headline bio skills hourlyRate createdAt');
  if (!freelancer) { res.status(404); throw new Error('Freelancer not found'); }

  const skillMatchers = (freelancer.skills || []).map((s) => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i'));

  const [assignedProjects, matchingProjects, reviews] = await Promise.all([
    Project.find({ hiredFreelancer: freelancer._id }).populate('client', 'name').sort('-updatedAt'),
    skillMatchers.length
      ? Project.find({ status: 'open', skills: { $in: skillMatchers } }).populate('client', 'name').sort('-createdAt').limit(6)
      : Promise.resolve([]),
    Review.find({ freelancer: freelancer._id }).populate('client', 'name').populate('project', 'title').sort('-createdAt'),
  ]);

  const avgRating = reviews.length ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : 0;
  res.json({ freelancer: { ...freelancer.toObject(), avgRating, reviewCount: reviews.length }, assignedProjects, matchingProjects, reviews });
});
