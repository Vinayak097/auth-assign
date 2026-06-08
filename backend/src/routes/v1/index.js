const router = require('express').Router();
const authRoutes = require('./auth.routes');
const taskRoutes = require('./task.routes');
const adminRoutes = require('./admin.routes');

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
