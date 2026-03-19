const express = require("express");
const app = express();
const mongoose = require('mongoose');
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const cookieParser = require('cookie-parser');

require('dotenv').config();

// Middleware
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "/public")));
app.engine("ejs", ejsMate);

// Database Connection
async function main() { 
     await mongoose.connect('mongodb://127.0.0.1:27017/smart-women-safety');
}

main()
.then(() => {
    console.log("✓ MongoDB connected");
})
.catch((err) => {
    console.error("✗ MongoDB connection error:", err);
});

// Routes
const authRoutes = require('./routes/auth');
const sosRoutes = require('./routes/sos');
const contactRoutes = require('./routes/contacts');
const settingsRoutes = require('./routes/settings');
const aiRoutes = require('./routes/ai');
const chatRoutes = require('./routes/chat');

app.use('/api/auth', authRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/chat', chatRoutes);

// View routes (redirect to dashboard if authenticated)
app.get('/', (req, res) => {
    const token = req.cookies.token;
    if (token) {
        res.redirect('/dashboard');
    } else {
        res.redirect('/login');
    }
});

app.get('/login', (req, res) => {
    res.render('pages/login');
});

app.get('/register', (req, res) => {
    res.render('pages/register');
});

app.get('/dashboard', (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.redirect('/login');
    }
    res.render('pages/dashboard', { title: 'Dashboard' });
});

app.get('/contacts', (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.redirect('/login');
    }
    res.render('pages/contacts', { title: 'Trusted Contacts' });
});

app.get('/settings', (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.redirect('/login');
    }
    res.render('pages/settings', { title: 'Settings' });
});

app.get('/history', (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.redirect('/login');
    }
    res.render('pages/history', { title: 'Alert History' });
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
});