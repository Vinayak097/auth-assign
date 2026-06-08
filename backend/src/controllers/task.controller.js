const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.getTasks = catchAsync(async (req, res) => {
  const { status, priority, page = 1, limit = 10, sort = '-createdAt' } = req.query;

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (Number(page) - 1) * Number(limit);

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(Number(limit)),
    Task.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      tasks,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    },
  });
});

exports.getTask = catchAsync(async (req, res, next) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) return next(new AppError('Task not found.', 404));

  res.status(200).json({ success: true, data: { task } });
});

exports.createTask = catchAsync(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate,
    user: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Task created.', data: { task } });
});

exports.updateTask = catchAsync(async (req, res, next) => {
  const allowed = ['title', 'description', 'status', 'priority', 'dueDate'];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );

  if (!task) return next(new AppError('Task not found.', 404));

  res.status(200).json({ success: true, message: 'Task updated.', data: { task } });
});

exports.deleteTask = catchAsync(async (req, res, next) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) return next(new AppError('Task not found.', 404));

  res.status(200).json({ success: true, message: 'Task deleted.' });
});
