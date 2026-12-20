const jwt = require("jsonwebtoken");
const User = require("../models/User");
const ApiError = require("../utils/apiError");
const { getJwtSecret } = require("../utils/jwt");

function createToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
}

async function register(req, res, next) {
  let user;

  try {
    const existingUser = await User.findOne({ email: req.body.email });

    if (existingUser) {
      throw new ApiError(409, "A user with this email already exists");
    }

    user = await User.create(req.body);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: formatUser(user),
        token: createToken(user._id),
      },
    });
  } catch (error) {
    if (user?._id) {
      await User.deleteOne({ _id: user._id }).catch(() => {});
    }
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select("+password");

    if (!user || !(await user.comparePassword(req.body.password))) {
      throw new ApiError(401, "Invalid email or password");
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: formatUser(user),
        token: createToken(user._id),
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: {
      user: formatUser(req.user),
    },
  });
}

module.exports = { register, login, getMe };
