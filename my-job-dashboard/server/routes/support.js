import express from 'express';
import Ticket from '../models/Ticket.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Create ticket
router.post('/tickets', authenticate, async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    const ticket = new Ticket({
      userId: req.user.id,
      title,
      description,
      priority: priority || 'medium'
    });

    await ticket.save();
    res.status(201).json({ message: 'Ticket created', ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all tickets (support only)
router.get('/tickets', authenticate, authorize('support', 'admin'), async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate('userId', 'name email')
      .populate('messages.sender', 'name');
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add message to ticket
router.post('/tickets/:id/messages', authenticate, async (req, res) => {
  try {
    const { text } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    ticket.messages.push({
      sender: req.user.id,
      text
    });

    await ticket.save();
    res.json({ message: 'Message added', ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Resolve ticket
router.patch('/tickets/:id/resolve', authenticate, authorize('support', 'admin'), async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );
    res.json({ message: 'Ticket resolved', ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get support stats
router.get('/stats', authenticate, authorize('support', 'admin'), async (req, res) => {
  try {
    const openTickets = await Ticket.countDocuments({ status: 'open' });
    const inProgress = await Ticket.countDocuments({ status: 'in-progress' });
    const resolved = await Ticket.countDocuments({ status: 'resolved' });

    res.json({ openTickets, inProgress, resolved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
