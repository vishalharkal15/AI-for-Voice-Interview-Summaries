# AI Voice Summarizer

A real-time voice conversation summarizer powered by AI, featuring live transcription, semantic summarization, and contextual TTS responses with intelligent pause detection.

## 🚀 Features

- **🎤 Real-time Speech Recognition** - Live transcription using Web Speech API with continuous listening
- **🤖 AI-Powered Summarization** - Semantic text summarization using ONNX Runtime and MiniLM transformer model
- **⚡ Real-time Summary Updates** - Summaries update live while speaking, not just at the end
- **💬 Contextual Filler Phrases** - AI inserts context-aware filler phrases during TTS pauses
- **🔊 Text-to-Speech Playback** - Speak summaries aloud with visual indicators
- **📊 Performance Metrics** - Track model inference time, pause detection, and speaking duration
- **🎯 Pause Detection** - Monitors silence and automatically triggers summarization
- **📝 Filler Word Detection** - Identifies common filler words in transcripts
- **🌐 Offline Detection** - Tracks connectivity status

## 🏗️ Architecture

### Project Structure

```
aivoicesumm/
├── public/                 # Static assets
├── src/
│   ├── ai/                # AI/ML modules
│   │   ├── embeddings.ts      # Text embedding generation
│   │   ├── fillerEngine.ts    # Contextual filler phrase generator
│   │   ├── pauseDetector.ts   # Silence/pause detection logic
│   │   └── summarizer.ts      # ONNX-based semantic summarization
│   │
│   ├── components/        # React UI components
│   │   ├── Card.tsx           # Reusable card container
│   │   ├── FillerPanel.tsx    # Filler phrase display
│   │   ├── Footer.tsx         # App footer
│   │   ├── Header.tsx         # App header with title
│   │   ├── MetricsPanel.tsx   # Performance metrics grid
│   │   ├── SummaryPanel.tsx   # Summary display with real-time indicator
│   │   └── TranscriptPanel.tsx # Transcript message list
│   │
│   ├── styles/            # Component-specific CSS
│   │   ├── Card.css
│   │   ├── FillerPanel.css
│   │   ├── Footer.css
│   │   ├── Header.css
│   │   ├── Layout.css         # Grid layout system
│   │   ├── MetricsPanel.css
│   │   ├── SummaryPanel.css
│   │   └── TranscriptPanel.css
│   │
│   ├── tts/               # Text-to-Speech
│   │   └── speaker.ts         # Web Speech Synthesis wrapper
│   │
│   ├── workers/           # Web Workers for background processing
│   │   └── ai.worker.ts       # AI model initialization and inference
│   │
│   ├── App.tsx            # Main application component
│   ├── App.css            # Global app styles
│   ├── main.tsx           # React entry point
│   └── index.css          # Base CSS styles
│
├── index.html             # HTML entry point
├── package.json           # Dependencies and scripts
├── vite.config.js         # Vite configuration
├── eslint.config.js       # ESLint rules
└── README.md              # This file
```

### Technical Stack

- **Frontend Framework**: React 19.2.0 with TypeScript
- **Build Tool**: Vite 7.2.4 (fast HMR, optimized builds)
- **AI/ML**: ONNX Runtime Web 1.23.2 with MiniLM-L6-v2 transformer model
- **Speech APIs**: 
  - Web Speech Recognition API (continuous mode with interim results)
  - Web Speech Synthesis API (TTS output)
- **Architecture Pattern**: 
  - Component-based UI with React hooks
  - Web Worker-based AI processing (non-blocking)
  - Event-driven state management

### System Flow

```
User Speech → Web Speech API → Transcript Messages
                                       ↓
                    ┌──────────────────┴──────────────────┐
                    ↓                                      ↓
         Real-time Summary (every sentence)      Final Summary (on stop)
                    ↓                                      ↓
              AI Worker (ONNX)                       AI Worker (ONNX)
                    ↓                                      ↓
              MiniLM Model                           MiniLM Model
                    ↓                                      ↓
         Live Summary Update                   Complete Summary Display
                    ↓
              TTS Playback ← Pause Detection → Contextual Filler Phrases
```

### Key Components

#### 1. **App.tsx** (Main Orchestrator)
- Manages global state (messages, summary, metrics)
- Coordinates speech recognition lifecycle
- Handles worker communication
- Implements real-time summarization logic
- Triggers contextual filler phrases on pauses

#### 2. **AI Worker** (`workers/ai.worker.ts`)
- Runs in background thread (non-blocking UI)
- Initializes ONNX Runtime and loads MiniLM model
- Handles message types:
  - `INITIALIZE` - Load AI model
  - `SUMMARIZE` - Generate final summary
  - `REALTIME_SUMMARIZE` - Generate live summary
  - `DETECT_FILLERS` - Identify filler words
  - `UPDATE_PAUSE` - Track pause metrics

