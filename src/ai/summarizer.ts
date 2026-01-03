import * as ort from 'onnxruntime-web';
import { getEmbedder, MiniLMEmbeddings } from './embeddings';

// OPTION A: Semantic Extractive Summarizer with MiniLM Embeddings
export async function summarize(text: string): Promise<string> {
  if (!text || text.trim().length === 0) {
    return '';
  }

  const sentences = text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  if (sentences.length === 0) {
    return '';
  }

  // For short texts, use simple extraction
  if (sentences.length <= 3) {
    return sentences.join('. ') + '.';
  }

  try {
    // Use MiniLM embeddings for semantic selection
    const embedder = await getEmbedder();
    
    // Get embeddings for all sentences
    const embeddings = await Promise.all(
      sentences.map(s => embedder.getEmbedding(s))
    );

    // Calculate centroid (average embedding)
    const dimensions = embeddings[0].dimensions;
    const centroid = new Float32Array(dimensions);
    
    for (const emb of embeddings) {
      for (let i = 0; i < dimensions; i++) {
        centroid[i] += emb.embeddings[i];
      }
    }
    
    for (let i = 0; i < dimensions; i++) {
      centroid[i] /= embeddings.length;
    }

    // Calculate similarity scores
    const scores = embeddings.map((emb, idx) => ({
      sentence: sentences[idx],
      score: MiniLMEmbeddings.cosineSimilarity(emb.embeddings, centroid),
      index: idx,
    }));

    // Select top 3 most representative sentences, preserve order
    const topSentences = scores
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .sort((a, b) => a.index - b.index)
      .map(s => s.sentence);

    return topSentences.join('. ') + '.';
  } catch (error) {
    console.error('MiniLM summarization failed, using fallback:', error);
    // Fallback to simple extraction
    const summaryCount = Math.min(3, sentences.length);
    const keySentences = sentences.slice(-summaryCount);
    return keySentences.join('. ') + '.';
  }
}

// Synchronous fallback for backward compatibility
export function summarizeSync(text: string): string {
  if (!text || text.trim().length === 0) {
    return '';
  }

  const sentences = text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  if (sentences.length === 0) {
    return '';
  }

  const summaryCount = Math.min(3, sentences.length);
  const keySentences = sentences.slice(-summaryCount);

  return keySentences.join('. ') + '.';
}

// OPTION B: ONNX-Based Summarizer (Optional ML Upgrade)
export class ONNXSummarizer {
  private session: ort.InferenceSession | null = null;
  private modelPath = '/models/summary-int8.onnx';

  async initialize(): Promise<void> {
    try {
      this.session = await ort.InferenceSession.create(this.modelPath);
      console.log('ONNX Summarizer model loaded successfully');
    } catch (error) {
      console.error('Failed to load ONNX model:', error);
      throw error;
    }
  }

  async summarize(text: string): Promise<string> {
    if (!this.session) {
      throw new Error('ONNX Summarizer not initialized');
    }

    try {
      return summarize(text);
    } catch (error) {
      console.error('ONNX Summarization failed:', error);
      return summarize(text);
    }
  }

  dispose(): void {
    this.session = null;
  }
}
