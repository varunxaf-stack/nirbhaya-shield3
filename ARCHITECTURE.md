# 📐 ARCHITECTURE DIAGRAM

## Feature 1: Centered Navbar

```
┌─────────────────────────────────────────────┐
│           NAVBAR (CENTERED)                 │
│  ┌──────────────────────────────────────┐   │
│  │   [Nirbhaya Shield Logo] (SVG)       │   │
│  │   Nirbhaya Shield (Text)             │   │
│  └──────────────────────────────────────┘   │
│  ┌──────────────────────────────────────┐   │
│  │ Dashboard | Contacts | Settings ...  │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘

CSS Changes:
- display: flex
- flex-direction: column
- align-items: center
- justify-content: center

Result: Professional centered logo on ALL pages
```

---

## Feature 2: Real SMS & Calls (Twilio Integration)

```
                        SYSTEM FLOW
                        
┌──────────────────────────────────────────────────┐
│           USER TRIGGERS SOS                      │
│  - Says "help help" OR clicks SOS button        │
└────────────────────┬─────────────────────────────┘
                     │
        ┌────────────▼─────────────┐
        │   SOS Controller         │
        │ - Get all Trusted        │
        │   Contacts from DB       │
        └────────────┬─────────────┘
                     │
        ┌────────────▼─────────────┐
        │   For Each Contact:      │
        │                          │
        │   1) SEND SMS            │
        │      ↓                   │
        │   Twilio API             │
        │      ↓                   │
        │   Contact Gets SMS       │
        │                          │
        │   2) WAIT 5 SECONDS      │
        │      ↓                   │
        │   3) MAKE CALL           │
        │      ↓                   │
        │   Twilio API             │
        │      ↓                   │
        │   Contact Gets Call      │
        └────────────┬─────────────┘
                     │
        ┌────────────▼─────────────┐
        │   All alerts sent!       │
        │   Log in console         │
        └────────────┬─────────────┘
                     │
        ┌────────────▼─────────────┐
        │   Save to AlertHistory   │
        └────────────┬─────────────┘

Real Flow (with credentials):
User → SOS → SMS sent → 5 sec delay → CALL made → Success!

Mock Flow (without credentials):
User → SOS → SMS logged → 5 sec delay → CALL logged → Console shows what would happen
```

### SMS/Call Sequence:

```
Contact 1 (Mom)         Contact 2 (Sister)
    │                          │
    ├─ SMS (Immediate)         │
    │                          │
    ├─ Wait 5 seconds          │
    │                          │
    ├─ CALL                    ├─ SMS (Immediate)
    │                          │
    │                          ├─ Wait 5 seconds
    │                          │
    │                          ├─ CALL

Total Time: 5 seconds per contact
All numbers called with:
- System message: "SOS Alert from [User Name]"
- Location included (if available)
```

---

