const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  sport: { type: mongoose.Schema.Types.ObjectId, ref: 'Sport', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  venue: { type: String, required: true },
  date: { type: Date, required: true },
  additionalPlayersNeeded: { type: Number, default: 0 },
  players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  canceled: { type: Boolean, default: false },
  cancelReason: { type: String }
});

module.exports = mongoose.model('Session', sessionSchema);
