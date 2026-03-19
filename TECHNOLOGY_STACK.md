# 🛡️ NIRBHAYA SHIELD - Complete Technology Stack

## 📊 Overview

This is a **full-stack AI-powered women safety system** built with modern technologies across multiple layers.

---

## 🎨 **FRONTEND TECHNOLOGIES**

### Core Web Technologies
- **HTML5** - Semantic markup, forms, media elements
- **CSS3** - Grid layout, Flexbox, animations, gradients, media queries
- **JavaScript (ES6+)** - Modern ES6 syntax, async/await, classes, arrow functions

### Web APIs Used
| API | Purpose |
|-----|---------|
| **Web Speech API** | Voice recognition for distress keyword detection |
| **Web Audio API** | Audio capture and processing |
| **Geolocation API** | Get user's real-time GPS location |
| **Service Workers** | Offline support, background sync, caching |
| **Notification API** | Push notifications (PWA) |
| **LocalStorage/SessionStorage** | Client-side data persistence |
| **Fetch API** | HTTP requests to backend |

### Frontend Libraries & Frameworks
| Library | Purpose | Version |
|---------|---------|---------|
| **Meyda.js** | Audio feature extraction (optional) | 5.4.0 |
| **SVG** | Scalable vector graphics for icons | HTML5 native |

### Frontend Architecture
- **MVC Pattern**: Separate concerns (Models, Views, Controllers)
- **Vanilla JavaScript**: No heavy frameworks, lightweight
- **PWA (Progressive Web App)**: Installable, works offline
- **Responsive Design**: Mobile-first approach
- **Accessibility**: WCAG compliant

### Frontend File Structure
```
public/
├── css/
│   └── main.css (1300+ lines, responsive design)
├── js/
│   ├── voice-detection.js (VoiceDetectionEngine class)
│   ├── dashboard.js (UI logic, SOS flow)
│   ├── contacts.js (Contact management)
│   ├── settings.js (User preferences)
│   ├── history.js (Alert history)
│   └── app.js (PWA initialization)
├── manifest.json (PWA metadata)
├── sw.js (Service Worker)
└── nirbhaya-shield.svg (Logo icon)

views/
├── pages/
│   ├── login.ejs
│   ├── register.ejs
│   ├── dashboard.ejs
│   ├── contacts.ejs
│   ├── settings.ejs
│   └── history.ejs
└── layout.ejs (Master template)
```

---

## ⚙️ **BACKEND TECHNOLOGIES**

### Runtime & Framework
- **Node.js** - JavaScript runtime (v16+)
- **Express.js** - Web application framework (v4.18.2)
  - Routing
  - Middleware support
  - Request/response handling
  - Error handling

### Database
- **MongoDB** - NoSQL document database
  - Collections: Users, TrustedContacts, AlertHistory, VoiceSettings
  - Atlas support (cloud) or local instance
- **Mongoose** - ODM (Object Data Modeling) for MongoDB (v7.0.3)
  - Schema validation
  - Model relationships
  - Query builder

### Authentication & Security
| Package | Purpose | Version |
|---------|---------|---------|
| **jsonwebtoken** | JWT token generation & validation | 9.0.0 |
| **bcryptjs** | Password hashing (10 salt rounds) | 2.4.3 |
| **express-jwt** | JWT middleware for Express | 8.4.1 |
| **cookie-parser** | Parse HTTP cookies | 1.4.7 |
| **cors** | Cross-Origin Resource Sharing | 2.8.5 |

### HTTP & Networking
| Package | Purpose | Version |
|---------|---------|---------|
| **method-override** | HTTP method override (PUT, DELETE) | 3.0.0 |
| **express-session** | Session management | 1.19.0 |
| **dotenv** | Environment variable management | 16.6.1 |

### View Engine
- **EJS** - Embedded JavaScript templating (v3.1.9)
- **ejs-mate** - Enhanced EJS with layouts (v4.0.0)

### Backend Architecture
```
app.js (Main server file)
├── models/ (Database schemas)
│   ├── User.js
│   ├── TrustedContact.js
│   ├── AlertHistory.js
│   └── VoiceSettings.js
├── controllers/ (Business logic)
│   ├── authController.js
│   ├── sosController.js
│   ├── contactsController.js
│   └── settingsController.js
├── routes/ (API endpoints)
│   ├── auth.js
│   ├── sos.js
│   ├── contacts.js
│   └── settings.js
└── middleware/ (Custom middleware)
    └── auth.js (JWT verification)
```

---

## 🤖 **AI & MACHINE LEARNING**

### Voice Detection AI
| Component | Technology | Method |
|-----------|-----------|--------|
| **Speech Recognition** | Web Speech API | Browser-based recognition |
| **Keyword Detection** | Pattern matching + Confidence thresholding | Keyword list with confidence levels |
| **Tone Analysis** | Audio feature extraction (optional) | Meyda.js for spectral analysis |
| **Intent Classification** | Custom logic | Distress event windowing & aggregation |

