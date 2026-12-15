const Service = require('../models/Service');
const { removeUploadedFile } = require('../middleware/uploadMiddleware');
const { parseStringList } = require('../utils/helpers');

/**
 * Create a new service with uploaded image.
 * POST /api/services
 */
const createService = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Service image file is required (field name: image)');
    }

    const { serviceNumber, title, description, features } = req.body;

    const service = await Service.create({
      serviceNumber,
      title,
      description,
      features: parseStringList(features),
      image: `/uploads/${req.file.filename}`,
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
 * Update a service and optionally replace its uploaded image.
 * PUT /api/services/:id
 */
const updateService = async (req, res, next) => {
  try {
    const existing = await Service.findById(req.params.id);

    if (!existing) {
      res.status(404);
      throw new Error('Service not found');
    }

    const { serviceNumber, title, description, features } = req.body;
    const oldImage = existing.image;

    if (serviceNumber !== undefined) existing.serviceNumber = serviceNumber;
    if (title !== undefined) existing.title = title;
    if (description !== undefined) existing.description = description;
    if (features !== undefined) existing.features = parseStringList(features);
    if (req.file) {
      existing.image = `/uploads/${req.file.filename}`;
    }

    const updated = await existing.save();

    if (req.file && oldImage && oldImage !== updated.image) {
      removeUploadedFile(oldImage);
    }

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
 * Delete a service and its uploaded image.
 * DELETE /api/services/:id
 */
const deleteService = async (req, res, next) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Service not found');
    }

    removeUploadedFile(deleted.image);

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
