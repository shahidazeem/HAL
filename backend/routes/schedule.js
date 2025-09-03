const express = require('express');
const router = express.Router();
const Hearing = require('../models/Hearing');
const Case = require('../models/Case');
const { authenticateToken } = require('../middleware/auth');

// Get lawyer's schedule
router.get('/lawyer', authenticateToken, async (req, res) => {
  try {
    const { date, month, year } = req.query;
    const lawyerId = req.user.userId;

    // Check if user is a lawyer
    if (req.user.role !== 'lawyer') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Lawyer only.'
      });
    }

    let dateFilter = {};
    
    if (date) {
      // Get schedule for specific date
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      dateFilter = {
        date: {
          $gte: startDate,
          $lt: endDate
        }
      };
    } else if (month && year) {
      // Get schedule for specific month
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      
      dateFilter = {
        date: {
          $gte: startDate,
          $lt: endDate
        }
      };
    }

    const hearings = await Hearing.find({
      lawyer: lawyerId,
      ...dateFilter
    })
      .populate({
        path: 'case',
        select: 'title caseNumber client',
        populate: {
          path: 'client',
          select: 'fullName email phone'
        }
      })
      .populate('court', 'name type address')
      .sort({ date: 1, time: 1 });

    res.json({
      success: true,
      data: hearings
    });
  } catch (error) {
    console.error('Error fetching lawyer schedule:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching schedule'
    });
  }
});

// Get client's schedule
router.get('/client', authenticateToken, async (req, res) => {
  try {
    const { date, month, year } = req.query;
    const clientId = req.user.userId;

    // Check if user is a client
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Client only.'
      });
    }

    let dateFilter = {};
    
    if (date) {
      // Get schedule for specific date
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      dateFilter = {
        date: {
          $gte: startDate,
          $lt: endDate
        }
      };
    } else if (month && year) {
      // Get schedule for specific month
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      
      dateFilter = {
        date: {
          $gte: startDate,
          $lt: endDate
        }
      };
    }

    // Find cases where user is the client
    const cases = await Case.find({ client: clientId }).select('_id');
    const caseIds = cases.map(c => c._id);

    const hearings = await Hearing.find({
      case: { $in: caseIds },
      ...dateFilter
    })
      .populate({
        path: 'case',
        select: 'title caseNumber',
      })
      .populate('lawyer', 'fullName email phone specialization')
      .populate('court', 'name type address')
      .sort({ date: 1, time: 1 });

    res.json({
      success: true,
      data: hearings
    });
  } catch (error) {
    console.error('Error fetching client schedule:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching schedule'
    });
  }
});

// Get upcoming hearings (next 7 days)
router.get('/upcoming', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const userRole = req.user.role;

    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    let filter = {
      date: {
        $gte: today,
        $lte: nextWeek
      }
    };

    if (userRole === 'lawyer') {
      filter.lawyer = userId;
    } else if (userRole === 'client') {
      // Find cases where user is the client
      const cases = await Case.find({ client: userId }).select('_id');
      const caseIds = cases.map(c => c._id);
      filter.case = { $in: caseIds };
    }

    const hearings = await Hearing.find(filter)
      .populate({
        path: 'case',
        select: 'title caseNumber client',
        populate: {
          path: 'client',
          select: 'fullName email phone'
        }
      })
      .populate('lawyer', 'fullName email phone specialization')
      .populate('court', 'name type address')
      .sort({ date: 1, time: 1 })
      .limit(10);

    res.json({
      success: true,
      data: hearings
    });
  } catch (error) {
    console.error('Error fetching upcoming hearings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching upcoming hearings'
    });
  }
});

// Create a new hearing (lawyer only)
router.post('/hearing', authenticateToken, async (req, res) => {
  try {
    const lawyerId = req.user.userId;
    
    // Check if user is a lawyer
    if (req.user.role !== 'lawyer') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Lawyer only.'
      });
    }

    const { caseId, date, time, court, type, description } = req.body;

    // Verify the case belongs to this lawyer
    const caseData = await Case.findOne({ 
      _id: caseId, 
      lawyer: lawyerId 
    });

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: 'Case not found or access denied'
      });
    }

    // Check for scheduling conflicts
    const conflictingHearing = await Hearing.findOne({
      lawyer: lawyerId,
      date: new Date(date),
      time: time
    });

    if (conflictingHearing) {
      return res.status(400).json({
        success: false,
        message: 'You have another hearing scheduled at this time'
      });
    }

    const hearing = new Hearing({
      case: caseId,
      lawyer: lawyerId,
      date: new Date(date),
      time,
      court,
      type,
      description,
      status: 'scheduled'
    });

    await hearing.save();
    await hearing.populate([
      {
        path: 'case',
        select: 'title caseNumber client',
        populate: {
          path: 'client',
          select: 'fullName email phone'
        }
      },
      { path: 'court', select: 'name type address' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Hearing scheduled successfully',
      data: hearing
    });
  } catch (error) {
    console.error('Error creating hearing:', error);
    res.status(500).json({
      success: false,
      message: 'Error scheduling hearing'
    });
  }
});

// Update hearing
router.put('/hearing/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const lawyerId = req.user.userId;

    // Check if user is a lawyer
    if (req.user.role !== 'lawyer') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Lawyer only.'
      });
    }

    const hearing = await Hearing.findOne({ 
      _id: id, 
      lawyer: lawyerId 
    });

    if (!hearing) {
      return res.status(404).json({
        success: false,
        message: 'Hearing not found or access denied'
      });
    }

    const { date, time, court, type, description, status } = req.body;

    // Check for scheduling conflicts if date/time is being changed
    if (date && time && (date !== hearing.date || time !== hearing.time)) {
      const conflictingHearing = await Hearing.findOne({
        _id: { $ne: id },
        lawyer: lawyerId,
        date: new Date(date),
        time: time
      });

      if (conflictingHearing) {
        return res.status(400).json({
          success: false,
          message: 'You have another hearing scheduled at this time'
        });
      }
    }

    const updatedHearing = await Hearing.findByIdAndUpdate(
      id,
      {
        ...(date && { date: new Date(date) }),
        ...(time && { time }),
        ...(court && { court }),
        ...(type && { type }),
        ...(description && { description }),
        ...(status && { status })
      },
      { new: true, runValidators: true }
    ).populate([
      {
        path: 'case',
        select: 'title caseNumber client',
        populate: {
          path: 'client',
          select: 'fullName email phone'
        }
      },
      { path: 'court', select: 'name type address' }
    ]);

    res.json({
      success: true,
      message: 'Hearing updated successfully',
      data: updatedHearing
    });
  } catch (error) {
    console.error('Error updating hearing:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating hearing'
    });
  }
});

// Delete hearing
router.delete('/hearing/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const lawyerId = req.user.userId;

    // Check if user is a lawyer
    if (req.user.role !== 'lawyer') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Lawyer only.'
      });
    }

    const hearing = await Hearing.findOne({ 
      _id: id, 
      lawyer: lawyerId 
    });

    if (!hearing) {
      return res.status(404).json({
        success: false,
        message: 'Hearing not found or access denied'
      });
    }

    await Hearing.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Hearing deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting hearing:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting hearing'
    });
  }
});

module.exports = router;

