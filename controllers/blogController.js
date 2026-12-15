const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const { removeUploadedFile } = require('../middleware/uploadMiddleware');
const {
  parseStringList,
  slugify,
  calculateReadTime,
  buildExcerpt,
} = require('../utils/helpers');

/**
 * Generate a unique URL slug from input text or title.
 */
async function generateUniqueSlug(rawSlug, title, excludeId = null) {
  const base = slugify(rawSlug || title) || `blog-${Date.now()}`;
  let candidate = base;
  let counter = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };

    const exists = await Blog.exists(query);
    if (!exists) return candidate;

    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

/**
 * Build a Mongoose filter allowing lookup by slug or ObjectId.
 */
function buildIdentifierFilter(slugOrId) {
  if (mongoose.Types.ObjectId.isValid(slugOrId)) {
    return { $or: [{ slug: slugOrId.toLowerCase() }, { _id: slugOrId }] };
  }
  return { slug: slugOrId.toLowerCase() };
}

/**
 * Create a new blog post with auto/custom slug and optional cover image upload.
 * POST /api/blogs
 */
const createBlog = async (req, res, next) => {
  try {
    const {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      category,
      tags,
      author,
      readTime,
      externalLink,
      status,
    } = req.body;

    const finalSlug = slug
      ? slugify(slug)
      : await generateUniqueSlug('', title);

    if (!finalSlug) {
      res.status(400);
      throw new Error('Could not generate a valid slug from title');
    }

    const finalCoverImage = req.file
      ? `/uploads/${req.file.filename}`
      : (coverImage || '').trim();

    const blog = await Blog.create({
      title,
      slug: finalSlug,
      excerpt: excerpt && excerpt.trim() ? excerpt.trim() : buildExcerpt(content),
      content,
      coverImage: finalCoverImage,
      category: category || 'General',
      tags: parseStringList(tags),
      author: author || 'Vivek Chaurasiya',
      readTime: readTime || calculateReadTime(content),
      externalLink: externalLink || '',
      status: status || 'published',
      publishedAt: status === 'draft' ? null : new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      blogUrl: `/blog/${blog.slug}`,
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List blogs with filtering (status, category, tag, search) and pagination.
 * GET /api/blogs
 */
const getBlogs = async (req, res, next) => {
  try {
    const { status, category, tag, search } = req.query;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = new RegExp(`^${category}$`, 'i');
    if (tag) filter.tags = { $in: [new RegExp(`^${tag}$`, 'i')] };
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
    }

    const total = await Blog.countDocuments(filter);
    const blogs = await Blog.find(filter)
      .select('-content')
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: blogs.length,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      data: blogs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get full blog post by slug (or ID) and increment views.
 * GET /api/blogs/:slug
 */
const getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      buildIdentifierFilter(req.params.slug),
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!blog) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    res.status(200).json({
      success: true,
      blogUrl: `/blog/${blog.slug}`,
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a blog post by slug (or ID) and optionally replace cover image.
 * PUT /api/blogs/:slug
 */
const updateBlog = async (req, res, next) => {
  try {
    const existing = await Blog.findOne(buildIdentifierFilter(req.params.slug));

    if (!existing) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    const {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      category,
      tags,
      author,
      readTime,
      externalLink,
      status,
    } = req.body;

    const oldCoverImage = existing.coverImage;

    if (title !== undefined) existing.title = title;
    if (slug !== undefined) {
      const cleaned = slugify(slug);
      if (!cleaned) {
        res.status(400);
        throw new Error('Invalid slug');
      }
      existing.slug = cleaned;
    }
    if (content !== undefined) {
      existing.content = content;
      if (readTime === undefined) existing.readTime = calculateReadTime(content);
      if (excerpt === undefined && !existing.excerpt) {
        existing.excerpt = buildExcerpt(content);
      }
    }
    if (excerpt !== undefined) existing.excerpt = excerpt;
    if (category !== undefined) existing.category = category;
    if (tags !== undefined) existing.tags = parseStringList(tags);
    if (author !== undefined) existing.author = author;
    if (readTime !== undefined) existing.readTime = readTime;
    if (externalLink !== undefined) existing.externalLink = externalLink;
    if (status !== undefined) {
      existing.status = status;
      if (status === 'published' && !existing.publishedAt) {
        existing.publishedAt = new Date();
      }
    }

    if (req.file) {
      existing.coverImage = `/uploads/${req.file.filename}`;
    } else if (coverImage !== undefined) {
      existing.coverImage = coverImage;
    }

    const updated = await existing.save();

    if (req.file && oldCoverImage && oldCoverImage !== updated.coverImage) {
      removeUploadedFile(oldCoverImage);
    }

    res.status(200).json({
      success: true,
      message: 'Blog updated successfully',
      blogUrl: `/blog/${updated.slug}`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a blog post by slug (or ID) and remove its local cover image.
 * DELETE /api/blogs/:slug
 */
const deleteBlog = async (req, res, next) => {
  try {
    const deleted = await Blog.findOneAndDelete(
      buildIdentifierFilter(req.params.slug)
    );

    if (!deleted) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    removeUploadedFile(deleted.coverImage);

    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBlog,
  getBlogs,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
};
