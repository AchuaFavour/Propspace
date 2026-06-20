const Property = require('../models/Property');

// GET /api/properties  (public - with optional filters)
const getAllProperties = async (req, res, next) => {
  try {
    const { city, minPrice, maxPrice, type, listingType, page = 1, limit = 12 } = req.query;

    const filter = {};
    if (city) filter.city = { $regex: city, $options: 'i' };
    if (type) filter.type = type;
    if (listingType) filter.listingType = listingType;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Property.countDocuments(filter);
    const properties = await Property.find(filter)
      .populate('author', 'username name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      properties,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/properties/:id  (public)
const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate('author', 'username name avatar phone');
    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }
    res.status(200).json(property);
  } catch (err) {
    next(err);
  }
};

// GET /api/properties/my  (private)
const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ author: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(properties);
  } catch (err) {
    next(err);
  }
};

// POST /api/properties  (private)
const createProperty = async (req, res, next) => {
  try {
    const { title, description, price, city, country, type, listingType, images } = req.body;

    if (!title || !description || price == null || !city || !country || !type || !listingType) {
      return res.status(400).json({ message: 'All required fields must be provided.' });
    }

    const property = await Property.create({
      title,
      description,
      price,
      city,
      country,
      type,
      listingType,
      images: images || [],
      author: req.user._id,
    });

    res.status(201).json(property);
  } catch (err) {
    next(err);
  }
};

// PUT /api/properties/:id  (private - author only)
const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    if (property.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: You are not the author of this listing.' });
    }

    const { title, description, price, city, country, type, listingType, images } = req.body;

    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      { title, description, price, city, country, type, listingType, images },
      { new: true, runValidators: true }
    );

    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/properties/:id  (private - author only)
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found.' });
    }

    if (property.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: You are not the author of this listing.' });
    }

    await property.deleteOne();
    res.status(200).json({ message: 'Property deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllProperties,
  getPropertyById,
  getMyProperties,
  createProperty,
  updateProperty,
  deleteProperty,
};
