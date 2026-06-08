const User = require('../models/User');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/tokens');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const sendTokens = (user, statusCode, res, message = 'Success') => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  res.status(statusCode).json({
    success: true,
    message,
    data: { accessToken, refreshToken, user },
  });
  return refreshToken;
};

exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return next(new AppError('Email already registered.', 409));

  const user = await User.create({ name, email, password });

  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: refreshToken } });

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: { accessToken, refreshToken, user },
  });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshTokens +isActive');
  if (!user || !user.isActive) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return next(new AppError('Invalid email or password.', 401));

  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  user.refreshTokens.push(refreshToken);
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: { accessToken, refreshToken, user },
  });
});

exports.refresh = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.body;

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    return next(new AppError('Invalid or expired refresh token.', 401));
  }

  const user = await User.findById(decoded.id).select('+refreshTokens');
  if (!user || !user.refreshTokens.includes(refreshToken)) {
    return next(new AppError('Refresh token revoked or invalid.', 401));
  }

  // Rotate refresh token
  user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
  const newAccessToken = signAccessToken(user._id);
  const newRefreshToken = signRefreshToken(user._id);
  user.refreshTokens.push(newRefreshToken);
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Tokens refreshed.',
    data: { accessToken: newAccessToken, refreshToken: newRefreshToken },
  });
});

exports.logout = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { refreshTokens: refreshToken },
    });
  }

  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

exports.me = catchAsync(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
});
