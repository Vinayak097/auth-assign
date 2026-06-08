const User = require('../models/User');
const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.getStats = catchAsync(async (req, res) => {
  const [totalUsers, totalTasks, tasksByStatus, tasksByPriority] = await Promise.all([
    User.countDocuments(),
    Task.countDocuments(),
    Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
  ]);

  res.status(200).json({
    success: true,
    data: { totalUsers, totalTasks, tasksByStatus, tasksByPriority },
  });
});

exports.getUsers = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [users, total] = await Promise.all([
    User.find().sort('-createdAt').skip(skip).limit(Number(limit)),
    User.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    },
  });
});

exports.getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));

  res.status(200).json({ success: true, data: { user } });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    return next(new AppError('Role must be user or admin.', 400));
  }

  if (req.params.id === req.user._id.toString()) {
    return next(new AppError('You cannot change your own role.', 403));
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return next(new AppError('User not found.', 404));

  res.status(200).json({ success: true, message: 'Role updated.', data: { user } });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  if (req.params.id === req.user._id.toString()) {
    return next(new AppError('You cannot delete your own account.', 403));
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));

  await Task.deleteMany({ user: req.params.id });

  res.status(200).json({ success: true, message: 'User and their tasks deleted.' });
});

exports.getAllTasks = catchAsync(async (req, res) => {
  const { status, priority, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (Number(page) - 1) * Number(limit);

  const [tasks, total] = await Promise.all([
    Task.find(filter).populate('user', 'name email').sort('-createdAt').skip(skip).limit(Number(limit)),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      tasks,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    },
  });
});