#### 3. **Summarizer** (`ai/summarizer.ts`)
- Loads pre-trained MiniLM-L6-v2 model
- Generates semantic embeddings
- Performs extractive summarization
- Calculates sentence importance scores

#### 4. **Filler Engine** (`ai/fillerEngine.ts`)
- Provides context-aware filler phrases
- Contexts: `thinking`, `continuation`, `greeting`
- Selects appropriate phrases based on conversation state

#### 5. **Pause Detector** (`ai/pauseDetector.ts`)
- Monitors silence duration
- Tracks pause count and average duration
- Triggers filler phrase insertion

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- Modern browser (Chrome/Edge recommended for Speech API support)

### Install Dependencies
```bash
npm install
```

### Development Server
```bash
npm run dev
```
Access the app at `http://localhost:5173/`

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🎯 Usage

1. **Allow Microphone Access** - Grant permission when prompted
2. **Test Microphone** - Click "🎤 Test Mic" to verify audio input
3. **Start Recording** - Click "🎤 Start Recording" and speak clearly
4. **Real-time Updates** - Watch the summary update live as you speak
5. **Stop Recording** - Click "⏹ Stop Recording" to finalize the summary
6. **Speak Summary** - Click "🔊 Speak Summary" to hear the TTS output
7. **Test Filler** - Click "💬 Test Filler" to hear contextual phrases
8. **Reset** - Click "🔄 Reset" to clear all data and start fresh

## 🧠 How It Works

### Real-time Summarization
- Triggers after each finalized sentence when total text > 50 characters
- Uses Web Worker to avoid blocking the UI
- Updates summary panel with green pulsing indicator during recording

### Contextual Filler Phrases
- Monitors conversation length: 
  - ≤3 messages → "thinking" context (initial responses)
  - >3 messages → "continuation" context (ongoing dialogue)
- Inserts phrases during TTS pauses (>3 seconds)
- Examples: "Let me think...", "Going further...", "I see..."

### Pause Detection
- Checks for silence every 500ms
- Tracks pause count and average duration
- Helps identify natural conversation breaks

### AI Model Details
- **Model**: `sentence-transformers/all-MiniLM-L6-v2`
- **Type**: Sentence embedding transformer
- **Size**: ~23MB (quantized INT8 for web)
- **Speed**: ~50-200ms inference time
- **Output**: Semantic text summaries via extractive method

## 📊 Performance Metrics

The app tracks and displays:
- **Model Load Time** - AI model initialization duration
- **Inference Time** - Summary generation latency
- **Pause Detection** - Average pause duration
- **Filler Words Detected** - Count of filler words in transcript
- **Speaking Time** - Total recording duration
- **Pauses** - Number of detected pauses

## 🌐 Browser Support

- ✅ Chrome 25+ (recommended)
- ✅ Edge 79+
- ✅ Safari 14.1+ (limited Speech Recognition support)
- ❌ Firefox (no Web Speech Recognition API)

## 🔧 Configuration

### Speech Recognition Settings
Located in `App.tsx`:
```typescript
recognitionRef.current.continuous = true;      // Keep listening
recognitionRef.current.interimResults = true;  // Get partial results
recognitionRef.current.lang = 'en-US';         // Language
```

### Real-time Summary Trigger
Located in `App.tsx`:
```typescript
if (fullText.length > 50) {  // Minimum 50 characters
  workerRef.current?.postMessage({
    type: 'REALTIME_SUMMARIZE',
    payload: { text: fullText }
  });
}
```

### Filler Phrase Cooldown
Located in `App.tsx`:
```typescript
if (now - lastFillerTime > 3000) {  // 3 seconds cooldown
  const context = messages.length > 3 ? 'continuation' : 'thinking';
  const fillerPhrase = getFiller(context);
  speak(fillerPhrase);
}
```

## 🐛 Troubleshooting

### "No speech detected" Error
1. Check microphone permissions in browser settings
2. Ensure microphone is not muted/blocked
3. Use "🎤 Test Mic" button to verify access
4. Try refreshing the page

### Model Loading Issues
- Check browser console for ONNX errors
- Ensure stable internet connection for first load
- Clear browser cache and reload

### TTS Not Working
- Check browser volume settings
- Verify browser supports Web Speech Synthesis
- Try different browser (Chrome recommended)

## 📝 Dependencies

### Production
- `react` - UI framework
- `react-dom` - React DOM renderer
- `onnxruntime-web` - AI model inference

### Development
- `vite` - Build tool and dev server
- `typescript` - Type safety
- `eslint` - Code linting
- `@vitejs/plugin-react` - React support for Vite

## 🚀 Future Enhancements

- [ ] Multiple language support
- [ ] Custom AI model selection
- [ ] Export transcript/summary to file
- [ ] Speaker diarization (multi-speaker support)
- [ ] Abstractive summarization (GPT-based)
- [ ] Conversation history persistence
- [ ] Dark/light theme toggle

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 👨‍💻 Author

Built with React, ONNX, and modern Web APIs.
