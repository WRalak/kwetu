const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const emailService = require('../services/emailService');
const smsService = require('../services/smsService');

class BookingController {
  async createBooking(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false,
          errors: errors.array() 
        });
      }

      const { propertyId, date, time, message } = req.body;
      const tenantId = req.user.id;

      const property = await Property.findById(propertyId)
        .populate('owner', 'profile email phone')
        .populate('agent', 'profile email phone');

      if (!property) {
        return res.status(404).json({
          success: false,
          message: 'Property not found'
        });
      }

      if (property.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Property is not available for viewing'
        });
      }

      const booking = new Booking({
        property: propertyId,
        tenant: tenantId,
        landlord: property.owner._id,
        agent: property.agent,
        date: new Date(date),
        time,
        message,
        status: 'pending'
      });

      await booking.save();
      await booking.populate('tenant', 'profile email phone');
      await booking.populate('property');

      const landlord = await User.findById(property.owner._id);
      if (landlord.settings.notifications.email) {
        await emailService.sendBookingNotification(landlord.email, booking);
      }
      if (landlord.settings.notifications.sms && landlord.profile.phone) {
        await smsService.sendBookingNotification(landlord.profile.phone, booking);
      }

      if (property.agent) {
        const agent = await User.findById(property.agent._id);
        if (agent.settings.notifications.email) {
          await emailService.sendBookingNotification(agent.email, booking);
        }
      }

      res.status(201).json({
        success: true,
        booking
      });
    } catch (error) {
      console.error('Create booking error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async getBookings(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const userId = req.user.id;
      const userRole = req.user.role;

      let query = {};
      
      if (userRole === 'tenant') {
        query.tenant = userId;
      } else if (userRole === 'landlord') {
        query.landlord = userId;
      } else if (userRole === 'agent') {
        query.agent = userId;
      }

      if (status) {
        query.status = status;
      }

      const bookings = await Booking.find(query)
        .populate('property')
        .populate('tenant', 'profile email phone')
        .populate('landlord', 'profile email phone')
        .populate('agent', 'profile email phone')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 });

      const total = await Booking.countDocuments(query);

      res.json({
        success: true,
        bookings,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Get bookings error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async updateBookingStatus(req, res) {
    try {
      const { bookingId } = req.params;
      const { status } = req.body;

      const booking = await Booking.findById(bookingId)
        .populate('property')
        .populate('tenant', 'profile email phone')
        .populate('landlord', 'profile email phone');

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found'
        });
      }

      if (
        booking.landlord._id.toString() !== req.user.id &&
        booking.agent?.toString() !== req.user.id &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this booking'
        });
      }

      booking.status = status;
      await booking.save();

      if (booking.tenant.settings.notifications.email) {
        await emailService.sendBookingStatusUpdate(booking.tenant.email, booking);
      }

      res.json({
        success: true,
        message: 'Booking status updated successfully',
        booking
      });
    } catch (error) {
      console.error('Update booking status error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  async getBookingStats(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;

      let matchStage = {};
      
      if (userRole === 'landlord') {
        matchStage.landlord = userId;
      } else if (userRole === 'agent') {
        matchStage.agent = userId;
      } else if (userRole === 'tenant') {
        matchStage.tenant = userId;
      }

      const stats = await Booking.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const total = await Booking.countDocuments(matchStage);

      const statsObject = {
        total,
        pending: 0,
        confirmed: 0,
        completed: 0,
        cancelled: 0
      };

      stats.forEach(stat => {
        statsObject[stat._id] = stat.count;
      });

      res.json({
        success: true,
        stats: statsObject
      });
    } catch (error) {
      console.error('Get booking stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = new BookingController();