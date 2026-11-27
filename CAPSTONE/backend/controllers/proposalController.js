const Project = require('../models/Project');
const Proposal = require('../models/Proposal');
const asyncHandler = require('../utils/asyncHandler');

exports.submit = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.projectId);
  if (!project) { res.status(404); throw new Error('Project not found'); }
  if (project.status !== 'open') { res.status(400); throw new Error('Project is not open'); }
  const { coverLetter, bidAmount, deliveryDays } = req.body;
  // duplicate -> unique index -> 409 via error middleware
  const proposal = await Proposal.create({ project: project._id, freelancer: req.user._id, coverLetter, bidAmount, deliveryDays });
  res.status(201).json(proposal);
});

exports.forProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.projectId);
  if (!project) { res.status(404); throw new Error('Project not found'); }
  if (project.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not your project');
  }
  res.json(await Proposal.find({ project: project._id }).populate('freelancer', 'name headline skills hourlyRate').sort('bidAmount'));
});

exports.mine = asyncHandler(async (req, res) => {
  res.json(await Proposal.find({ freelancer: req.user._id }).populate('project', 'title budget status').sort('-createdAt'));
});

exports.accept = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) { res.status(404); throw new Error('Proposal not found'); }
  // atomic: only flips an OPEN project owned by this client, so two accepts cannot both succeed
  const project = await Project.findOneAndUpdate(
    { _id: proposal.project, client: req.user._id, status: 'open' },
    { status: 'in_progress', hiredFreelancer: proposal.freelancer }, { new: true });
  if (!project) { res.status(400); throw new Error('Project not found, not yours, or no longer open'); }
  proposal.status = 'accepted';
  await proposal.save();
  await Proposal.updateMany({ project: project._id, _id: { $ne: proposal._id } }, { status: 'rejected' });
  res.json({ project, proposal });
});

exports.withdraw = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findOne({ _id: req.params.id, freelancer: req.user._id });
  if (!proposal) { res.status(404); throw new Error('Proposal not found'); }
  if (proposal.status !== 'pending') { res.status(400); throw new Error('Only pending proposals can be withdrawn'); }
  await proposal.deleteOne();
  res.json({ message: 'Proposal withdrawn' });
});