## Feature 3: AI Voice Assistant Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERACTION LAYER                       │
│                                                                 │
│  ┌────────────────────────────────────────────────────────┐   │
│  │         AI CHAT WIDGET (Right Bottom)                 │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │ Header: "Nirbhaya AI Assistant"                 │  │   │
│  │  ├──────────────────────────────────────────────────┤  │   │
│  │  │                                                  │  │   │
│  │  │  AI: "Hello! How can I help?"                   │  │   │
│  │  │                                                  │  │   │
│  │  │  User: "I need help"                            │  │   │
│  │  │                                                  │  │   │
│  │  │  AI: "Tell me what's happening..."             │  │   │
│  │  │                                                  │  │   │
│  │  ├──────────────────────────────────────────────────┤  │   │
│  │  │ [🎤 Speak]  [Type message...]  [Send]          │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                 │
└────────────────┬──────────────────────────────────────────────┘
                 │
         ┌───────▼────────┐
         │   BROWSER API  │
         │  (Client-side) │
         └───────┬────────┘
                 │
         ┌───────▼──────────────────┐
         │ Web Speech Recognition   │
         │ (Voice → Text)           │
         │ "hello" captured         │
         └───────┬──────────────────┘
                 │
         ┌───────▼──────────────────┐
         │   Frontend JS Class      │
         │ (ai-assistant.js)        │
         │                          │
         │ - Handles UI updates     │
         │ - Manages chat history   │
         │ - Controls microphone    │
         │ - Shows transcripts      │
         └───────┬──────────────────┘
                 │
      ┌──────────▼──────────────┐
      │   Send to Backend API   │
      │  POST /api/ai/chat      │
      │                         │
      │ {                       │
      │   message: "hello",     │
      │   history: [...]        │
      │ }                       │
      └──────────┬──────────────┘
                 │
    ┌────────────▼───────────────┐
    │   BACKEND PROCESSING       │
    │                            │
    │  AI Controller             │
    │  - Receives message        │
    │  - Adds to context         │
    │  - Calls OpenAI API        │
    │                            │
    │  ┌───────────────────────┐ │
    │  │  OpenAI GPT-3.5       │ │
    │  │  (gpt-3.5-turbo)      │ │
    │  │                       │ │
    │  │ System Prompt:        │ │
    │  │ "You are Nirbhaya..." │ │
    │  │                       │ │
    │  │ Context: [Chat hist]  │ │
    │  │ User: "hello"         │ │
    │  │                       │ │
    │  │ AI: "Hi! How can..." │ │
    │  └───────────────────────┘ │
    │                            │
    │  Response sent back        │
    └────────────┬───────────────┘
                 │
         ┌───────▼──────────────┐
         │  Backend Response    │
         │  {                  │
         │   success: true,     │
         │   response: "..."    │
         │  }                   │
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │  Frontend receives   │
         │  - Updates chat UI   │
         │  - Shows message     │
         │  - Calls TTS API     │
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │ Web Speech Synthesis │
         │ (Text → Voice)       │
         │ Speaks response      │
         └───────┬──────────────┘
                 │
         ┌───────▼──────────────┐
         │   Speaker Output     │
         │   (Audio playing)    │
         └──────────────────────┘
```

### Conversation Flow:

```
Round 1:
User speaks: "help me"
  ↓
Browser recognizes: "help me"
  ↓
Sends to: POST /api/ai/chat
  ↓
OpenAI responds: "I'm here to help. What's your situation?"
  ↓
Browser speaks response: "I'm here to help..."
  ↓
AI message shown in chat

Round 2:
User speaks: "I don't feel safe"
  ↓
Browser recognizes: "I don't feel safe"
  ↓
Sends to: POST /api/ai/chat (with previous message context)
  ↓
OpenAI responds: "I understand. Let's talk about what's happening..."
  ↓
Browser speaks response
  ↓
AI message shown in chat

[Conversation continues with full context maintained]
```

---

## Combined System Architecture

```
                    NIRBHAYA SHIELD SYSTEM
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   ┌────▼─────┐      ┌──────▼─────┐      ┌─────▼──────┐
   │  NAVBAR  │      │ SMS/CALLS  │      │     AI     │
   │          │      │            │      │            │
   │  Centered│      │ Twilio API │      │ OpenAI API │
   │  Logo    │      │            │      │            │
   │  SVG     │      │ Send SMS   │      │ GPT-3.5    │
   │          │      │ Make Calls │      │ Chat       │
   └────┬─────┘      └──────┬─────┘      └─────┬──────┘
        │                   │                   │
        │                   │                   │
        │    Express.js Server (app.js)         │
        │    ┌─────────────────────────────┐   │
        │    │  Routes & Controllers       │   │
        │    │  - /dashboard (CSS updated) │   │
        │    │  - /api/sos (Twilio)        │   │
        │    │  - /api/ai (OpenAI)         │   │
        │    └─────────────────────────────┘   │
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                     MongoDB Database
                     └─ Users
                     └─ Contacts
                     └─ AlertHistory
                     └─ Settings
