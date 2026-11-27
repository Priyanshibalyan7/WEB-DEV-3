const Project = require('../models/Project');
const Review = require('../models/Review');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const p = await Project.findById(req.params.projectId);
  if (!p) { res.status(404); throw new Error('Project not found'); }
  if (p.client.toString() !== req.user._id.toString()) { res.status(403); throw new Error('Not your project'); }
  if (p.status !== 'completed') { res.status(400); throw new Error('Project must be completed before reviewing'); }
  const review = await Review.create({ project: p._id, client: req.user._id, freelancer: p.hiredFreelancer,
    rating: req.body.rating, comment: req.body.comment }); // unique project -> one review only
  res.status(201).json(review);
});

exports.forFreelancer = asyncHandler(async (req, res) => {
  res.json(await Review.find({ freelancer: req.params.id }).populate('client', 'name').populate('project', 'title').sort('-createdAt'));
});
