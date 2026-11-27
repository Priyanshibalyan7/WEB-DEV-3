require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({ email: /@gighub\.test$/ });
  const admin = await User.create({ name: 'Admin', email: 'admin@gighub.test', password: 'Admin@123', role: 'admin' });
  const client = await User.create({ name: 'Demo Client', email: 'client@gighub.test', password: 'Client@123', role: 'client' });
  await User.create({ name: 'Demo Freelancer', email: 'free@gighub.test', password: 'Free@123', role: 'freelancer',
    headline: 'Full-stack developer', skills: ['react', 'node'], hourlyRate: 25 });
  const d = new Date(Date.now() + 30 * 864e5);
  await Project.insertMany([
    { client: client._id, title: 'Portfolio website', description: 'Responsive personal site.', budget: 300, skills: ['react', 'css'], deadline: d },
    { client: client._id, title: 'REST API for a todo app', description: 'Express + MongoDB.', budget: 450, skills: ['node', 'mongodb'], deadline: d },
  ]);
  console.log('Seeded. Admin:', admin.email, '/ Admin@123');
  process.exit(0);
})();
