const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const User = require('../models/User');

// Create a new session
router.post('/create', async (req, res) => {
  try {
    const { sportId, createdBy, venue, date, additionalPlayersNeeded, teamMembers } = req.body;

    if (!sportId || !createdBy || !date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newSession = new Session({
      sport: sportId,
      createdBy,
      venue,
      date,
      additionalPlayersNeeded: additionalPlayersNeeded || 0,
      players: [createdBy],
      teamMemberNames: teamMembers || [],
      canceled: false
    });

    await newSession.save();
    res.status(201).json({ message: "Session created successfully", session: newSession });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all sessions
router.get('/', async (req, res) => {
  try {
    const sessions = await Session.find()
      .populate('sport', 'name')
      .populate('players', 'name email')
      .populate('createdBy', 'name email');
    res.json(sessions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Join a session
// Join a session
router.post('/join', async (req, res) => {
  try {
    const { sessionId, userId } = req.body;
    const session = await Session.findById(sessionId);

    if (!session) return res.status(404).json({ message: "Session not found" });
    if (session.canceled) return res.status(400).json({ message: "Cannot join a canceled session" });
    if (session.players.some(p => p.toString() === userId)) return res.status(400).json({ message: "Already joined" });

    // Check for conflicting sessions
    const userSessions = await Session.find({
      players: userId,
      date: session.date,
      canceled: false
    });

    if (userSessions.length > 0) {
      return res.status(400).json({ message: "You are already booked in another session at this time" });
    }

    session.players.push(userId);
    session.additionalPlayersNeeded = Math.max(0, session.additionalPlayersNeeded - 1);

    await session.save();
    await session.populate('players', 'name email').execPopulate();

    res.json({ message: "Joined session successfully", session });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Cancel a session
router.post('/cancel', async (req, res) => {
  try {
    const { sessionId, userId, reason } = req.body;
    const session = await Session.findById(sessionId);

    if (!session) return res.status(404).json({ message: "Session not found" });
    if (session.createdBy.toString() !== userId) return res.status(403).json({ message: "Not authorized" });

    session.canceled = true;
    session.cancelReason = reason;
    await session.save();

    res.json({ message: "Session canceled successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get reports for admin
router.get('/reports', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {};
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const sessions = await Session.find(filter).populate('sport', 'name');

    // Count sessions per sport
    const sportCount = {};
    sessions.forEach(session => {
      const sportName = session.sport ? session.sport.name : 'Unknown';
      sportCount[sportName] = (sportCount[sportName] || 0) + 1;
    });

    res.json({
      totalSessions: sessions.length,
      sessionsPerSport: sportCount
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
