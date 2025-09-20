const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    phone: String,
    gender: String,
    country: String,
    state: String,
    password: String,
    userType: String
});
module.exports = mongoose.model('User', userSchema);
