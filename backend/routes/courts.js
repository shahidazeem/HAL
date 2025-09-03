const express = require('express');
const router = express.Router();
const Court = require('../models/Court');
const { authenticateToken } = require('../middleware/auth');

// Get all courts
router.get('/', async (req, res) => {
  try {
    const { city, type } = req.query;
    let filter = { isActive: true };

    if (city) {
      filter.cityId = city;
    }
    if (type) {
      filter.type = type;
    }

    const courts = await Court.find(filter)
      .populate('cityId', 'name province')
      .sort({ name: 1 });
    
    res.json({
      success: true,
      data: courts
    });
  } catch (error) {
    console.error('Error fetching courts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courts'
    });
  }
});

// Get court by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const court = await Court.findById(id)
      .populate('cityId', 'name province country');

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Court not found'
      });
    }

    res.json({
      success: true,
      data: court
    });
  } catch (error) {
    console.error('Error fetching court:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching court'
    });
  }
});

// Get courts by city
router.get('/city/:cityId', async (req, res) => {
  try {
    const { cityId } = req.params;
    const courts = await Court.find({ 
      cityId: cityId,
      isActive: true 
    })
      .populate('cityId', 'name province')
      .sort({ name: 1 });
    
    res.json({
      success: true,
      data: courts
    });
  } catch (error) {
    console.error('Error fetching courts by city:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courts'
    });
  }
});

// Get court types
router.get('/types/list', async (req, res) => {
  try {
    const types = await Court.distinct('type', { isActive: true });
    
    res.json({
      success: true,
      data: types
    });
  } catch (error) {
    console.error('Error fetching court types:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching court types'
    });
  }
});

// Admin routes - Create court
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    const { name, type, city, address, contactInfo } = req.body;

    // Check if court already exists
    const existingCourt = await Court.findOne({ 
      name: name.toLowerCase(),
      city: city
    });

    if (existingCourt) {
      return res.status(400).json({
        success: false,
        message: 'Court already exists in this city'
      });
    }

    const court = new Court({
      name,
      type,
      city,
      address,
      contactInfo,
      isActive: true
    });

    await court.save();
    await court.populate('city', 'name province country');

    res.status(201).json({
      success: true,
      message: 'Court created successfully',
      data: court
    });
  } catch (error) {
    console.error('Error creating court:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating court'
    });
  }
});

// Admin routes - Update court
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    const { id } = req.params;
    const { name, type, city, address, contactInfo, isActive } = req.body;

    const court = await Court.findByIdAndUpdate(
      id,
      { name, type, city, address, contactInfo, isActive },
      { new: true, runValidators: true }
    ).populate('city', 'name province country');

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Court not found'
      });
    }

    res.json({
      success: true,
      message: 'Court updated successfully',
      data: court
    });
  } catch (error) {
    console.error('Error updating court:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating court'
    });
  }
});

// Admin routes - Delete court
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    const { id } = req.params;

    const court = await Court.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!court) {
      return res.status(404).json({
        success: false,
        message: 'Court not found'
      });
    }

    res.json({
      success: true,
      message: 'Court deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting court:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting court'
    });
  }
});

module.exports = router;

