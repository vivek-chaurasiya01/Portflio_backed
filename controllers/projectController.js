const Project = require('../models/Project');
const { fileToBase64DataUrl } = require('../middleware/uploadMiddleware');
const { parseStringList } = require('../utils/helpers');

/**
 * Create a new project with Base64 image.
 * POST /api/projects
 */
const createProject = async (req, res, next) => {
  try {
    const imageDataUrl = req.file
      ? fileToBase64DataUrl(req.file)
      : (req.body.image || '').trim();

    if (!imageDataUrl) {
      res.status(400);
      throw new Error('Project image is required (upload image file or Base64 string)');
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
      image: imageDataUrl,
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
 * Update a project and optionally replace its Base64 image.
 * PUT /api/projects/:id
 */
const updateProject = async (req, res, next) => {
  try {
    const existing = await Project.findById(req.params.id);

    if (!existing) {
      res.status(404);
      throw new Error('Project not found');
    }

    const { title, description, category, tag, techStack, liveDemo, github, image } = req.body;

    if (title !== undefined) existing.title = title;
    if (description !== undefined) existing.description = description;
    if (category !== undefined) existing.category = category;
    if (tag !== undefined) existing.tag = tag;
    if (techStack !== undefined) existing.techStack = parseStringList(techStack);
    if (liveDemo !== undefined) existing.liveDemo = liveDemo;
    if (github !== undefined) existing.github = github;
    if (req.file) {
      existing.image = fileToBase64DataUrl(req.file);
    } else if (image !== undefined && image.trim()) {
      existing.image = image.trim();
    }

    const updated = await existing.save();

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
 * Delete a project by ID.
 * DELETE /api/projects/:id
 */
const deleteProject = async (req, res, next) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Project not found');
    }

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
