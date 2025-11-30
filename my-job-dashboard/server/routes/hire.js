import express from 'express';
import Hire from '../models/Hire.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Create hire request
router.post('/', authenticate, async (req, res) => {
  try {
    const { professionalId, serviceId, duration, durationType, startDate, description, estimatedCost } = req.body;

    const hire = new Hire({
      clientId: req.user.id,
      professionalId,
      serviceId,
      duration,
      durationType,
      startDate,
      description,
      estimatedCost
    });

    await hire.save();
    res.status(201).json({ message: 'Hire request sent', hire });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get my hire requests
router.get('/requests', authenticate, async (req, res) => {
  try {
    const hires = await Hire.find({ clientId: req.user.id })
      .populate('professionalId', 'name email hourlyRate')
      .populate('serviceId', 'name rate');
    res.json(hires);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get hire requests for professional
router.get('/received', authenticate, async (req, res) => {
  try {
    const hires = await Hire.find({ professionalId: req.user.id })
      .populate('clientId', 'name email')
      .populate('serviceId', 'name rate');
    res.json(hires);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Accept hire
router.patch('/:id/accept', authenticate, async (req, res) => {
  try {
    const hire = await Hire.findByIdAndUpdate(
      req.params.id,
      { status: 'accepted' },
      { new: true }
    );
    res.json({ message: 'Hire accepted', hire });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel hire
router.patch('/:id/cancel', authenticate, async (req, res) => {
  try {
    const hire = await Hire.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    );
    res.json({ message: 'Hire cancelled', hire });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
