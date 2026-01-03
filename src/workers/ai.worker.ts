import { summarize } from '../ai/summarizer';
import { FillerEngine } from '../ai/fillerEngine';
import * as pauseDetector from '../ai/pauseDetector';
import { getEmbedder } from '../ai/embeddings';

const fillerEngine = new FillerEngine();
let isModelInitialized = false;

self.addEventListener('message', async (event) => {
  const { type, payload } = event.data;

  try {
    switch (type) {
      case 'INITIALIZE':
        // Initialize MiniLM model
        console.log('🔄 Initializing MiniLM model...');
        try {
          await getEmbedder();
          isModelInitialized = true;
          console.log('✅ MiniLM model loaded successfully');
          self.postMessage({ type: 'INITIALIZED', success: true });
        } catch (error) {
          console.error('❌ Failed to initialize MiniLM:', error);
          self.postMessage({ type: 'INITIALIZED', success: false, error });
        }
        break;

      case 'SUMMARIZE':
        console.log('🔄 Generating summary with MiniLM...');
        try {
          const summary = await summarize(payload.text);
          console.log('✅ Summary generated:', summary);
          self.postMessage({ 
            type: 'SUMMARY_RESULT', 
            payload: { summary } 
          });
        } catch (error) {
          console.error('❌ Summarization failed:', error);
          self.postMessage({ 
            type: 'ERROR', 
            payload: { error: 'Failed to generate summary' } 
          });
        }
        break;

      case 'REALTIME_SUMMARIZE':
        // Real-time summarization (non-blocking, faster)
        try {
          const summary = await summarize(payload.text);
          self.postMessage({ 
            type: 'REALTIME_SUMMARY', 
            payload: { summary } 
          });
        } catch (error) {
          console.error('❌ Real-time summarization failed:', error);
        }
        break;

      case 'DETECT_FILLERS':
        const fillers = fillerEngine.detectFillers(payload.text);
        self.postMessage({ 
          type: 'FILLERS_DETECTED', 
          payload: fillers 
        });
        break;

      case 'UPDATE_PAUSE':
        pauseDetector.updateToken();
        const pauseMetrics = pauseDetector.getPauseMetrics();
        const isPaused = pauseDetector.isPaused();
        self.postMessage({ 
          type: 'PAUSE_METRICS', 
          payload: { ...pauseMetrics, isPaused } 
        });
        break;

      case 'RESET':
        fillerEngine.reset();
        pauseDetector.reset();
        self.postMessage({ type: 'RESET_COMPLETE' });
        break;

      default:
        console.warn('Unknown message type:', type);
    }
  } catch (error) {
    self.postMessage({ 
      type: 'ERROR', 
      payload: { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      } 
    });
  }
});