```

---

## File Structure

```
PROJECT ROOT
│
├── app.js
│   └─ Main Express server
│   └─ Registers all routes
│
├── .env (IMPORTANT!)
│   ├─ TWILIO_ACCOUNT_SID
│   ├─ TWILIO_AUTH_TOKEN
│   ├─ TWILIO_PHONE_NUMBER
│   └─ OPENAI_API_KEY
│
├── controllers/
│   ├─ sosController.js (MODIFIED - Twilio functions)
│   └─ aiController.js (NEW - AI logic)
│
├── routes/
│   ├─ sos.js
│   └─ ai.js (NEW - AI endpoints)
│
├── public/
│   ├─ nirbhaya-shield.svg (NEW - Logo file)
│   ├─ css/
│   │  └─ main.css (MODIFIED - Navbar + AI styling)
│   └─ js/
│      ├─ dashboard.js
│      └─ ai-assistant.js (NEW - Voice + Chat)
│
└── views/pages/
    ├─ dashboard.ejs (MODIFIED - Added AI widget)
    ├─ contacts.ejs (MODIFIED - Navbar)
    ├─ settings.ejs (MODIFIED - Navbar)
    └─ history.ejs (MODIFIED - Navbar)
```

---

## Data Flow During SOS

```
1. DETECTION PHASE
   ┌─────────────────────┐
   │ Voice Detection OR  │
   │ Manual Button Click │
   └──────────┬──────────┘
              │

2. PROCESSING PHASE
   ┌──────────────────────┐
   │ Get User Location    │
   │ Get Trusted Contacts │
   │ Prepare Messages     │
   └──────────┬───────────┘
              │

3. ALERT PHASE (PARALLEL)
   ┌──────────────────────────────────────┐
   │ For Each Trusted Contact:            │
   │ 1. Send SMS via Twilio              │
   │ 2. Wait 5 seconds                   │
   │ 3. Make Call via Twilio             │
   └──────────────────────────────────────┘
              │

4. LOGGING PHASE
   ┌──────────────────────┐
   │ Save to AlertHistory │
   │ Show UI Confirmation │
   │ Log to Console       │
   └──────────┬───────────┘
              │

5. USER FEEDBACK
   ┌──────────────────────┐
   │ Show Modal:          │
   │ "SOS Activated"      │
   │ List all alerts sent │
   │ Show location        │
   │ Option to cancel     │
   └──────────────────────┘
```

---

## Data Flow During AI Chat

```
1. INPUT PHASE
   User says "help me" OR types "help me"
         │
         ▼
   Web Speech Recognition captures audio
         │
         ▼
   Transcribed to text: "help me"

2. SENDING PHASE
   Frontend sends to backend:
   POST /api/ai/chat
   {
     message: "help me",
     conversationHistory: [
       {role: "user", content: "what should i do?"},
       {role: "assistant", content: "Can you tell me..."}
     ]
   }

3. PROCESSING PHASE
   Backend receives request
         │
         ▼
   Create OpenAI message array:
   [
     {role: "system", content: "You are Nirbhaya Shield..."},
     {role: "user", content: "what should i do?"},
     {role: "assistant", content: "Can you tell me..."},
     {role: "user", content: "help me"}
   ]
         │
         ▼
   Call OpenAI API:
   gpt-3.5-turbo model
         │
         ▼
   Get response: "I understand. Tell me what's happening..."

4. RESPONSE PHASE
   Backend sends back:
   {
     success: true,
     response: "I understand. Tell me what's happening..."
   }

5. OUTPUT PHASE
   Frontend receives response
         │
         ▼
   Display in chat bubble (AI message, white, left-aligned)
         │
         ▼
   Text-to-Speech: Speak the response
         │
         ▼
   User hears: "I understand. Tell me what's happening..."
         │
         ▼
   Ready for next user input
```

---

## Technology Stack Summary

```
FRONTEND                    BACKEND                 EXTERNAL APIs
├─ HTML/CSS/JS             ├─ Node.js              ├─ Twilio
├─ Web Speech API          ├─ Express              │  ├─ SMS Service
├─ Web Speech Synthesis    ├─ MongoDB              │  └─ Calling Service
├─ AIVoiceAssistant class  ├─ JWT Auth            │
└─ Bootstrap/Responsive    ├─ Twilio SDK          ├─ OpenAI
                          ├─ OpenAI SDK           │  └─ GPT-3.5-turbo
                          └─ dotenv              └─ (Built-in Browser APIs)
```

---

This diagram shows how all 3 features work together in the Nirbhaya Shield system!
