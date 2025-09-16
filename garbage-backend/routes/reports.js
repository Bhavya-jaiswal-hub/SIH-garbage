const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Report = require('../models/Report');
const { protect, authorize } = require('../middleware/auth');

// Configure multer for local storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.fieldname + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @desc    Create a new garbage report (User)
// @route   POST /api/reports
// @access  Private
router.post('/', protect, upload.single('photo'), async (req, res) => {
  try {
    const { address, lat, lng, description } = req.body;

    // Validate required fields
    if (!req.file || !address || !description) {
      return res.status(400).json({ msg: 'Photo, address, and description are required' });
    }

    const photoUrl = `/uploads/${req.file.filename}`;

    const report = new Report({
      reporter: req.user._id,
      photoUrl,
      location: {
        address,
        coordinates: {
          lat: lat ? Number(lat) : undefined,
          lng: lng ? Number(lng) : undefined
        }
      },
      description
    });

    await report.save();
    await report.populate('reporter', 'name email');

    res.status(201).json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @desc    Get reports by current logged-in user
// @route   GET /api/reports/my
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const reports = await Report.find({ reporter: req.user._id }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @desc    Get all reports (Admin)
// @route   GET /api/reports
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @desc    Update report status (Admin)
// @route   PUT /api/reports/:id/status
// @access  Private/Admin
router.put('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'approved', 'rejected', 'in-progress'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ msg: 'Invalid status value' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ msg: 'Report not found' });
    }

    report.status = status;
    report.approvedBy = req.user._id;
    await report.save();

    await report.populate('reporter', 'name email');

    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
