const Project = require('../models/Project');
const Proposal = require('../models/Proposal');
const Review = require('../models/Review');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// Freelancer: earnings per month from completed projects
exports.myEarnings = asyncHandler(async (req, res) => {
  const rows = await Proposal.aggregate([
    { $match: { freelancer: req.user._id, status: 'accepted' } },
    { $lookup: { from: 'projects', localField: 'project', foreignField: '_id', as: 'p' } },
    { $unwind: '$p' },
    { $match: { 'p.status': 'completed' } },
    { $group: { _id: { y: { $year: '$p.updatedAt' }, m: { $month: '$p.updatedAt' } }, earned: { $sum: '$bidAmount' }, jobs: { $sum: 1 } } },
    { $sort: { '_id.y': 1, '_id.m': 1 } },
  ]);
  res.json({ total: rows.reduce((s, r) => s + r.earned, 0), months: rows });
});

// Public: top-rated freelancers (min 1 review)
exports.topFreelancers = asyncHandler(async (req, res) => {
  res.json(await Review.aggregate([
    { $group: { _id: '$freelancer', avgRating: { $avg: '$rating' }, reviews: { $sum: 1 } } },
    { $sort: { avgRating: -1, reviews: -1 } }, { $limit: 5 },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } }, { $unwind: '$u' },
    { $project: { name: '$u.name', headline: '$u.headline', avgRating: { $round: ['$avgRating', 1] }, reviews: 1 } },
  ]));
});

// Client: spend and project counts by status
exports.clientSummary = asyncHandler(async (req, res) => {
  res.json(await Project.aggregate([
    { $match: { client: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 }, totalBudget: { $sum: '$budget' } } },
  ]));
});

// Admin: platform overview
exports.adminOverview = asyncHandler(async (req, res) => {
  const [byStatus, users, topSkills] = await Promise.all([
    Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, totalBudget: { $sum: '$budget' } } }]),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Project.aggregate([{ $unwind: '$skills' }, { $group: { _id: { $toLower: '$skills' }, count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }]),
  ]);
  res.json({ byStatus, users, topSkills });
});
