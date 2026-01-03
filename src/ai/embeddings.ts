import * as ort from 'onnxruntime-web';

interface EmbeddingResult {
  embeddings: Float32Array;
  dimensions: number;
}

export class MiniLMEmbeddings {
  private session: ort.InferenceSession | null = null;
  private tokenizer: any = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load tokenizer
      const tokenizerResponse = await fetch('/models/tokenizer.json');
      this.tokenizer = await tokenizerResponse.json();

      // Load ONNX model
      this.session = await ort.InferenceSession.create('/models/model_quantized.onnx', {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });

      this.isInitialized = true;
      console.log('✅ MiniLM model initialized successfully');
    } catch (error) {
      console.error('Failed to initialize MiniLM model:', error);
      throw error;
    }
  }

  private tokenize(text: string): number[] {
    // Simple whitespace tokenization + vocab lookup
    // For production, use @xenova/transformers or similar
    const tokens = text.toLowerCase().split(/\s+/);
    const vocab = this.tokenizer?.model?.vocab || {};
    
    // Add [CLS] token (101) at start, [SEP] token (102) at end
    const tokenIds = [101];
    
    for (const token of tokens) {
      const id = vocab[token] || vocab['[UNK]'] || 100;
      tokenIds.push(id);
    }
    
    tokenIds.push(102);
    
    return tokenIds;
  }

  async getEmbedding(text: string): Promise<EmbeddingResult> {
    if (!this.isInitialized || !this.session) {
      throw new Error('Model not initialized. Call initialize() first.');
    }

    try {
      // Tokenize input
      const tokenIds = this.tokenize(text);
      const maxLength = 128;
      const paddedTokenIds = new Array(maxLength).fill(0);
      for (let i = 0; i < Math.min(tokenIds.length, maxLength); i++) {
        paddedTokenIds[i] = tokenIds[i];
      }

      // Create attention mask (1 for real tokens, 0 for padding)
      const attentionMask = paddedTokenIds.map(id => id !== 0 ? 1 : 0);

      // Create tensors
      const inputIdsTensor = new ort.Tensor('int64', BigInt64Array.from(paddedTokenIds.map(BigInt)), [1, maxLength]);
      const attentionMaskTensor = new ort.Tensor('int64', BigInt64Array.from(attentionMask.map(BigInt)), [1, maxLength]);

      // Run inference
      const feeds = {
        input_ids: inputIdsTensor,
        attention_mask: attentionMaskTensor,
      };

      const results = await this.session.run(feeds);
      const output = results.last_hidden_state || results.logits;

      if (!output) {
        throw new Error('No output from model');
      }

      // Mean pooling: average the token embeddings
      const embeddings = output.data as Float32Array;
      const [, seqLength, hiddenSize] = output.dims as number[];
      
      const pooled = new Float32Array(hiddenSize);
      let validTokens = 0;

      for (let i = 0; i < seqLength; i++) {
        if (attentionMask[i] === 1) {
          for (let j = 0; j < hiddenSize; j++) {
            pooled[j] += embeddings[i * hiddenSize + j];
          }
          validTokens++;
        }
      }

      // Average
      for (let i = 0; i < hiddenSize; i++) {
        pooled[i] /= validTokens;
      }

      return {
        embeddings: pooled,
        dimensions: hiddenSize,
      };
    } catch (error) {
      console.error('Embedding generation failed:', error);
      throw error;
    }
  }

  // Calculate cosine similarity between two embeddings
  static cosineSimilarity(a: Float32Array, b: Float32Array): number {
    if (a.length !== b.length) {
      throw new Error('Embeddings must have same dimensions');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}

// Singleton instance
let embedder: MiniLMEmbeddings | null = null;

export async function getEmbedder(): Promise<MiniLMEmbeddings> {
  if (!embedder) {
    embedder = new MiniLMEmbeddings();
    await embedder.initialize();
  }
  return embedder;
}
