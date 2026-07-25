const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// @route POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const safeRole = ["salesperson", "user"].includes(role) ? role : "user";

    const user = await User.create({ name, email, password, role: safeRole });
    const token = generateToken(user._id, user.role);

    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id, user.role);
    res.status(200).json({ user, token });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({ user: req.user });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/auth/profile (protected)
const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      email,
      storeName,
      storeDesc,
      storeBanner,
      phone,
      supportEmail,
      businessAddress,
      street,
      city,
      state,
      zip,
      country,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (name) user.name = name;
    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing && existing._id.toString() !== user._id.toString()) {
        return res.status(400).json({ message: "Email is already taken" });
      }
      user.email = email.toLowerCase();
    }
    if (storeName !== undefined) user.storeName = storeName;
    if (storeDesc !== undefined) user.storeDesc = storeDesc;
    if (storeBanner !== undefined) user.storeBanner = storeBanner;
    if (phone !== undefined) user.phone = phone;
    if (supportEmail !== undefined) user.supportEmail = supportEmail;
    if (businessAddress !== undefined) user.businessAddress = businessAddress;
    if (street !== undefined) user.street = street;
    if (city !== undefined) user.city = city;
    if (state !== undefined) user.state = state;
    if (zip !== undefined) user.zip = zip;
    if (country !== undefined) user.country = country;

    // Ensure role is normalized to lowercase to satisfy User Mongoose enum ["admin", "salesperson", "user"]
    if (user.role && typeof user.role === "string") {
      user.role = user.role.toLowerCase();
    }

    await user.save();

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new passwords are required" });
    }

    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect current password" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/auth/addresses
const addAddress = async (req, res, next) => {
  try {
    const { title, street, city, state, zip, country, isDefault } = req.body;
    if (!street || !city || !state || !zip) {
      return res.status(400).json({ message: "Street, city, state, and zip are required" });
    }

    const user = await User.findById(req.user._id);
    if (isDefault) {
      user.addresses.forEach((a) => (a.isDefault = false));
    }

    user.addresses.push({
      title: title || "Home",
      street,
      city,
      state,
      zip,
      country: country || "India",
      isDefault: isDefault || user.addresses.length === 0,
    });

    await user.save();
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/auth/addresses/:addressId
const updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const { title, street, city, state, zip, country, isDefault } = req.body;

    const user = await User.findById(req.user._id);
    const addr = user.addresses.id(addressId);
    if (!addr) {
      return res.status(404).json({ message: "Address not found" });
    }

    if (isDefault) {
      user.addresses.forEach((a) => (a.isDefault = false));
      addr.isDefault = true;
    }

    if (title) addr.title = title;
    if (street) addr.street = street;
    if (city) addr.city = city;
    if (state) addr.state = state;
    if (zip) addr.zip = zip;
    if (country) addr.country = country;

    await user.save();
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/auth/addresses/:addressId
const deleteAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);

    user.addresses = user.addresses.filter((a) => a._id.toString() !== addressId);
    await user.save();

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  addAddress,
  updateAddress,
  deleteAddress,
};
