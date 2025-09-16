const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const { protect, authorize } = require('../middleware/auth');

// @desc    Get all reports (optionally filter by status)
// @route   GET /api/admin/reports
// @access  Private/Admin
router.get('/reports', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.query; // optional filter: pending, approved, rejected, in-progress
    const query = status ? { status } : {};

    const reports = await Report.find(query)
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @desc    Get a single report by ID
// @route   GET /api/admin/reports/:id
// @access  Private/Admin
router.get('/reports/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reporter', 'name email');

    if (!report) {
      return res.status(404).json({ msg: 'Report not found' });
    }

    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @desc    Update report status (approve/reject/in-progress)
// @route   PUT /api/admin/reports/:id/status
// @access  Private/Admin
router.put('/reports/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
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

    if (status === 'rejected' && rejectionReason) {
      report.rejectionReason = rejectionReason;
    }

    await report.save();
    await report.populate('reporter', 'name email');

    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
