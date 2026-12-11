# BRAINOS - The Ultimate Cognitive Performance System

An enterprise-quality cognitive training platform built with React, TypeScript, and modern web technologies.

## Features

### Currently Implemented
- **Dashboard**: Brain score overview, module progress tracking, daily goals
- **Vocabulary Training**: 
  - Flashcard review with spaced repetition
  - Definition, synonym, and example quizzes
  - Text-to-speech pronunciation
  - Progress tracking with SuperMemo-2 algorithm
- **N-Back Training**: 
  - Dual N-Back (letter + position) working memory training
  - Adjustable difficulty (1-5 back)
  - Real-time accuracy tracking
- **Data Persistence**: IndexedDB for local storage
- **Responsive Design**: Desktop, tablet, and mobile support
- **Dark Mode**: Built-in dark theme

### Planned Modules
- Logic Puzzles
- Reading Intelligence (speed reading, comprehension)
- Reaction Training
- Attention Training
- Mental Arithmetic
- Language Intelligence
- Dual Task Training
- Memory Palace Builder
- Knowledge Graph
- AI Coach
- Neuroplasticity Score
- Fatigue Detection
- Daily Brain Workout
- Achievements System
- Progress Prediction
- Experimental Lab
- Advanced Analytics
- Gamification (XP, coins, levels, streaks)

## Tech Stack

- **Frontend**: React 18.3 with TypeScript
- **Build Tool**: Vite 5.1
- **Styling**: TailwindCSS 3.4
- **Animations**: Framer Motion 11.0
- **Charts**: Recharts 2.12
- **Icons**: Lucide React 0.344
- **State Management**: Zustand 4.5
- **Storage**: IndexedDB (idb 8.0)
- **Notifications**: React Hot Toast 2.4

## Project Structure

```
src/
├── components/
│   ├── dashboard/      # Dashboard components
│   ├── vocabulary/     # Vocabulary training modules
│   ├── memory/         # Memory training modules
│   ├── logic/          # Logic puzzle modules
│   ├── reading/        # Reading training modules
│   ├── reaction/       # Reaction time modules
│   ├── attention/      # Attention training modules
│   ├── math/           # Mental arithmetic modules
│   ├── analytics/      # Analytics components
│   ├── brain/          # Brain dashboard components
│   ├── games/          # Gamification components
│   ├── ui/             # Reusable UI components
│   └── layout/         # Layout components (navigation, etc.)
├── contexts/           # React contexts (AppContext, etc.)
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── services/           # External service integrations
├── storage/            # Data persistence layer
├── data/               # Static data (word bank, puzzles, etc.)
├── types/              # TypeScript type definitions
├── assets/             # Images, fonts, etc.
└── styles/             # Global styles
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development

The development server runs on `http://localhost:5173`

## Architecture Highlights

### State Management
- **AppContext**: Global state for user progress, settings, and brain scores
- **Zustand**: For module-specific state management
- **IndexedDB**: Persistent local storage for progress data

### Performance Optimization
- Code splitting with dynamic imports
- Memoization with React.memo and useMemo
- Lazy loading of heavy components
- Optimized re-renders with useCallback

### Data Persistence
- IndexedDB for structured data storage
- Automatic sync with AppContext
- Export/import functionality for data backup

### Spaced Repetition
- SuperMemo-2 algorithm for vocabulary review scheduling
- Tracks ease factor, interval, and repetitions
- Adaptive difficulty based on performance

## Development Roadmap

### Phase 1: Foundation ✅
- [x] Project architecture setup
- [x] Core infrastructure (contexts, hooks, utils)
- [x] UI component library
- [x] Navigation and layout
- [x] Dashboard

### Phase 2: Vocabulary ✅
- [x] Word bank with 200+ academic words
- [x] Flashcard system
- [x] Quiz modes (definition, synonym, example)
- [x] Spaced repetition integration
- [x] Text-to-speech

### Phase 3: Memory ✅
- [x] N-Back trainer
- [ ] Additional memory exercises
- [ ] Memory palace builder

### Phase 4: Additional Modules
- [ ] Logic puzzles
- [ ] Reading intelligence
- [ ] Reaction training
- [ ] Attention training
- [ ] Mental arithmetic
- [ ] Language intelligence
- [ ] Dual task training

### Phase 5: Advanced Features
- [ ] Analytics dashboard
- [ ] Gamification system
- [ ] Achievements
- [ ] AI coach
- [ ] Neuroplasticity scoring
- [ ] Fatigue detection
- [ ] Daily workout generator

### Phase 6: Polish & Optimization
- [ ] Performance optimization
- [ ] Accessibility improvements
- [ ] Mobile app (React Native)
- [ ] Cloud sync
- [ ] Social features

## Contributing

This is a personal project for cognitive training. Suggestions and improvements are welcome.

## License

MIT License - feel free to use this for your own cognitive training journey.

## Source
Recovered on 11 Dec 2026 from this app's latest Vercel deployment, after the original project folder was lost with a reformatted laptop. No secrets are included.