### Keywords Supported
- **English**: "Help", "Save me", "Chhod do"
- **Hindi**: "Bachao", "Madad", "छोड़ो"

### Detection Engine Logic
```
Audio Input
    ↓
Speech-to-Text (Web Speech API)
    ↓
Keyword Matching (Case-insensitive)
    ↓
Confidence Scoring (0-1)
    ↓
Event Windowing (15-second window)
    ↓
Trigger Thresholding (2+ events, avg confidence > 0.6)
    ↓
SOS Alert Dispatch
```

### OpenAI Integration
- **Package**: openai (v6.17.0)
- **Purpose**: AI chatbot for user communication
- **Status**: Installed, ready for integration
- **Models Available**: GPT-4, GPT-3.5-turbo, etc.

---

## 💬 **COMMUNICATION & ALERT SYSTEMS**

### SMS & Messaging
| Package | Purpose | Version | Status |
|---------|---------|---------|--------|
| **Twilio** | SMS, WhatsApp, Voice calls | 5.12.0 | Integrated (mock) |
| **Nodemailer** | Email notifications | 6.9.1 | Integrated (mock) |

### Alert Channels (Multi-Channel)
1. **Police (112)** - Direct dispatch simulation
2. **Ambulance** - EMS dispatch simulation
3. **SMS** - Text messages to trusted contacts
4. **WhatsApp** - WhatsApp messages with location
5. **Auto-Call** - Automatic phone calls to contacts
6. **Email** - Email notifications (Nodemailer)

### Real-Time Communication (Ready for)
- **Socket.io** - Can add for real-time updates
- **WebRTC** - Can add for video calling
- **Webhooks** - For third-party integrations

---

## 📱 **PWA (PROGRESSIVE WEB APP) TECHNOLOGIES**

### Service Worker Implementation
- **File**: `public/sw.js`
- **Features**:
  - Offline caching
  - Background sync
  - Network-first strategy for API calls
  - Cache-first strategy for static assets

### Manifest Configuration
- **File**: `public/manifest.json`
- **Supports**:
  - App installation
  - Splash screens
  - App icons
  - Theme colors
  - Shortcuts

### Offline Capabilities
- App works without internet
- Queues SOS alerts for sync when online
- Serves cached pages
- Local storage for user preferences

---

## 🔐 **SECURITY TECHNOLOGIES**

| Technology | Purpose | Implementation |
|-----------|---------|-----------------|
| **bcryptjs** | Password hashing | 10 salt rounds |
| **JWT (jsonwebtoken)** | Token-based auth | 30-day expiry |
| **CORS** | Cross-origin protection | Whitelist configured |
| **HTTPS Ready** | Transport security | Deployable with SSL |
| **Input Validation** | XSS prevention | Mongoose schema validation |
| **SQL Injection Prevention** | NoSQL injection prevention | Mongoose prevents injection |

---

## 📊 **DATABASE SCHEMA**

### MongoDB Collections

#### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (indexed, unique),
  phone: String (indexed, unique),
  password: String (hashed with bcryptjs),
  emergencyPin: String,
  voiceDetectionEnabled: Boolean,
  silentModeEnabled: Boolean,
  createdAt: Date
}
```

#### TrustedContacts Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (reference to User),
  name: String,
  phone: String,
  email: String (optional),
  relationship: Enum [Mother, Father, Friend, Hostel, Guardian, Colleague, Other],
  alertMethod: Enum [SMS, WhatsApp, Call, All],
  priority: Number,
  createdAt: Date
}
```

#### AlertHistory Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  triggerReason: String,
  location: { latitude: Number, longitude: Number },
  timestamp: Date,
  alerts: [{
    type: String,
    recipient: String,
    sentAt: Date,
    acknowledged: Boolean
  }],
  resolved: Boolean,
  cancelledByPin: Boolean
}
```

#### VoiceSettings Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  voiceSensitivity: Number (0.3-0.9),
  triggerDuration: Number (5-30 seconds),
  falseAlarmProtection: Boolean,
  enableAutoCall: Boolean,
  distressKeywords: [String]
}
```

---

## 🌐 **API ENDPOINTS (RESTful)**

