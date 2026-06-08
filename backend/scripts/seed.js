require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Task = require('../src/models/Task');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Task.deleteMany({});
  console.log('Cleared existing data');

  const admin = await User.create({
    name: 'Admin User',
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
    role: 'admin',
  });

  const user = await User.create({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Password123',
    role: 'user',
  });

  await Task.insertMany([
    { title: 'Set up project structure', description: 'Initialize repo and configure tooling', status: 'done', priority: 'high', user: user._id },
    { title: 'Implement authentication', description: 'JWT login, register, refresh token rotation', status: 'done', priority: 'high', user: user._id },
    { title: 'Build task CRUD API', status: 'in-progress', priority: 'high', user: user._id },
    { title: 'Write API documentation', description: 'Swagger/OpenAPI spec for all endpoints', status: 'in-progress', priority: 'medium', user: user._id },
    { title: 'Add rate limiting', status: 'todo', priority: 'medium', user: user._id },
    { title: 'Deploy to production', description: 'Docker + cloud deployment', status: 'todo', priority: 'low', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), user: admin._id },
  ]);

  console.log(`\nSeeded successfully!`);
  console.log(`Admin: ${admin.email} / ${process.env.ADMIN_PASSWORD || 'Admin@123456'}`);
  console.log(`User:  john@example.com / Password123`);
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });
