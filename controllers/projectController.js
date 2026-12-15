const Project = require('../models/Project');
const { removeUploadedFile } = require('../middleware/uploadMiddleware');
const { parseStringList } = require('../utils/helpers');

/**
 * Create a new project with uploaded image.
 * POST /api/projects
 */
const createProject = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Project image file is required (field name: image)');
    }

    const { title, description, category, tag, techStack, liveDemo, github } = req.body;

    const project = await Project.create({
      title,
      description,
      category: category || 'Website',
      tag,
      techStack: parseStringList(techStack),
      liveDemo,
      github,
      image: `/uploads/${req.file.filename}`,
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List projects with optional category and search filtering.
 * GET /api/projects
 */
const getProjects = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { tag: regex }, { techStack: regex }];
    }

    const projects = await Project.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single project by ID.
 * GET /api/projects/:id
 */
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a project and optionally replace its uploaded image.
 * PUT /api/projects/:id
 */
const updateProject = async (req, res, next) => {
  try {
    const existing = await Project.findById(req.params.id);

    if (!existing) {
      res.status(404);
      throw new Error('Project not found');
    }

    const { title, description, category, tag, techStack, liveDemo, github } = req.body;
    const oldImage = existing.image;

    if (title !== undefined) existing.title = title;
    if (description !== undefined) existing.description = description;
    if (category !== undefined) existing.category = category;
    if (tag !== undefined) existing.tag = tag;
    if (techStack !== undefined) existing.techStack = parseStringList(techStack);
    if (liveDemo !== undefined) existing.liveDemo = liveDemo;
    if (github !== undefined) existing.github = github;
    if (req.file) {
      existing.image = `/uploads/${req.file.filename}`;
    }

    const updated = await existing.save();

    if (req.file && oldImage && oldImage !== updated.image) {
      removeUploadedFile(oldImage);
    }

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a project and its uploaded image.
 * DELETE /api/projects/:id
 */
const deleteProject = async (req, res, next) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Project not found');
    }

    removeUploadedFile(deleted.image);

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