### Authentication Routes (4 endpoints)
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
```

### SOS Routes (3 endpoints)
```
POST   /api/sos/trigger
GET    /api/sos/history
POST   /api/sos/cancel
```

### Contacts Routes (4 endpoints)
```
GET    /api/contacts
POST   /api/contacts
PUT    /api/contacts/:id
DELETE /api/contacts/:id
```

### Settings Routes (3 endpoints)
```
GET    /api/settings
PUT    /api/settings
POST   /api/settings/emergency-pin
```

### View Routes (6 pages)
```
GET    /
GET    /login
GET    /register
GET    /dashboard
GET    /contacts
GET    /settings
GET    /history
```

**Total**: 20 API endpoints

---

## 🛠️ **DEVELOPMENT & DEPLOYMENT TOOLS**

### Development
| Tool | Purpose | Version |
|------|---------|---------|
| **nodemon** | Auto-restart on file changes | 2.0.22 |
| **npm** | Package manager | Latest |

### Available Scripts
```json
{
  "start": "node app.js",
  "dev": "nodemon app.js"
}
```

### Deployment Ready For
- **Heroku** - Free tier with MongoDB Atlas
- **AWS EC2** - Scalable cloud hosting
- **Google Cloud** - App Engine deployment
- **DigitalOcean** - VPS with Docker
- **Azure** - App Service

---

## 📈 **CODE STATISTICS**

| Component | Lines of Code | Files |
|-----------|---------------|-------|
| Frontend CSS | 1,300+ | 1 |
| Frontend JavaScript | 800+ | 6 |
| Frontend HTML | 500+ | 6 |
| Backend Controllers | 400+ | 4 |
| Backend Routes | 200+ | 4 |
| Backend Models | 300+ | 4 |
| Documentation | 2,000+ | 10+ |
| **Total** | **5,500+** | **35+** |

---

## 🎯 **TECHNOLOGY COMPARISON**

### Why These Technologies?

| Technology | Why Chosen |
|-----------|-----------|
| **Node.js** | Fast, event-driven, great for I/O |
| **Express** | Lightweight, flexible, easy to use |
| **MongoDB** | Schema-less, great for rapid development |
| **JWT** | Stateless, scalable authentication |
| **Vue/React?** | NOT needed - vanilla JS is faster & lighter |
| **Web Speech API** | Free, browser-native, no ML dependencies |
| **Service Workers** | Offline support, PWA capability |
| **Twilio** | Industry standard for SMS/WhatsApp |
| **OpenAI** | State-of-art AI chatbot |

---

## 🚀 **TECHNOLOGY STACK SUMMARY**

### Frontend
```
HTML5 + CSS3 + JavaScript (ES6+)
├─ Web APIs (Speech, Audio, Geolocation)
├─ Service Workers (PWA)
└─ Vanilla JS (no frameworks)
```

### Backend
```
Node.js + Express.js
├─ MongoDB + Mongoose
├─ JWT + bcryptjs (Auth)
└─ Nodemailer + Twilio (Communication)
```

### AI/ML
```
Web Speech API (Voice Recognition)
├─ Keyword Detection
├─ Confidence Scoring
└─ OpenAI Integration (Ready)
```

### Deployment
```
PWA (Installable)
├─ Offline-first
├─ Service Workers
└─ Responsive Design
```

---

## 📦 **PRODUCTION DEPENDENCIES**

```json
{
  "bcryptjs": "^2.4.3",           // Password hashing
  "cookie-parser": "^1.4.7",       // Cookie handling
  "cors": "^2.8.5",               // CORS middleware
  "dotenv": "^16.6.1",            // Environment variables
  "ejs": "^3.1.9",                // Template engine
  "ejs-mate": "^4.0.0",           // EJS layouts
  "express": "^4.18.2",           // Web framework
  "express-jwt": "^8.4.1",        // JWT middleware
  "express-session": "^1.19.0",   // Session management
  "jsonwebtoken": "^9.0.0",       // JWT creation
  "method-override": "^3.0.0",    // HTTP methods
  "mongoose": "^7.0.3",           // MongoDB ODM
  "nodemailer": "^6.9.1",         // Email sending
  "openai": "^6.17.0",            // AI chatbot
  "twilio": "^5.12.0"             // SMS/WhatsApp
}
```

---

## 🎓 **LEARNING PATH**

If you want to extend this project, learn in this order:

1. **Frontend**: HTML/CSS/JS fundamentals
2. **Backend**: Node.js + Express basics
3. **Database**: MongoDB queries
4. **Authentication**: JWT/bcryptjs
5. **APIs**: REST principles
6. **AI**: OpenAI API
7. **Communication**: Twilio SDK
8. **PWA**: Service Workers
9. **Deployment**: Cloud platforms

---

## ✨ **UNIQUE FEATURES OF THIS TECH STACK**

✅ **Lightweight** - No heavy frameworks like React/Vue
✅ **Fast** - Optimized for speed and performance
✅ **Offline-First** - Works without internet (PWA)
✅ **AI-Powered** - Voice recognition + OpenAI chatbot
✅ **Multi-Channel** - SMS, WhatsApp, Email, Call
✅ **Secure** - JWT, bcryptjs, input validation
✅ **Scalable** - Ready for microservices
✅ **Mobile-Ready** - Installable PWA
✅ **Open Source** - All technologies are free/open-source

---

**Complete Technology Stack Ready! 🎉**
