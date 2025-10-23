# CalmClass — Neurodiversity-Aware Learning Platform

A comprehensive web application designed to support neurodivergent learners with adaptive pacing, emotion-aware adjustments, and sensory-friendly interfaces.

## 🌟 Features

### Frontend (Next.js + Tailwind CSS)
- **Login Page**: Secure authentication
- **Dashboard**: Comprehensive overview with focus summary, engagement charts, current lesson, and emotion insights
- **Lesson Player**: Adaptive content delivery with pace control and multimodal support
- **Focus Journal**: Visual analytics of focus and emotion patterns
- **Settings**: Customizable neurodiversity-friendly options

### Backend (FastAPI + Python)
- RESTful API for user management and session tracking
- AI-powered emotion detection (happy, sad, neutral)
- Focus tracking with engagement levels (high, medium, low)
- MongoDB integration for data persistence
- Real-time adaptive content adjustments

### AI & Adaptive Features
- Emotion detection using TensorFlow Lite
- Gaze/focus tracking with MediaPipe
- Dynamic UI adjustments based on user state
- Personalized learning pace control

## 📁 Project Structure

```
calmclass-project/
├─ calmclass-frontend/          # Next.js frontend application
│   ├─ pages/                   # Page components
│   │   ├─ index.js            # Landing/Login page
│   │   ├─ dashboard.js        # Main dashboard
│   │   ├─ lesson.js           # Lesson player
│   │   ├─ journal.js          # Focus journal
│   │   └─ settings.js         # Settings page
│   ├─ components/              # Reusable components
│   │   ├─ Layout.js
│   │   ├─ FocusSummary.js
│   │   ├─ EngagementChart.js
│   │   ├─ LessonPlayer.js
│   │   ├─ EmotionInsight.js
│   │   ├─ FocusJournal.js
│   │   └─ SettingsCard.js
│   ├─ styles/                  # CSS and styling
│   │   └─ globals.css
│   ├─ public/                  # Static assets
│   ├─ lib/                     # Utility functions
│   │   └─ api.js              # API integration
│   ├─ package.json
│   └─ next.config.js
├─ calmclass-backend/           # FastAPI backend
│   ├─ main.py                 # Main application
│   ├─ ai/                     # AI modules
│   │   ├─ emotion_detector.py
│   │   └─ focus_tracker.py
│   ├─ models/                 # Database models
│   │   ├─ user.py
│   │   ├─ lesson.py
│   │   └─ session.py
│   ├─ routes/                 # API routes
│   │   ├─ auth.py
│   │   ├─ lessons.py
│   │   └─ analytics.py
│   ├─ database.py             # MongoDB connection
│   ├─ config.py               # Configuration
│   └─ requirements.txt
├─ README.md                    # This file
└─ .gitignore
```

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- MongoDB (local or Atlas)

### Frontend Setup

```bash
# Navigate to frontend directory
cd calmclass-frontend

# Install dependencies
npm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Run development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Backend Setup

```bash
# Navigate to backend directory
cd calmclass-backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file with MongoDB connection
echo "MONGODB_URL=mongodb://localhost:27017" > .env
echo "DATABASE_NAME=calmclass" >> .env
echo "SECRET_KEY=your-secret-key-here" >> .env

# Run the server
uvicorn main:app --reload
```

The backend API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

## 🎨 Design Principles

### Neurodiversity-Friendly Features
- **OpenDyslexic/Nunito Sans fonts** for better readability
- **Pastel blue (#3B82F6) accents** for calm aesthetics
- **Rounded cards** and **soft shadows** for visual comfort
- **Subtle gradients** to reduce visual stress
- **Minimal clutter** for better focus
- **High contrast options** for accessibility

### Adaptive Features
- Dynamic pace adjustment based on engagement
- Emotion-aware content delivery
- Customizable sensory settings
- Multimodal content (text, audio, slides)
- Regular micro-break suggestions

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Lessons
- `GET /api/lessons` - Get all lessons
- `GET /api/lessons/{id}` - Get specific lesson
- `POST /api/lessons/{id}/progress` - Update lesson progress

### Analytics
- `POST /api/analytics/emotion` - Submit emotion data
- `POST /api/analytics/focus` - Submit focus data
- `GET /api/analytics/report` - Get analytics report

### Survey
- `POST /api/survey/submit` - Submit cognitive comfort survey

## 🧪 Testing

### Frontend
```bash
cd calmclass-frontend
npm run test
```

### Backend
```bash
cd calmclass-backend
pytest
```

## 🔧 Configuration

### Frontend Configuration
Edit `calmclass-frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend Configuration
Edit `calmclass-backend/.env`:
```
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=calmclass
SECRET_KEY=your-secret-key-here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## 📱 Usage

1. **Start the Backend**: Run the FastAPI server
2. **Start the Frontend**: Run the Next.js development server
3. **Register**: Create a new account on the login page
4. **Complete Survey**: Fill out the cognitive comfort survey
5. **Access Dashboard**: View your personalized learning dashboard
6. **Start Learning**: Begin lessons with adaptive features
7. **Track Progress**: Monitor your focus and emotion patterns in the journal

## 🤝 Contributing

This is an educational project. Contributions are welcome!

## 📄 License

MIT License

## 🙏 Acknowledgments

- Built with Next.js, FastAPI, and TailwindCSS
- AI powered by TensorFlow Lite and MediaPipe
- Designed for neurodivergent learners

## 📞 Support

For issues or questions, please open an issue on the project repository.

---

**Built with ❤️ for inclusive education**
