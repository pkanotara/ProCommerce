const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

// @route POST /api/wishlist/:productId  (toggle)
const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let wishlist = await Wishlist.findOne({ userId: req.user._id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: req.user._id,
        productIds: [productId],
      });
      return res
        .status(200)
        .json({ wishlist: wishlist.productIds, added: true });
    }

    const index = wishlist.productIds.findIndex(
      (id) => id.toString() === productId
    );

    let added;
    if (index > -1) {
      wishlist.productIds.splice(index, 1);
      added = false;
    } else {
      wishlist.productIds.push(productId);
      added = true;
    }

    await wishlist.save();
    res.status(200).json({ wishlist: wishlist.productIds, added });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/wishlist/:productId
const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist)
      return res.status(404).json({ message: "Wishlist not found" });

    wishlist.productIds = wishlist.productIds.filter(
      (id) => id.toString() !== productId
    );
    await wishlist.save();

    await wishlist.populate("productIds");
    res.status(200).json({ wishlist: wishlist.productIds });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/wishlist
const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user._id }).populate(
      "productIds"
    );
    res.status(200).json({ wishlist: wishlist ? wishlist.productIds : [] });
  } catch (err) {
    next(err);
  }
};

module.exports = { toggleWishlist, removeFromWishlist, getWishlist };
