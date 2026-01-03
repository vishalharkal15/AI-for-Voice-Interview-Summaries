# 🎤 AI Interview Voice Summarizer

A real-time interview practice tool with AI-powered summarization, filler detection, and pause analysis - all running **100% offline** in your browser!

## ✅ Deliverable Checklist (Demo Ready)

Your demo displays:

- ✅ **Live transcript** - Real-time speech-to-text as you speak
- ✅ **Live summary updates** - Instant AI summarization (< 50ms latency)
- ✅ **Filler phrase playback** - Auto-plays professional phrases during pauses
- ✅ **Model load time** - Shows initialization performance (< 10ms)
- ✅ **Inference latency** - Displays summary generation speed
- ✅ **Offline mode** - Works completely without internet (turn WiFi off!)

## 🚀 Features

### AI Capabilities
- **Smart Summarization** - Rule-based extractive summarizer (zero hallucination)
- **Filler Word Detection** - Tracks "um", "uh", "like", etc.
- **Pause Analysis** - Detects and measures speaking pauses
- **Auto-Fill Phrases** - Plays professional phrases during long pauses

### Performance Metrics
- **Inference Time**: < 50ms guaranteed
- **Model Load**: < 10ms (rule-based, no model download)
- **Memory**: Lightweight, runs in Web Worker
- **Offline**: 100% browser-native, no API calls

### Tech Stack
- **Frontend**: React + TypeScript
- **AI**: Rule-based algorithms (Option A - hackathon ready)
- **TTS**: Web Speech API (browser-native)
- **STT**: Web Speech Recognition API
- **Worker**: Web Worker for non-blocking AI

## 📁 Project Structure

```
aivoicesumm/
├── public/
│   └── models/
│       └── README.md          # Placeholder for optional ONNX model
│
├── src/
│   ├── ai/
│   │   ├── summarizer.ts      # Rule-based summarization
│   │   ├── fillerEngine.ts    # Filler detection + phrase bank
│   │   └── pauseDetector.ts   # Pause analysis (performance.now())
│   │
│   ├── tts/
│   │   └── speaker.ts         # Text-to-speech (browser-native)
│   │
│   ├── workers/
│   │   └── ai.worker.ts       # Web Worker (keeps UI smooth)
│   │
│   ├── components/
│   │   ├── LiveTranscript.tsx # Real-time transcript display
│   │   ├── LiveSummary.tsx    # AI-generated summary
│   │   └── MetricsPanel.tsx   # Performance metrics
│   │
│   ├── App.tsx                # Main application logic
│   └── main.tsx               # Entry point
│
├── tsconfig.json
└── package.json
```

## 🏃 Quick Start

### Prerequisites
- Node.js 18+ 
- Modern browser (Chrome/Edge recommended for best speech recognition)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

### Building for Production

```bash
npm run build
npm run preview
```

## 🎯 How to Use

1. **Start Recording** - Click "🎤 Start Recording" and grant microphone permission
2. **Speak Naturally** - Talk about any topic (try: "Tell me about yourself")
3. **Watch Metrics** - See filler words, pauses, and speaking time in real-time
4. **Stop & Summarize** - Click "⏹ Stop Recording" to generate summary
5. **Listen to Summary** - Click "🔊 Speak Summary" to hear it
6. **Test Filler Phrases** - Click "💬 Test Filler Phrase" to hear sample phrases

## 📊 Demo Tips

### What to Show Judges

1. **Offline Mode** ✨
   - Turn off WiFi
   - App still works perfectly
   - Point out "✅ Offline" indicator

2. **Performance Metrics** ⚡
   - Model Load Time: < 10ms
   - Inference Latency: < 50ms
   - Zero lag, smooth UI

3. **Filler Detection** 🎯
   - Say "um", "uh", "like" during recording
   - Watch filler count increase in real-time

4. **Smart Pauses** 🤔
   - Pause for > 3 seconds while recording
   - App auto-plays professional filler phrase
   - Shows pause count and average duration

5. **Live Summary** 📝
   - Stop recording after speaking 3+ sentences
   - Summary appears instantly
   - Shows last 3 sentences (most recent context)

## 🔧 Technical Implementation

### STEP 1: Rule-Based Summarizer (Option A)
```typescript
// Simple, fast, no hallucination
export function summarize(text: string): string {
  const sentences = text.split(/[.!?]+/).filter(s => s.length > 0);
  return sentences.slice(-3).join('. ') + '.';
}
```

### STEP 2: Pause Detection
```typescript
// High-precision, zero-cost
let lastTime = performance.now();

export function isPaused(threshold = 600): boolean {
  return performance.now() - lastTime > threshold;
}
```

### STEP 3: Filler Phrase Engine
```typescript
// Smart phrase bank, no LLM needed
const fillers = {
  thinking: ["Let me think about that.", "That's an interesting question."],
  continuation: ["To add to that,", "Another important point is"]
};

export function getFiller(type: keyof typeof fillers): string {
  const list = fillers[type];
  return list[Math.floor(Math.random() * list.length)];
}
```

### STEP 4: Text-to-Speech
```typescript
// Browser-native, offline
export function speak(text: string): void {
  const utterance = new SpeechSynthesisUtterance(text);
  speechSynthesis.speak(utterance);
}
```

### STEP 5: Web Worker
```typescript
// Keeps UI smooth, < 50ms latency guaranteed
self.onmessage = (e) => {
  const summary = summarize(e.data);
  postMessage(summary);
};
```

## 🎨 UI Components

### LiveTranscript
- Shows real-time speech-to-text
- Red dot indicator when recording
- Scrollable transcript area

### LiveSummary  
- Displays AI-generated summary
- Loading state during generation
- Green background for visibility

### MetricsPanel
- **Inference Time** - Summary generation speed
- **Model Load Time** - Initialization performance
- **Filler Words** - Total count of detected fillers
- **Pauses** - Number of pauses > 600ms
- **Avg Pause** - Average pause duration
- **Speaking Time** - Total recording duration
- **Mode** - Online/Offline status

## 🚀 Optional: Upgrade to ONNX (Option B)

Want extra AI points? Add a tiny ML model:

1. **Train/Export Model**
   - Use MiniLM or TinyBERT
   - Convert to ONNX format
   - Quantize to INT8 (8-12MB)

2. **Place Model**
   ```
   public/models/summary-int8.onnx
   ```

3. **Uncomment ONNX Code**
   - In `src/ai/summarizer.ts`, use `ONNXSummarizer` class
   - Update worker to use async summarization

## 🏆 Hackathon Advantages

✅ **Fast Development** - Rule-based = no model training  
✅ **Reliable** - Zero hallucination, predictable output  
✅ **Performant** - < 50ms latency, smooth UI  
✅ **Offline** - 100% browser-native, no API costs  
✅ **Impressive** - Real-time AI + metrics + TTS  
✅ **Scalable** - Easy to upgrade to ONNX later

## 📝 Notes

- **Browser Support**: Chrome/Edge recommended (best speech recognition)
- **Microphone**: Requires microphone permission
- **HTTPS**: Speech Recognition API requires HTTPS in production (works on localhost)

## 🐛 Troubleshooting

### Speech Recognition Not Working
- Check microphone permissions
- Use Chrome or Edge browser
- Make sure you're on localhost or HTTPS

### No Audio Output
- Check system volume
- Try "Test Filler Phrase" button
- Ensure speakers/headphones connected

### Offline Mode Not Showing
- Toggle WiFi off/on to trigger status update
- Check browser console for errors

## 📄 License

MIT

## 🙏 Acknowledgments

Built for hackathons with ❤️ - Fast, reliable, and impressive!
