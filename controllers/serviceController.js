const Service = require('../models/Service');
const { fileToBase64DataUrl } = require('../middleware/uploadMiddleware');
const { parseStringList } = require('../utils/helpers');

/**
 * Create a new service with Base64 image.
 * POST /api/services
 */
const createService = async (req, res, next) => {
  try {
    const imageDataUrl = req.file
      ? fileToBase64DataUrl(req.file)
      : (req.body.image || '').trim();

    if (!imageDataUrl) {
      res.status(400);
      throw new Error('Service image is required (upload image file or Base64 string)');
    }

    const { serviceNumber, title, description, features } = req.body;

    const service = await Service.create({
      serviceNumber,
      title,
      description,
      features: parseStringList(features),
      image: imageDataUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all services for Specialized Services Offered section.
 * GET /api/services
 */
const getServices = async (req, res, next) => {
  try {
    const services = await Service.find().sort({ serviceNumber: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single service by ID.
 * GET /api/services/:id
 */
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a service and optionally replace its Base64 image.
 * PUT /api/services/:id
 */
const updateService = async (req, res, next) => {
  try {
    const existing = await Service.findById(req.params.id);

    if (!existing) {
      res.status(404);
      throw new Error('Service not found');
    }

    const { serviceNumber, title, description, features, image } = req.body;

    if (serviceNumber !== undefined) existing.serviceNumber = serviceNumber;
    if (title !== undefined) existing.title = title;
    if (description !== undefined) existing.description = description;
    if (features !== undefined) existing.features = parseStringList(features);
    if (req.file) {
      existing.image = fileToBase64DataUrl(req.file);
    } else if (image !== undefined && image.trim()) {
      existing.image = image.trim();
    }

    const updated = await existing.save();

    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a service by ID.
 * DELETE /api/services/:id
 */
const deleteService = async (req, res, next) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Service not found');
    }

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
};
