const Contact = require('../models/Contact');
const Service = require('../models/Service');
const Blog = require('../models/Blog');
const DemoBooking = require('../models/DemoBooking');
const Project = require('../models/Project');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Build an ordered list of the last `monthCount` month keys (YYYY-MM) + labels.
 */
function getRecentMonthBuckets(monthCount = 6) {
  const now = new Date();
  const buckets = [];

  for (let i = monthCount - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${MONTH_NAMES[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    buckets.push({ key, label, start: d });
  }

  return buckets;
}

/**
 * Aggregate monthly counts per model from a start date.
 */
async function aggregateMonthlyCounts(Model, sinceDate, dateMatch = {}) {
  const rows = await Model.aggregate([
    { $match: { ...dateMatch, createdAt: { $gte: sinceDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
  ]);

  const map = new Map();
  for (const row of rows) {
    map.set(row._id, row.count);
  }
  return map;
}

/**
 * Group documents by a string field for pie/column charts.
 */
async function groupByField(Model, field, fallbackLabel = 'Other', dateFilter = {}) {
  const rows = await Model.aggregate([
    ...(Object.keys(dateFilter).length ? [{ $match: dateFilter }] : []),
    {
      $group: {
        _id: { $ifNull: [`$${field}`, fallbackLabel] },
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  return rows.map((row) => ({
    name: row._id || fallbackLabel,
    y: row.count,
  }));
}

/**
 * Dashboard summary metrics & Highcharts series.
 * GET /api/dashboard/summary
 */
const getDashboardSummary = async (req, res, next) => {
  try {
    const monthBuckets = getRecentMonthBuckets(6);
    const sinceDate = monthBuckets[0].start;

    const [
      totalContacts,
      newContacts,
      totalServices,
      totalProjects,
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      blogViewsAgg,
      totalDemos,
      pendingDemos,
      confirmedDemos,
      contactsByMonth,
      demosByMonth,
      blogsByMonth,
      blogsByCategory,
      demosByStatus,
      contactsByStatus,
      projectsByCategory,
      topBlogs,
      recentContacts,
      recentDemos,
      recentBlogs,
    ] = await Promise.all([
      Contact.countDocuments(),
      Contact.countDocuments({ status: 'new' }),
      Service.countDocuments(),
      Project.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ status: 'published' }),
      Blog.countDocuments({ status: 'draft' }),
      Blog.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
      DemoBooking.countDocuments(),
      DemoBooking.countDocuments({ status: 'pending' }),
      DemoBooking.countDocuments({ status: 'confirmed' }),
      aggregateMonthlyCounts(Contact, sinceDate),
      aggregateMonthlyCounts(DemoBooking, sinceDate),
      aggregateMonthlyCounts(Blog, sinceDate),
      groupByField(Blog, 'category', 'General'),
      groupByField(DemoBooking, 'status', 'pending'),
      groupByField(Contact, 'status', 'new'),
      groupByField(Project, 'category', 'Website'),
      Blog.find().select('title slug views category status createdAt').sort({ views: -1, createdAt: -1 }).limit(6),
      Contact.find().select('name email subject status createdAt').sort({ createdAt: -1 }).limit(5),
      DemoBooking.find().select('name email phone status emailNotificationSent createdAt').sort({ createdAt: -1 }).limit(5),
      Blog.find().select('title slug category status views createdAt').sort({ createdAt: -1 }).limit(5),
    ]);

    const totalBlogViews = blogViewsAgg[0]?.totalViews || 0;

    const monthlyTrend = {
      categories: monthBuckets.map((b) => b.label),
      series: [
        {
          name: 'Contacts',
          data: monthBuckets.map((b) => contactsByMonth.get(b.key) || 0),
        },
        {
          name: 'Demo Bookings',
          data: monthBuckets.map((b) => demosByMonth.get(b.key) || 0),
        },
        {
          name: 'Blogs Created',
          data: monthBuckets.map((b) => blogsByMonth.get(b.key) || 0),
        },
      ],
    };

    res.status(200).json({
      success: true,
      data: {
        totals: {
          totalContacts,
          newContacts,
          totalServices,
          totalProjects,
          totalBlogs,
          publishedBlogs,
          draftBlogs,
          totalBlogViews,
          totalDemos,
          pendingDemos,
          confirmedDemos,
        },
        charts: {
          monthlyTrend,
          blogsByCategory,
          demosByStatus,
          contactsByStatus,
          projectsByCategory,
          topBlogs: topBlogs.map((b) => ({
            title: b.title,
            slug: b.slug,
            views: b.views || 0,
            category: b.category,
          })),
        },
        recent: {
          contacts: recentContacts,
          demos: recentDemos,
          blogs: recentBlogs,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reports endpoint with optional date range filtering.
 * GET /api/dashboard/reports?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */
const getReports = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = {};

    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) {
        dateFilter.createdAt.$gte = new Date(`${startDate}T00:00:00.000Z`);
      }
      if (endDate) {
        dateFilter.createdAt.$lte = new Date(`${endDate}T23:59:59.999Z`);
      }
    }

    const [
      contacts,
      demos,
      blogs,
      services,
      projects,
      demosByStatus,
      contactsByStatus,
      blogsByCategory,
    ] = await Promise.all([
      Contact.find(dateFilter).sort({ createdAt: -1 }),
      DemoBooking.find(dateFilter).sort({ createdAt: -1 }),
      Blog.find(dateFilter).select('-content').sort({ createdAt: -1 }),
      Service.find(dateFilter).sort({ serviceNumber: 1, createdAt: -1 }),
      Project.find(dateFilter).sort({ createdAt: -1 }),
      groupByField(DemoBooking, 'status', 'pending', dateFilter),
      groupByField(Contact, 'status', 'new', dateFilter),
      groupByField(Blog, 'category', 'General', dateFilter),
    ]);

    const totalBlogViews = blogs.reduce((acc, item) => acc + (item.views || 0), 0);
    const confirmedOrCompletedDemos = demos.filter(
      (d) => d.status === 'confirmed' || d.status === 'completed'
    ).length;
    const demoConversionRate = demos.length
      ? Math.round((confirmedOrCompletedDemos / demos.length) * 100)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        filters: {
          startDate: startDate || null,
          endDate: endDate || null,
        },
        metrics: {
          contactsCount: contacts.length,
          demosCount: demos.length,
          blogsCount: blogs.length,
          servicesCount: services.length,
          projectsCount: projects.length,
          totalBlogViews,
          demoConversionRate,
        },
        charts: {
          moduleDistribution: [
            { name: 'Contacts', y: contacts.length },
            { name: 'Book Demos', y: demos.length },
            { name: 'Blogs', y: blogs.length },
            { name: 'Services', y: services.length },
            { name: 'Projects', y: projects.length },
          ],
          demosByStatus,
          contactsByStatus,
          blogsByCategory,
        },
        records: {
          contacts,
          demos,
          blogs,
          services,
          projects,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary, getReports };
