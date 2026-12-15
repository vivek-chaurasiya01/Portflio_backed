const DemoBooking = require('../models/DemoBooking');
const { sendDemoBookingEmail } = require('../utils/sendEmail');

/**
 * Book a demo and send an email notification to the owner.
 * POST /api/demos
 */
const createDemoBooking = async (req, res, next) => {
  try {
    const { name, email, phone, mobile, message } = req.body;

    const contactPhone = (phone || mobile || '').trim();
    if (!contactPhone) {
      res.status(400);
      throw new Error('Missing required field(s): phone');
    }

    const booking = await DemoBooking.create({
      name,
      email,
      phone: contactPhone,
      message,
    });

    const mailResult = await sendDemoBookingEmail(booking);
    if (mailResult.sent) {
      booking.emailNotificationSent = true;
      await booking.save();
    }

    res.status(201).json({
      success: true,
      message: mailResult.sent
        ? 'Demo booked successfully and notification email sent!'
        : 'Demo booked successfully (email notification pending SMTP setup)',
      emailSent: mailResult.sent,
      ...(mailResult.reason && { emailNote: mailResult.reason }),
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all demo bookings sorted by newest first.
 * GET /api/demos
 */
const getDemoBookings = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const demos = await DemoBooking.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: demos.length,
      data: demos,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update demo booking status.
 * PATCH /api/demos/:id
 */
const updateDemoStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const updated = await DemoBooking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      res.status(404);
      throw new Error('Demo booking not found');
    }

    res.status(200).json({
      success: true,
      message: 'Demo booking status updated',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a demo booking by ID.
 * DELETE /api/demos/:id
 */
const deleteDemoBooking = async (req, res, next) => {
  try {
    const deleted = await DemoBooking.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Demo booking not found');
    }

    res.status(200).json({
      success: true,
      message: 'Demo booking deleted',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDemoBooking,
  getDemoBookings,
  updateDemoStatus,
  deleteDemoBooking,
};
