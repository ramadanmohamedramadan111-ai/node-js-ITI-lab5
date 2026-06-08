const ApiError = require("../errors/apiError");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt=require("jsonwebtoken");

const { sendWelcomeEmail } = require("./emailService");

async function getUsers() {
  return await User.find();
}

async function getUserById(id) {
  return await User.findById(id);
}

async function createUser(userData) {
  if (!userData || !userData.name || !userData.email || !userData.password || !userData.role) {
    throw ApiError.BadRequest("All user fields are required.");
  }

  const normalizedEmail = userData.email.toString().trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw ApiError.Conflict("A user with this email already exists.");
  }

  const user = await User.create({
    name: userData.name.toString().trim(),
    email: normalizedEmail,
    password: await hashPassword(userData.password),
    role: userData.role,
  });

  const userObject = user.toObject();
  delete userObject.password;
  delete userObject.__v;
  return userObject;
}

// signup user
async function signupUser(userData) {
  if (!userData || !userData.name || !userData.email || !userData.password) {
    throw ApiError.BadRequest("Name, email, and password are required for signup.");
  }

  const normalizedEmail = userData.email.toString().trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw ApiError.Conflict("A user with this email already exists.");
  }

  const user = await User.create({
    name: userData.name.toString().trim(),
    email: normalizedEmail,
    password: await hashPassword(userData.password),
    role: "user",
  });

  await sendWelcomeEmail(userData.email, userData.name);

  const userObject = user.toObject();
  delete userObject.password;
  delete userObject.__v;
  return userObject;
}

// login user
async function loginUser(email, password) {


  if (!email || !password) {
    throw ApiError.BadRequest("Email and password are required for login.");
  }

  const normalizedEmail = email.toString().trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw ApiError.Unauthorized("Invalid email or password.");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw ApiError.Unauthorized("Invalid email or password.");
  }
  console.log("Login attempt with email:", email);
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
  return { token };
}

// hashed password fn 
async function hashPassword(password) {

  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

async function updateUser(id, changes) {
  if (changes.email !== undefined) {
    changes.email = changes.email.toString().trim().toLowerCase();
    const duplicate = await User.findOne({ email: changes.email, _id: { $ne: id } });

    if (duplicate) {
      throw ApiError.Conflict("A user with this email already exists.");
    }
  }

  const updatedUser = await User.findByIdAndUpdate(id, changes, {
    new: true,
    runValidators: true,
    context: "query",
  });

  if (!updatedUser) {
    throw ApiError.NotFound("User not found.");
  }

  return updatedUser;
}

async function deleteUser(id) {
  const deletedUser = await User.findByIdAndDelete(id);

  if (!deletedUser) {
    throw ApiError.NotFound("User not found.");
  }

  return deletedUser;
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  signupUser,
  loginUser
};
