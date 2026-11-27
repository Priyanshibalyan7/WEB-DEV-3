const Project = require('../models/Project');
const Proposal = require('../models/Proposal');
const asyncHandler = require('../utils/asyncHandler');

const own = (project, user) => project.client.toString() === user._id.toString();
const find = async (id, res) => {
  const p = await Project.findById(id);
  if (!p) { res.status(404); throw new Error('Project not found'); }
  return p;
};

// GET /api/projects?q=&skills=react,node&minBudget=&maxBudget=&status=&sort=&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const { q, skills, minBudget, maxBudget, status = 'open', sort = '-createdAt' } = req.query;
  const page = Math.max(+req.query.page || 1, 1);
  const limit = Math.min(+req.query.limit || 9, 50);
  const filter = { status };
  if (q) filter.$text = { $search: q };
  if (skills) filter.skills = { $in: skills.split(',').map((s) => new RegExp('^' + s.trim() + '$', 'i')) };
  if (minBudget || maxBudget) filter.budget = {
    ...(minBudget && { $gte: +minBudget }), ...(maxBudget && { $lte: +maxBudget }) };
  const [items, total] = await Promise.all([
    Project.find(filter).populate('client', 'name').sort(sort).skip((page - 1) * limit).limit(limit),
    Project.countDocuments(filter),
  ]);
  res.json({ items, page, pages: Math.ceil(total / limit), total });
});

exports.mine = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'client' ? { client: req.user._id } : { hiredFreelancer: req.user._id };
  res.json(await Project.find(filter).populate('hiredFreelancer', 'name').sort('-createdAt'));
});

exports.get = asyncHandler(async (req, res) => {
  const p = await Project.findById(req.params.id).populate('client', 'name').populate('hiredFreelancer', 'name');
  if (!p) { res.status(404); throw new Error('Project not found'); }
  res.json(p);
});

exports.create = asyncHandler(async (req, res) => {
  const { title, description, budget, skills, deadline } = req.body;
  res.status(201).json(await Project.create({ title, description, budget, skills, deadline, client: req.user._id }));
});

exports.update = asyncHandler(async (req, res) => {
  const p = await find(req.params.id, res);
  if (!own(p, req.user)) { res.status(403); throw new Error('Not your project'); }
  if (p.status !== 'open') { res.status(400); throw new Error('Only open projects can be edited'); }
  ['title', 'description', 'budget', 'skills', 'deadline'].forEach((k) => { if (req.body[k] !== undefined) p[k] = req.body[k]; });
  res.json(await p.save());
});

exports.remove = asyncHandler(async (req, res) => {
  const p = await find(req.params.id, res);
  if (!own(p, req.user) && req.user.role !== 'admin') { res.status(403); throw new Error('Not allowed'); }
  if (p.status === 'in_progress') { res.status(400); throw new Error('Cannot delete a project in progress'); }
  await Proposal.deleteMany({ project: p._id });
  await p.deleteOne();
  res.json({ message: 'Project deleted' });
});

// in_progress -> completed
exports.complete = asyncHandler(async (req, res) => {
  const p = await find(req.params.id, res);
  if (!own(p, req.user)) { res.status(403); throw new Error('Not your project'); }
  if (p.status !== 'in_progress') { res.status(400); throw new Error('Project must be in progress'); }
  p.status = 'completed';
  res.json(await p.save());
});
