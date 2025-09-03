const express = require('express');
const router = express.Router();
const City = require('../models/City');
const { authenticateToken } = require('../middleware/auth');

// Get all cities
router.get('/', async (req, res) => {
  try {
    const cities = await City.find({ isActive: true })
      .select('name province country')
      .sort({ name: 1 });
    
    res.json({
      success: true,
      data: cities
    });
  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cities'
    });
  }
});

// Get cities by province
router.get('/province/:province', async (req, res) => {
  try {
    const { province } = req.params;
    const cities = await City.find({ 
      province: province,
      isActive: true 
    })
      .select('name province country')
      .sort({ name: 1 });
    
    res.json({
      success: true,
      data: cities
    });
  } catch (error) {
    console.error('Error fetching cities by province:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cities'
    });
  }
});

// Admin routes - Create city
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    const { name, province, country } = req.body;

    // Check if city already exists
    const existingCity = await City.findOne({ 
      name: name.toLowerCase(),
      province: province.toLowerCase()
    });

    if (existingCity) {
      return res.status(400).json({
        success: false,
        message: 'City already exists in this province'
      });
    }

    const city = new City({
      name,
      province,
      country,
      isActive: true
    });

    await city.save();

    res.status(201).json({
      success: true,
      message: 'City created successfully',
      data: city
    });
  } catch (error) {
    console.error('Error creating city:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating city'
    });
  }
});

// Admin routes - Update city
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
    const { name, province, country, isActive } = req.body;

    const city = await City.findByIdAndUpdate(
      id,
      { name, province, country, isActive },
      { new: true, runValidators: true }
    );

    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'City not found'
      });
    }

    res.json({
      success: true,
      message: 'City updated successfully',
      data: city
    });
  } catch (error) {
    console.error('Error updating city:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating city'
    });
  }
});

// Admin routes - Delete city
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

    const city = await City.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!city) {
      return res.status(404).json({
        success: false,
        message: 'City not found'
      });
    }

    res.json({
      success: true,
      message: 'City deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting city:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting city'
    });
  }
});

module.exports = router;

