import express from 'express';
import Service from '../models/Service.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Add service
router.post('/services', authenticate, authorize('professional'), async (req, res) => {
  try {
    const { name, rate, description, category, tags } = req.body;

    const service = new Service({
      userId: req.user.id,
      name,
      rate,
      description,
      category,
      tags: tags || []
    });

    await service.save();
    res.status(201).json({ message: 'Service added', service });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get my services
router.get('/services', authenticate, async (req, res) => {
  try {
    const services = await Service.find({ userId: req.user.id });
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update service
router.put('/services/:id', authenticate, async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(service);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete service
router.delete('/services/:id', authenticate, async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stats
router.get('/stats', authenticate, async (req, res) => {
  try {
    const serviceCount = await Service.countDocuments({ userId: req.user.id });
    res.json({ activeServices: serviceCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
