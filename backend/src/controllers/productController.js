const Product = require("../models/Product");
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require("../config/cloudinary");

// @route GET /api/products  (public)
// Supports: ?keyword=x&category=x&minPrice=1&maxPrice=100&page=1&limit=12
const getProducts = async (req, res, next) => {
  try {
    const {
      keyword,
      search,
      category,
      minPrice,
      maxPrice,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};
    const searchTerm = keyword || search;

    if (searchTerm) {
      filter.$or = [
        { name: { $regex: searchTerm, $options: "i" } },
        { description: { $regex: searchTerm, $options: "i" } },
      ];
    }

    if (category) {
      filter.category = { $regex: `^${category}$`, $options: "i" };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("sellerId", "name email")
        .skip(skip)
        .limit(Number(limit))
        .sort({ createdAt: -1 }),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/products/:id (public)
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "sellerId",
      "name email"
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ product });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/products (admin or salesperson)
const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock } = req.body;

    if (!name || !description || !price || !category) {
      return res
        .status(400)
        .json({ message: "Name, description, price and category are required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Product image is required" });
    }

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer);

    const product = await Product.create({
      name,
      description,
      price,
      category,
      stock: stock || 0,
      images: [uploadResult.secure_url],
      cloudinaryPublicIds: [uploadResult.public_id],
      sellerId: req.user._id, // always the logged-in user - never trust client-supplied sellerId
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/products/:id (admin or owning salesperson - checkProductOwnership already ran)
const updateProduct = async (req, res, next) => {
  try {
    const product = req.product; // attached by checkProductOwnership middleware
    const { name, description, price, category, stock } = req.body;

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = stock;

    // Optional image replacement
    if (req.file) {
      // Delete old images from Cloudinary
      for (const publicId of product.cloudinaryPublicIds) {
        await deleteFromCloudinary(publicId);
      }
      const uploadResult = await uploadBufferToCloudinary(req.file.buffer);
      product.images = [uploadResult.secure_url];
      product.cloudinaryPublicIds = [uploadResult.public_id];
    }

    await product.save();
    res.status(200).json({ product });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/products/:id (admin or owning salesperson)
const deleteProduct = async (req, res, next) => {
  try {
    const product = req.product;
    for (const publicId of product.cloudinaryPublicIds) {
      await deleteFromCloudinary(publicId);
    }
    await product.deleteOne();
    res.status(200).json({ message: "Product deleted" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
