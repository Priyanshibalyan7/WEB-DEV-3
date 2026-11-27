const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const project = require('../controllers/projectController');
const proposal = require('../controllers/proposalController');
const review = require('../controllers/reviewController');
const user = require('../controllers/userController');
const report = require('../controllers/reportController');

// Projects (authentication required to view projects)
router.get('/projects', protect, project.list);
router.get('/projects/mine', protect, authorize('client', 'freelancer'), project.mine);
router.get('/projects/:id', protect, project.get);
router.post('/projects', protect, authorize('client'), project.create);
router.put('/projects/:id', protect, authorize('client'), project.update);
router.delete('/projects/:id', protect, authorize('client', 'admin'), project.remove);
router.patch('/projects/:id/complete', protect, authorize('client'), project.complete);

// Proposals
router.post('/projects/:projectId/proposals', protect, authorize('freelancer'), proposal.submit);
router.get('/projects/:projectId/proposals', protect, authorize('client', 'admin'), proposal.forProject);
router.get('/proposals/mine', protect, authorize('freelancer'), proposal.mine);
router.patch('/proposals/:id/accept', protect, authorize('client'), proposal.accept);
router.delete('/proposals/:id', protect, authorize('freelancer'), proposal.withdraw);

// Reviews
router.post('/projects/:projectId/review', protect, authorize('client'), review.create);
router.get('/freelancers/:id/reviews', review.forFreelancer);

// Users
router.get('/freelancers', user.freelancers);
router.get('/freelancers/:id', protect, user.freelancerDetail);
router.put('/users/profile', protect, user.updateProfile);
router.get('/admin/users', protect, authorize('admin'), user.listUsers);
router.patch('/admin/users/:id/block', protect, authorize('admin'), user.setBlocked);

// Reports (aggregation)
router.get('/reports/my-earnings', protect, authorize('freelancer'), report.myEarnings);
router.get('/reports/top-freelancers', report.topFreelancers);
router.get('/reports/client-summary', protect, authorize('client'), report.clientSummary);
router.get('/reports/admin-overview', protect, authorize('admin'), report.adminOverview);

module.exports = router;
