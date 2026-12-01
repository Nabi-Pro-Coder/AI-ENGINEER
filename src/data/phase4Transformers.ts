import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE4_TRANSFORMERS_LESSONS: Lesson[] = [
  {
    id: 'p4-nlp-tokenization-embeddings',
    phaseId: 'phase-4',
    moduleId: 'p4-m1',
    order: 1,
    title: 'NLP, Tokenization, Vocabulary, Embeddings & Positional Encoding',
    description: 'See how raw text turns into subword tokens, token IDs, semantic embedding vectors, and positional encodings.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: [
      'Natural language processing', 'Text preprocessing', 'Tokenization', 'Tokens',
      'Token IDs', 'Vocabulary', 'Embeddings', 'Word embeddings', 'Positional encoding',
    ],
    objectives: [
      'Explain why LLMs operate on subword tokens (BPE) rather than whole words or raw characters',
      'Trace text -> tokens -> integer token IDs -> dense embedding vectors',
      'Understand why Transformers add Positional Encoding to token embeddings',
    ],
    prerequisites: ['Tensors, PyTorch/TensorFlow, CNNs & Transfer Learning'],
    simpleExplanation:
      'Neural networks only understand numbers, not letters. First, a **Tokenizer** chops text into common subword pieces (`tokens`) and looks up each piece’s integer ID in a **Vocabulary**. Next, an **Embedding layer** converts each ID into a rich list of numbers capturing meaning ("king" sits near "queen"). Finally, **Positional Encoding** stamps each token with its seat number in the sentence so word order isn’t lost.',
    realLifeAnalogy:
      'Think of translating a concert seating chart: Tokenizer breaks attendees into ticketed guests (`token IDs`), Embeddings describe each guest’s personality traits as coordinates in a 3D room (so musicians cluster near musicians), and Positional Encoding writes their exact row and seat number on their badge.',
    technicalExplanation:
      'Modern LLMs use Byte-Pair Encoding (BPE) or SentencePiece with vocabularies of 32k–128k subwords—balancing sequence length against unknown-word resilience. `nn.Embedding(vocab_size, d_model)` is a lookup table of shape `(V, D)`. Because attention processes all tokens in parallel without recurrence, Transformers add sinusoidal or learned/rotary positional vectors (`RoPE`) so `"dog bites man"` differs from `"man bites dog"`.',
    vocabulary: [
      { term: 'Tokenization (BPE)', definition: 'Splitting text into frequent subword chunks mapped to integer Token IDs.' },
      { term: 'Vocabulary', definition: 'Fixed lookup dictionary mapping every known token string to a unique integer ID.' },
      { term: 'Embedding', definition: 'Learned dense vector (e.g., 768 or 4096 floats) encoding semantic meaning.' },
      { term: 'Positional Encoding', definition: 'Signal added/rotated into embeddings so attention knows token order.' },
    ],
    examples: [
      {
        title: 'Embedding Lookup + Positional Embedding in PyTorch',
        explanation: 'Exact input stage of GPT-style models.',
        code: `tok_emb = nn.Embedding(vocab_size, d_model)\npos_emb = nn.Embedding(max_seq_len, d_model)\nx = tok_emb(token_ids) + pos_emb(torch.arange(T))`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import torch
import torch.nn as nn

vocab = {"<unk>": 0, "ai": 1, "models": 2, "learn": 3}
sentence = "ai models learn"
ids = torch.tensor([[vocab.get(w, 0) for w in sentence.split()]])  # (1, 3)

tok_emb = nn.Embedding(num_embeddings=4, embedding_dim=8)
pos_emb = nn.Embedding(num_embeddings=16, embedding_dim=8)

positions = torch.arange(ids.shape[1])
x = tok_emb(ids) + pos_emb(positions)
print("Embedded input shape:", x.shape)  # (1, 3, 8)`,
      lineByLine: [
        { lines: 'Lines 4-6', explanation: 'Maps words to integer token IDs tensor of shape (batch=1, seq_len=3).' },
        { lines: 'Lines 8-9', explanation: 'Creates 8-dimensional token and positional embedding tables.' },
        { lines: 'Lines 11-12', explanation: 'Looks up meaning vectors and adds position vectors elementwise.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming 1 token equals 1 English word',
        why: 'Common words are 1 token, while rare/long words or code symbols split into 2–4 subword tokens (~0.75 words per token on average).',
        fix: 'Count tokens with the model’s actual tokenizer (e.g., tiktoken / Gemini countTokens).',
      },
    ],
    whyItMattersInAI:
      'Tokenization explains why LLMs struggle with counting letters inside words ("How many r’s in strawberry?") and directly determines API pricing and context-window budgets.',
    summary:
      'Text -> Subword Tokens -> Integer IDs -> Dense Embeddings + Positional Encodings -> Transformer Input Tensor `(B, T, d_model)`.',
    importantPoints: [
      'Embeddings map discrete IDs into continuous semantic vector space.',
      'Positional encoding preserves sequence order inside parallel attention.',
      'Token counts—not character counts—govern LLM cost and context limits.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Why do LLMs prefer subword BPE over character-level or whole-word vocabularies?', hint: 'Sequence length vs OOV.', solution: 'Whole-word explodes vocabulary size and fails on typos; char-level makes sequences too long. Subwords balance both.' },
      { id: 'ex2', prompt: 'If `vocab_size=50000` and `d_model=768`, what is the shape of the token embedding table?', hint: '(V, D)', solution: '(50000, 768)' },
      { id: 'ex3', prompt: 'What happens if you delete positional encodings from a Transformer?', hint: 'Bag-of-words.', solution: 'Self-attention becomes permutation-invariant ("bag of words"), unable to distinguish word order.' },
      { id: 'ex4', prompt: 'Roughly how many tokens is 300 English words?', hint: '~1.33 tokens per word.', solution: 'Roughly 400 tokens.' },
      { id: 'ex5', prompt: 'Given batch=4, seq_len=64, d_model=256, state the embedded tensor shape.', hint: '(B, T, C)', solution: '(4, 64, 256)' },
    ],
    challenge: {
      id: 'ch-p4-tok',
      title: 'Minimal Subword Vocabulary Encoder',
      difficulty: 'Intermediate',
      prompt: 'Write `encode_decode(text: str, vocab: dict[str, int]) -> tuple[list[int], str]` encoding lowercase words (defaulting unknown words to `vocab["<unk>"]`) and decoding IDs back.',
      starterCode: `def encode_decode(text: str, vocab: dict[str, int]) -> tuple[list[int], str]:
    # Encode words to IDs and decode back using reverse mapping
    pass
`,
      expectedBehavior: 'Handles both known and unknown tokens cleanly.',
      testCases: [{ input: '"ai rocks", {"<unk>":0, "ai":1}', expected: '([1, 0], "ai <unk>")' }],
      hints: ['inv = {v: k for k, v in vocab.items()}', 'ids = [vocab.get(w, vocab["<unk>"]) for w in text.lower().split()]'],
      lessonId: 'p4-nlp-tokenization-embeddings',
      phaseId: 'phase-4',
    },
    quiz: [
      {
        id: 'q4-nte-1',
        lessonId: 'p4-nlp-tokenization-embeddings',
        phaseId: 'phase-4',
        topic: 'Positional Encoding',
        type: 'mcq',
        question: 'Why do Transformers require positional encodings?',
        options: ['To compress text files', 'Because self-attention processes all tokens simultaneously with no built-in word order', 'To prevent negative gradients', 'To remove punctuation'],
        correctIndex: 1,
        explanation: 'Unlike RNNs, self-attention looks at all positions in parallel, so order must be injected explicitly.',
        wrongOptionExplanations: ['Not compression.', 'Correct.', 'Unrelated.', 'Not punctuation removal.'],
        difficulty: 2,
      },
      {
        id: 'q4-nte-2',
        lessonId: 'p4-nlp-tokenization-embeddings',
        phaseId: 'phase-4',
        topic: 'Tokenization',
        type: 'true_false',
        question: 'True or False: Every English word always maps to exactly 1 LLM token.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. Rare, compound, or technical words split into multiple subword tokens.',
        wrongOptionExplanations: ['Subword tokenizers split uncommon words.', 'Correct.'],
        difficulty: 1,
      },
      {
        id: 'q4-nte-3',
        lessonId: 'p4-nlp-tokenization-embeddings',
        phaseId: 'phase-4',
        topic: 'Embeddings',
        type: 'mcq',
        question: 'What does `nn.Embedding(1000, 128)` output for an input token ID tensor of shape `(8, 20)`?',
        options: ['(8, 1000)', '(8, 20, 128)', '(20, 128)', '(8, 20)'],
        correctIndex: 1,
        explanation: 'Each of the 8x20 token IDs is replaced by a 128-dimensional vector.',
        wrongOptionExplanations: ['Output logits have vocab dim, not embeddings.', 'Correct.', 'Lost batch dim.', 'Lost embedding dim.'],
        difficulty: 2,
      },
      {
        id: 'q4-nte-4',
        lessonId: 'p4-nlp-tokenization-embeddings',
        phaseId: 'phase-4',
        topic: 'Word Embeddings',
        type: 'scenario',
        question: 'Why do LLMs sometimes struggle to spell words backwards or count letters inside a single word?',
        options: ['GPUs cannot read ASCII', 'Models see whole subword token IDs rather than individual character letters', 'Embeddings erase vowels', 'Positional encoding only works on numbers'],
        correctIndex: 1,
        explanation: 'Because "strawberry" might be 2–3 token IDs, the model does not automatically inspect individual character positions.',
        wrongOptionExplanations: ['Irrelevant.', 'Correct.', 'Untrue.', 'Works on all tokens.'],
        difficulty: 3,
      },
      {
        id: 'q4-nte-5',
        lessonId: 'p4-nlp-tokenization-embeddings',
        phaseId: 'phase-4',
        topic: 'Vocabulary',
        type: 'mcq',
        question: 'What is the purpose of `<unk>` or byte-level fallback in tokenization?',
        options: ['Speed up matrix multiply', 'Handle out-of-vocabulary words/characters without crashing', 'Encrypt prompts', 'Reduce batch size'],
        correctIndex: 1,
        explanation: 'Fallback mechanisms ensure unseen characters or rare symbols can still be encoded.',
        wrongOptionExplanations: ['Not about speed.', 'Correct.', 'Not encryption.', 'Does not affect batch size.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Powers the tokenizer and embedding table in Character/Subword Text Generator and Mini-GPT.',
    youtubeResources: [
      ytSearch('yt-p4-nte', 'Let\'s Build the GPT Tokenizer', 'Andrej Karpathy', 'Andrej Karpathy Let\'s build the GPT Tokenizer', 'Deep, hands-on masterclass on BPE tokenization and token quirks.', 'Intermediate', '2h 13m', 'Tokenization'),
    ],
    documentationResources: [
      docLink('doc-p4-nte', 'Hugging Face LLM Course — Tokenizers', 'Hugging Face', 'https://huggingface.co/learn/nlp-course/chapter2/4', 'course', 'Free interactive guide to subword tokenization.'),
    ],
    relatedLessonIds: ['p3-tensors-pytorch-cnn', 'p4-attention-transformer'],
    skillTags: ['nlp', 'transformers', 'llms'],
  },
  {
    id: 'p4-attention-transformer',
    phaseId: 'phase-4',
    moduleId: 'p4-m2',
    order: 2,
    title: 'Attention, Self-Attention, Multi-Head Attention & Transformers',
    description: 'Master Query-Key-Value scaled dot-product attention, causal masking, Multi-Head Attention, and Encoder vs Decoder Transformers.',
    difficulty: 'Advanced',
    durationMinutes: 45,
    contentStatus: 'complete',
    subtopics: ['Attention', 'Self-attention', 'Multi-head attention', 'Transformer architecture', 'Encoder', 'Decoder'],
    objectives: [
      'Explain Query (Q), Key (K), and Value (V) projections in Scaled Dot-Product Attention',
      'Understand why dividing by sqrt(d_k) stabilizes Softmax gradients',
      'Compare Encoder-only (BERT), Decoder-only (GPT), and Encoder-Decoder architectures',
    ],
    prerequisites: ['NLP, Tokenization, Vocabulary, Embeddings & Positional Encoding'],
    simpleExplanation:
      'In the sentence `"The animal didn’t cross the street because it was too tired"`, what does `"it"` refer to? **Self-Attention** lets every token look across the entire sentence and ask: "Who relates to me?" Each token creates a **Query** (what I’m looking for), a **Key** (what I advertise), and a **Value** (what information I share). **Multi-Head Attention** runs several attention lenses in parallel—one tracking grammar, another tracking pronouns, another tracking meaning.',
    realLifeAnalogy:
      'Think of searching a library: your search phrase is the **Query**, book spine labels are **Keys**, and the book contents you blend into your notes are **Values**. If book labels match your query strongly, you pay high attention weight to those books.',
    technicalExplanation:
      'Scaled Dot-Product Attention computes $\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}} + M\\right)V$. Dividing by $\\sqrt{d_k}$ keeps dot-product variance near 1 so Softmax doesn’t saturate. In Decoder-only LLMs, mask $M$ sets upper-triangular future entries to $-\\infty$ (causal masking) so token $t$ cannot peek at $t+1$. Transformer blocks wrap Multi-Head Attention and an MLP in residual connections + LayerNorm.',
    vocabulary: [
      { term: 'Q, K, V', definition: 'Linear projections of each token embedding used to match queries against keys and aggregate values.' },
      { term: 'Causal Mask', definition: 'Lower-triangular mask blocking attention to future tokens during autoregressive training.' },
      { term: 'Multi-Head Attention', definition: 'Splitting d_model into h parallel subspaces so the model attends to multiple relationship types at once.' },
      { term: 'Encoder vs Decoder', definition: 'Encoders use bidirectional attention (classification/embeddings); Decoders use causal masked attention (generation).' },
    ],
    examples: [
      {
        title: 'Scaled Dot-Product Attention in 5 lines of PyTorch',
        explanation: 'Core equation of modern AI.',
        code: `scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_k)
scores = scores.masked_fill(tril[:T, :T] == 0, float("-inf"))
weights = F.softmax(scores, dim=-1)
out = weights @ V`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import torch
import torch.nn.functional as F
import math

B, T, C = 1, 4, 8
x = torch.randn(B, T, C)
Q = x
K = x
V = x

scores = (Q @ K.transpose(-2, -1)) / math.sqrt(C)
mask = torch.tril(torch.ones(T, T))
scores = scores.masked_fill(mask == 0, float("-inf"))
attn_weights = F.softmax(scores, dim=-1)
out = attn_weights @ V
print("Attention weights row 0:", attn_weights[0, 0].tolist())
print("Output shape:", out.shape)`,
      lineByLine: [
        { lines: 'Lines 5-9', explanation: 'Creates dummy sequence tensor (B=1, T=4, C=8) for Q, K, V.' },
        { lines: 'Line 11', explanation: 'Computes pairwise token affinities scaled by 1/sqrt(d_k).' },
        { lines: 'Lines 12-13', explanation: 'Applies causal lower-triangular mask so future positions get -inf.' },
        { lines: 'Lines 14-15', explanation: 'Softmax normalizes each row to sum to 1.0, then blends Values V.' },
      ],
    },
    diagram: {
      type: 'image',
      src: '/src/assets/images/diagram_transformer_attention_1796136799493.jpg',
      caption: 'Transformer Self-Attention Pathways linking parallel token representations',
    },
    commonMistakes: [
      {
        mistake: 'Setting masked positions to `0` BEFORE `softmax()` instead of `-inf`',
        why: '$e^0 = 1$, so Softmax still gives positive attention weight to future tokens!',
        fix: 'Fill masked positions with `float("-inf")` before `softmax` so $e^{-\\infty} = 0$.',
      },
    ],
    whyItMattersInAI:
      'Self-attention replaced sequential RNNs, unlocking massive GPU parallelization and powering every frontier LLM, multimodal model, and embedding model today.',
    summary:
      'Attention dynamically routes information across tokens via $Q, K, V$; causal masking prevents future leakage in Decoders; Multi-Head Attention captures diverse relationships simultaneously.',
    importantPoints: [
      'Always mask with -inf BEFORE Softmax, never with 0.',
      'Scaling by 1/sqrt(d_k) prevents vanishing gradients in Softmax.',
      'Residual connections (x + sublayer(x)) allow deep Transformers (100+ layers) to train stably.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'If `d_model = 512` and `num_heads = 8`, what is `head_dim (d_k)`?', hint: '512 / 8', solution: '64' },
      { id: 'ex2', prompt: 'Why does causal masking use `float("-inf")` instead of `0.0` before Softmax?', hint: 'e^0 = 1.', solution: 'exp(-inf) = 0 guarantees zero probability weight on future tokens.' },
      { id: 'ex3', prompt: 'Given Q, K of shape `(2, 10, 64)`, what is the shape of `Q @ K.transpose(-2, -1)`?', hint: '(B, T, d_k) @ (B, d_k, T)', solution: '(2, 10, 10) attention score matrix.' },
      { id: 'ex4', prompt: 'Which Transformer variant powers BERT/embedding models vs GPT/Gemini?', hint: 'Bidirectional vs causal.', solution: 'Encoders (bidirectional) power BERT/embeddings; Decoders (causal) power autoregressive LLMs like GPT.' },
      { id: 'ex5', prompt: 'Why is self-attention O(T^2) in memory/compute with sequence length T?', hint: 'Every token attends to every token.', solution: 'Building the T x T attention matrix requires T^2 pairwise dot products.' },
    ],
    challenge: {
      id: 'ch-p4-attn',
      title: 'Causal Mask Generator',
      difficulty: 'Advanced',
      prompt: 'Write `causal_mask(t: int) -> list[list[int]]` returning a `t x t` lower-triangular matrix of 1s (allowed) and 0s (masked).',
      starterCode: `def causal_mask(t: int) -> list[list[int]]:
    # Return t x t lower triangular matrix
    pass
`,
      expectedBehavior: 'Row i has 1s for j <= i and 0s for j > i.',
      testCases: [{ input: 't=3', expected: '[[1, 0, 0], [1, 1, 0], [1, 1, 1]]' }],
      hints: ['[[1 if j <= i else 0 for j in range(t)] for i in range(t)]'],
      lessonId: 'p4-attention-transformer',
      phaseId: 'phase-4',
    },
    quiz: [
      {
        id: 'q4-at-1',
        lessonId: 'p4-attention-transformer',
        phaseId: 'phase-4',
        topic: 'Scaling Factor',
        type: 'mcq',
        question: 'Why does Scaled Dot-Product Attention divide `Q @ K^T` by `sqrt(d_k)`?',
        options: ['To convert float32 to int8', 'To prevent large dot products from pushing Softmax into near-zero gradient saturation', 'To double sequence length', 'To sort tokens alphabetically'],
        correctIndex: 1,
        explanation: 'Large d_k increases dot-product variance, making Softmax spiky with tiny gradients.',
        wrongOptionExplanations: ['Not quantization.', 'Correct.', 'Does not alter T.', 'Unrelated.'],
        difficulty: 3,
      },
      {
        id: 'q4-at-2',
        lessonId: 'p4-attention-transformer',
        phaseId: 'phase-4',
        topic: 'Causal Masking',
        type: 'debugging',
        question: 'If you mask future tokens by setting them to `0` right before `softmax()`, what goes wrong?',
        options: ['Division by zero', 'e^0 = 1, so the model still attends to future tokens (data leakage)', 'All weights become NaN', 'Output tensor collapses to 1D'],
        correctIndex: 1,
        explanation: 'You must fill masked entries with -infinity so exp(-inf) = 0 after Softmax.',
        wrongOptionExplanations: ['No div by zero.', 'Correct.', 'Only -inf on an entire row could cause NaN.', 'Shape stays intact.'],
        difficulty: 3,
      },
      {
        id: 'q4-at-3',
        lessonId: 'p4-attention-transformer',
        phaseId: 'phase-4',
        topic: 'Multi-Head Attention',
        type: 'true_false',
        question: 'True or False: Multi-Head Attention runs multiple independent attention projections in parallel so tokens can track different syntactic and semantic links simultaneously.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Each head learns its own Q/K/V subspaces.',
        wrongOptionExplanations: ['Correct.', 'Multiple heads capture diverse patterns.'],
        difficulty: 2,
      },
      {
        id: 'q4-at-4',
        lessonId: 'p4-attention-transformer',
        phaseId: 'phase-4',
        topic: 'Complexity',
        type: 'mcq',
        question: 'How does standard self-attention compute/memory scale as context window length `T` grows?',
        options: ['O(1)', 'O(T)', 'O(T^2)', 'O(log T)'],
        correctIndex: 2,
        explanation: 'Standard attention compares every pair of tokens in a T x T matrix, scaling quadratically.',
        wrongOptionExplanations: ['Depends on T.', 'Linear attention is an approximation.', 'Correct.', 'Not logarithmic.'],
        difficulty: 3,
      },
      {
        id: 'q4-at-5',
        lessonId: 'p4-attention-transformer',
        phaseId: 'phase-4',
        topic: 'Architectures',
        type: 'mcq',
        question: 'Which Transformer family powers autoregressive text generation like GPT?',
        options: ['Encoder-only', 'Decoder-only with causal masking', 'CNN-only', 'K-Means'],
        correctIndex: 1,
        explanation: 'GPT models are decoder-only Transformers predicting the next token left-to-right.',
        wrongOptionExplanations: ['Encoders like BERT are bidirectional.', 'Correct.', 'Not CNN.', 'Not clustering.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Core building block implemented in Mini-GPT Transformer From Scratch.',
    youtubeResources: [
      ytSearch('yt-p4-at', 'Attention in Transformers Visually Explained', '3Blue1Brown', '3Blue1Brown Attention in transformers visually explained', 'Extraordinary visual walkthrough of Q, K, V and attention.', 'Intermediate', '26m', 'Self-attention'),
      ytSearch('yt-p4-at2', 'Let\'s Build GPT: From Scratch in Code', 'Andrej Karpathy', 'Andrej Karpathy Let\'s build GPT from scratch', 'Step-by-step PyTorch implementation of causal self-attention and GPT.', 'Advanced', '1h 56m', 'Build GPT-like models'),
    ],
    documentationResources: [
      docLink('doc-p4-at', 'Attention Is All You Need (Original Paper PDF)', 'arXiv', 'https://arxiv.org/pdf/1706.03762', 'pdf', 'The seminal 2017 Transformer architecture paper.'),
    ],
    relatedLessonIds: ['p4-nlp-tokenization-embeddings', 'p4-gpt-llm-inference'],
    skillTags: ['transformers', 'llms', 'deep_learning'],
  },
  {
    id: 'p4-gpt-llm-inference',
    phaseId: 'phase-4',
    moduleId: 'p4-m3',
    order: 3,
    title: 'GPT Architecture, Pretraining, Inference & LLM Limitations',
    description: 'Learn how next-token prediction pretrains GPT models, how context windows and temperature govern inference, and why hallucinations occur.',
    difficulty: 'Intermediate',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: [
      'GPT architecture', 'Next-token prediction', 'Pretraining', 'Training data',
      'Context windows', 'Temperature', 'Inference', 'Hallucination', 'LLM limitations', 'Build GPT-like models',
    ],
    objectives: [
      'Explain how self-supervised next-token prediction turns trillions of web tokens into general knowledge',
      'Control output creativity vs determinism using temperature, top-k, and top-p',
      'Identify why hallucinations happen and why LLMs have context-window and knowledge-cutoff limits',
    ],
    prerequisites: ['Attention, Self-Attention, Multi-Head Attention & Transformers'],
    simpleExplanation:
      'During **pretraining**, a GPT model reads massive text corpora and plays one game trillions of times: "Given the previous words, predict the very next token." At **inference**, it generates replies one token at a time, appending each new token back to the **context window**. **Temperature** controls randomness: low temperature picks the safest likely word; high temperature takes creative risks. Because LLMs predict plausible patterns rather than checking a live database, they can **hallucinate** confident-sounding falsehoods.',
    realLifeAnalogy:
      'Think of an ultra-well-read improv actor who finishes any sentence fluently. At temperature 0.1, they give the textbook answer; at temperature 1.3, they improvise wildly. Without reference notes in front of them (RAG), they might smoothly invent a plausible-sounding fake citation (hallucination).',
    technicalExplanation:
      'Autoregressive training shifts sequences by 1 token ($X = s_{0:T-1}$, $Y = s_{1:T}$) and minimizes cross-entropy across all $T$ positions simultaneously in one forward pass. During inference, KV-caching stores prior Key/Value tensors to avoid recomputing past tokens. Sampling divides logits by temperature $\\tau$ before Softmax: $P_i = \\text{softmax}(z_i / \\tau)$. Hallucinations stem from probabilistic next-token sampling without grounded verification, outdated pretraining cutoffs, and sycophancy.',
    vocabulary: [
      { term: 'Next-Token Prediction', definition: 'Self-supervised objective predicting token t+1 from tokens 1..t.' },
      { term: 'Context Window', definition: 'Maximum combined input + output tokens a model can attend to at once.' },
      { term: 'Temperature', definition: 'Logit divisor controlling sampling randomness (lower = focused, higher = diverse).' },
      { term: 'Hallucination', definition: 'Fluent, confident model output that is factually false or ungrounded.' },
    ],
    examples: [
      {
        title: 'Temperature Sampling in PyTorch',
        explanation: 'Lower temperature sharpens the probability peak.',
        code: `logits = torch.tensor([2.0, 1.0, 0.1])\nprint("T=0.2:", torch.softmax(logits / 0.2, dim=-1))\nprint("T=1.5:", torch.softmax(logits / 1.5, dim=-1))`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import torch
import torch.nn.functional as F

def generate_tokens(next_logit_fn, start_ids: list[int], max_new: int, temperature: float = 0.7):
    ids = list(start_ids)
    for _ in range(max_new):
        logits = next_logit_fn(ids)
        if temperature <= 0.01:
            next_id = int(torch.argmax(logits))
        else:
            probs = F.softmax(logits / temperature, dim=-1)
            next_id = int(torch.multinomial(probs, num_samples=1))
        ids.append(next_id)
    return ids`,
      lineByLine: [
        { lines: 'Lines 4-5', explanation: 'Takes a token-prediction function, seed tokens, generation length, and temperature.' },
        { lines: 'Lines 7-9', explanation: 'Greedy decoding when temperature is near 0 (picks single highest logit).' },
        { lines: 'Lines 10-12', explanation: 'Scales logits by temperature, converts to probabilities, and samples next token.' },
        { lines: 'Line 13', explanation: 'Appends generated token so the next step conditions on it (autoregressive).' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Treating an LLM as a factual database without grounding',
        why: 'Pretrained weights compress statistical patterns, not verified exact facts for private or recent events.',
        fix: 'Ground factual apps using RAG, tool calling, and structured citations.',
      },
    ],
    whyItMattersInAI:
      'Understanding pretraining, context windows, sampling, and hallucinations bridges raw model architecture (Phase 4) with Prompt Engineering & RAG (Phase 5).',
    summary:
      'GPT models learn world patterns via next-token pretraining, generate outputs autoregressively within context windows, tune randomness via temperature, and require grounding to curb hallucinations.',
    importantPoints: [
      'Lower temperature (0.0–0.3) for coding, JSON, and factual QA; higher (0.7–1.0) for brainstorming.',
      'Context window includes system prompt + history + retrieved docs + generated output.',
      'Hallucinations are reduced—not magically eliminated—by RAG and verification tools.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'In next-token training on `[10, 20, 30, 40]`, what are the input `X` and target `Y` sequences?', hint: 'Shift by 1.', solution: 'X = [10, 20, 30], Y = [20, 30, 40].' },
      { id: 'ex2', prompt: 'What happens to token probabilities as temperature approaches 0?', hint: 'Greedy argmax.', solution: 'All probability mass concentrates on the single highest-scoring token.' },
      { id: 'ex3', prompt: 'List 3 real-world limitations of base pretrained LLMs.', hint: 'Knowledge cutoff, hallucinations, context/math.', solution: '1. Stale knowledge cutoff, 2. Hallucinations, 3. Limited context window & lack of live tool access.' },
      { id: 'ex4', prompt: 'Why is KV caching critical during multi-token generation?', hint: 'Avoids recomputation.', solution: 'It caches previously computed Keys and Values so generating token N only computes attention for the newest token.' },
      { id: 'ex5', prompt: 'Which temperature setting fits a strict JSON extraction API best: 0.0 or 1.2?', hint: 'Determinism.', solution: '0.0 (or very low) for consistent, valid JSON structure.' },
    ],
    challenge: {
      id: 'ch-p4-temp',
      title: 'Temperature-Scaled Softmax',
      difficulty: 'Intermediate',
      prompt: 'Write `softmax_temp(logits: list[float], temp: float) -> list[float]` returning temperature-scaled probabilities rounded to 4 decimals.',
      starterCode: `import math

def softmax_temp(logits: list[float], temp: float = 1.0) -> list[float]:
    # Scale by temp, subtract max for numerical stability, exponentiate and normalize
    pass
`,
      expectedBehavior: 'Stable probabilities summing to ~1.0.',
      testCases: [{ input: 'logits=[1.0, 1.0], temp=0.5', expected: '[0.5, 0.5]' }],
      hints: ['scaled = [x / temp for x in logits]', 'm = max(scaled); exps = [math.exp(v - m) for v in scaled]'],
      lessonId: 'p4-gpt-llm-inference',
      phaseId: 'phase-4',
    },
    quiz: [
      {
        id: 'q4-gli-1',
        lessonId: 'p4-gpt-llm-inference',
        phaseId: 'phase-4',
        topic: 'Pretraining',
        type: 'mcq',
        question: 'What training objective teaches a base GPT model language fluency and world knowledge?',
        options: ['K-Means clustering', 'Next-token prediction (causal language modeling)', 'Image classification', 'Manual rule coding'],
        correctIndex: 1,
        explanation: 'Predicting the next token across massive text forces the model to learn grammar, facts, and reasoning patterns.',
        wrongOptionExplanations: ['Unsupervised clustering.', 'Correct.', 'Vision task.', 'Manual rules are not ML.'],
        difficulty: 1,
      },
      {
        id: 'q4-gli-2',
        lessonId: 'p4-gpt-llm-inference',
        phaseId: 'phase-4',
        topic: 'Temperature',
        type: 'mcq',
        question: 'Setting `temperature = 0` during inference results in:',
        options: ['Completely random words', 'Deterministic greedy selection of the highest-probability token', 'Infinite context window', 'Model fine-tuning'],
        correctIndex: 1,
        explanation: 'Near-zero temperature removes sampling randomness and picks argmax.',
        wrongOptionExplanations: ['High temperature increases randomness.', 'Correct.', 'Context window is architectural.', 'Inference does not update weights.'],
        difficulty: 1,
      },
      {
        id: 'q4-gli-3',
        lessonId: 'p4-gpt-llm-inference',
        phaseId: 'phase-4',
        topic: 'Hallucinations',
        type: 'true_false',
        question: 'True or False: Increasing model temperature usually reduces hallucinations and makes factual answers safer.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. Higher temperature increases sampling of lower-probability tokens, which increases creative drift and hallucination risk.',
        wrongOptionExplanations: ['Higher randomness increases risk of fabricated details.', 'Correct.'],
        difficulty: 2,
      },
      {
        id: 'q4-gli-4',
        lessonId: 'p4-gpt-llm-inference',
        phaseId: 'phase-4',
        topic: 'Context Window',
        type: 'mcq',
        question: 'Which tokens count toward an LLM request’s context window limit?',
        options: ['Only the user message', 'System prompt + conversation history + retrieved context + generated output', 'Only the assistant reply', 'Only punctuation'],
        correctIndex: 1,
        explanation: 'The entire prompt sequence plus newly generated tokens sit together inside the context window.',
        wrongOptionExplanations: ['Includes system and history too.', 'Correct.', 'Input tokens also count.', 'All tokens count.'],
        difficulty: 2,
      },
      {
        id: 'q4-gli-5',
        lessonId: 'p4-gpt-llm-inference',
        phaseId: 'phase-4',
        topic: 'KV Cache',
        type: 'scenario',
        question: 'Why does generating a 1,000-token reply stay fast instead of slowing quadratically at every single new word?',
        options: ['The model forgets all prior tokens', 'KV caching stores past Key/Value tensors so only the new token is projected', 'Temperature skips tokens', 'BPE deletes spaces'],
        correctIndex: 1,
        explanation: 'KV caching avoids recomputing K and V for earlier tokens on each generation step.',
        wrongOptionExplanations: ['It attends to past tokens via cache.', 'Correct.', 'Temperature only scales logits.', 'Unrelated.'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Powers Text Generator, AI Assistant ContextManager, and Mini-GPT Experiments.',
    youtubeResources: [
      ytSearch('yt-p4-gli', 'Intro to Large Language Models', 'Andrej Karpathy', 'Andrej Karpathy Intro to Large Language Models', 'Accessible 1-hour overview of LLM pretraining, RLHF, scaling, and security.', 'Beginner', '1h 0m', 'LLMs overview'),
    ],
    documentationResources: [
      docLink('doc-p4-gli', 'Illustrated Transformer — Jay Alammar', 'jalammar.github.io', 'https://jalammar.github.io/illustrated-transformer/', 'course', 'Classic visual breakdown of Transformer encoders, decoders, and attention.'),
    ],
    relatedLessonIds: ['p4-attention-transformer', 'p5-prompt-engineering-apis'],
    skillTags: ['llms', 'transformers'],
  },
];
