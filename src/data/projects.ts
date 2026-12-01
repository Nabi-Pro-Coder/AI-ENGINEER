import { AcademyProject } from '../types/academy';

export const ACADEMY_PROJECTS: AcademyProject[] = [
  // Phase 1: Python Programming
  {
    id: 'proj-calculator',
    phaseId: 'phase-1',
    title: 'CLI Smart Calculator',
    difficulty: 'Beginner',
    goal: 'Build an interactive command-line calculator supporting basic arithmetic, power, modulo, and clean error handling for division by zero.',
    requirements: [
      'Accept two numbers and an operator (+, -, *, /, **, %)',
      'Validate numeric input with try/except ValueError',
      'Prevent ZeroDivisionError gracefully',
      'Allow continuous calculations until the user types "exit"',
    ],
    skillsRequired: ['python', 'programming_logic'],
    steps: [
      { id: 's1', title: 'Design operation functions', detail: 'Write pure functions add, subtract, multiply, divide, and power.' },
      { id: 's2', title: 'Build input parser loop', detail: 'Use a while True loop with input() and strip/lower normalization.' },
      { id: 's3', title: 'Add exception safety', detail: 'Wrap float conversion in try/except and guard against denominator == 0.' },
      { id: 's4', title: 'Keep calculation history', detail: 'Store formatted result strings in a Python list and display on "history".' },
    ],
    architecture: 'Single-file modular CLI script with a dispatch dictionary mapping operator strings to functions.',
    tools: ['Python 3.11+', 'Built-in functions', 'Dictionary dispatch'],
    starterCode: `def add(a: float, b: float) -> float:
    return a + b

def divide(a: float, b: float) -> float:
    if b == 0:
        raise ValueError("Cannot divide by zero.")
    return a / b

def main():
    operations = {"+": add, "/": divide}
    print("Smart Calculator — type 'exit' to quit")
    # TODO: Add loop, remaining operators, and try/except

if __name__ == "__main__":
    main()`,
    completionCriteria: [
      'All 6 operators produce exact numeric results',
      'Invalid text input never crashes the program',
      'History command prints all past calculations in order',
    ],
    testingGuide: 'Test normal inputs (12 / 4), zero division (10 / 0), non-numeric input ("abc"), and exit command.',
    optionalExtensions: ['Add expression history export to a .txt file', 'Support square root using math.sqrt'],
  },
  {
    id: 'proj-guessing-game',
    phaseId: 'phase-1',
    title: 'Adaptive Number Guessing Game',
    difficulty: 'Beginner',
    goal: 'Create a replayable guessing game using random numbers, attempt tracking, and difficulty tiers.',
    requirements: [
      'Generate a secret integer with random.randint',
      'Offer Easy (1-50), Medium (1-100), and Hard (1-500) modes',
      'Give directional hints ("Too high" / "Too low") and track best score',
    ],
    skillsRequired: ['python', 'programming_logic'],
    steps: [
      { id: 's1', title: 'Setup difficulty configuration', detail: 'Store max range and max attempts in a dictionary.' },
      { id: 's2', title: 'Implement game loop', detail: 'Use while loop with remaining attempts counter and break on win.' },
      { id: 's3', title: 'Track high score', detail: 'Save fewest attempts per session and display after each round.' },
    ],
    architecture: 'Procedural loop controller separated into choose_difficulty() and play_round().',
    tools: ['Python 3', 'random module'],
    starterCode: `import random

def play_round(max_num: int, max_attempts: int) -> bool:
    secret = random.randint(1, max_num)
    attempts = 0
    # TODO: Implement guess loop and hints
    return False`,
    completionCriteria: ['Correctly terminates on win or out of attempts', 'Supports replaying without restarting script'],
    testingGuide: 'Play through winning in 1 guess, losing after max attempts, and entering out-of-range numbers.',
    optionalExtensions: ['Persist best score to a JSON file'],
  },
  {
    id: 'proj-score-analyzer',
    phaseId: 'phase-1',
    title: 'Student Score Analyzer',
    difficulty: 'Beginner',
    goal: 'Analyze student exam records from CSV/dictionaries to compute averages, percentiles, top performers, and grade distributions.',
    requirements: [
      'Load student scores using dictionaries or Pandas/CSV',
      'Compute mean, median, min, max, and letter grades',
      'Identify students needing extra coaching (< 60%)',
    ],
    skillsRequired: ['python', 'data_analysis'],
    steps: [
      { id: 's1', title: 'Define dataset schema', detail: 'Represent students as a list of dicts with name and subject scores.' },
      { id: 's2', title: 'Compute summary statistics', detail: 'Write functions for average, pass rate, and subject difficulty.' },
      { id: 's3', title: 'Generate report', detail: 'Format a clean summary table and export to CSV.' },
    ],
    architecture: 'Data ingestion -> transformation helpers -> formatted CLI/CSV report.',
    tools: ['Python', 'csv / statistics / Pandas'],
    starterCode: `students = [
    {"name": "Aarav", "math": 88, "python": 94, "ml": 79},
    {"name": "Maya", "math": 92, "python": 85, "ml": 91},
]
# TODO: Compute each student's average and class top performer`,
    completionCriteria: ['Accurate averages per student and per subject', 'Handles empty score lists cleanly'],
    testingGuide: 'Verify calculations against hand-computed averages and test tie-breaking.',
    optionalExtensions: ['Plot score bar chart with Matplotlib'],
  },
  {
    id: 'proj-expense-tracker',
    phaseId: 'phase-1',
    title: 'Persistent Expense Tracker',
    difficulty: 'Beginner',
    goal: 'Build an OOP-powered expense tracker that persists transactions in JSON and summarizes spending by category.',
    requirements: [
      'Model Expense as a Python class with validation',
      'Save and load records using JSON file handling',
      'Compute total spend and category breakdown',
    ],
    skillsRequired: ['python', 'programming_logic', 'data_analysis'],
    steps: [
      { id: 's1', title: 'Create Expense & Tracker classes', detail: 'Encapsulate amount validation (>0) and category tagging.' },
      { id: 's2', title: 'Add JSON persistence', detail: 'Load on startup and save after every new expense.' },
      { id: 's3', title: 'Build analytics summary', detail: 'Aggregate spend by category using dictionaries.' },
    ],
    architecture: 'OOP domain model (Expense, ExpenseLedger) backed by local JSON storage.',
    tools: ['Python OOP', 'json', 'pathlib'],
    starterCode: `import json
from pathlib import Path

class Expense:
    def __init__(self, title: str, amount: float, category: str):
        if amount <= 0:
            raise ValueError("Amount must be positive")
        self.title = title
        self.amount = amount
        self.category = category`,
    completionCriteria: ['Data survives program restart', 'Negative amounts raise clear validation errors'],
    testingGuide: 'Add 3 expenses across 2 categories, restart script, confirm totals match.',
    optionalExtensions: ['Export monthly summary chart with Matplotlib'],
  },

  // Phase 2: Machine Learning
  {
    id: 'proj-house-price',
    phaseId: 'phase-2',
    title: 'House Price Prediction Pipeline',
    difficulty: 'Intermediate',
    goal: 'Train and evaluate a regression pipeline predicting housing prices from square footage, rooms, location, and age.',
    requirements: [
      'Perform train/test split before fitting scalers or encoders',
      'Build a Scikit-learn ColumnTransformer + Pipeline',
      'Compare Linear Regression vs Random Forest Regressor using RMSE and R2',
    ],
    skillsRequired: ['machine_learning', 'data_analysis', 'python'],
    steps: [
      { id: 's1', title: 'Explore and clean dataset', detail: 'Handle missing values and inspect feature distributions.' },
      { id: 's2', title: 'Feature engineering', detail: 'Create price-per-sqft / room-ratio features and one-hot encode categories.' },
      { id: 's3', title: 'Train & cross-validate', detail: 'Evaluate with 5-fold CV and inspect residual errors.' },
    ],
    architecture: 'Scikit-learn Pipeline (SimpleImputer -> StandardScaler / OneHotEncoder -> Regressor).',
    tools: ['Pandas', 'Scikit-learn', 'NumPy', 'Matplotlib'],
    starterCode: `from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor

# TODO: Load dataset, split X/y, build pipeline, and evaluate RMSE`,
    completionCriteria: ['Zero data leakage between train and test splits', 'Prints RMSE, MAE, and R2 on holdout test set'],
    testingGuide: 'Verify pipeline predicts reasonable prices on unseen synthetic house profiles.',
    optionalExtensions: ['Save trained pipeline with joblib and build a prediction CLI'],
  },
  {
    id: 'proj-student-performance',
    phaseId: 'phase-2',
    title: 'Student Performance Predictor',
    difficulty: 'Intermediate',
    goal: 'Predict final exam pass/fail outcomes and numeric scores from study hours, attendance, and practice quiz history.',
    requirements: [
      'Solve both classification (Pass/Fail) and regression (Score)',
      'Evaluate precision, recall, F1, and confusion matrix',
      'Inspect feature importances to explain key drivers',
    ],
    skillsRequired: ['machine_learning', 'data_analysis', 'mathematics'],
    steps: [
      { id: 's1', title: 'Prepare labeled features', detail: 'Clean attendance and quiz columns and check class balance.' },
      { id: 's2', title: 'Train Logistic Regression & Decision Tree', detail: 'Compare interpretability vs accuracy.' },
      { id: 's3', title: 'Analyze errors', detail: 'Plot confusion matrix and inspect false negatives.' },
    ],
    architecture: 'Dual-task tabular ML workflow with shared preprocessing.',
    tools: ['Scikit-learn', 'Pandas', 'Matplotlib'],
    starterCode: `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
# TODO: Fit classifier and print classification_report`,
    completionCriteria: ['Reports precision, recall, F1, and confusion matrix', 'Identifies top 3 predictive features'],
    testingGuide: 'Check class imbalance handling and verify metric calculations.',
    optionalExtensions: ['Tune regularization parameter C via GridSearchCV'],
  },
  {
    id: 'proj-spam-classifier',
    phaseId: 'phase-2',
    title: 'SMS & Email Spam Classifier',
    difficulty: 'Intermediate',
    goal: 'Build a text classification model using TF-IDF vectorization and Naive Bayes / Logistic Regression.',
    requirements: [
      'Clean and normalize raw message text',
      'Vectorize text with TfidfVectorizer',
      'Optimize threshold to minimize false positives on legitimate messages',
    ],
    skillsRequired: ['machine_learning', 'nlp', 'python'],
    steps: [
      { id: 's1', title: 'Text preprocessing', detail: 'Lowercase, strip punctuation, and split train/test.' },
      { id: 's2', title: 'TF-IDF + Classifier pipeline', detail: 'Chain TfidfVectorizer with MultinomialNB and LogisticRegression.' },
      { id: 's3', title: 'Threshold & error analysis', detail: 'Inspect misclassified messages and tune precision vs recall.' },
    ],
    architecture: 'Text Normalization -> TF-IDF Sparse Matrix -> Linear Classifier.',
    tools: ['Scikit-learn', 'TfidfVectorizer', 'Pandas'],
    starterCode: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

model = make_pipeline(TfidfVectorizer(stop_words="english"), MultinomialNB())`,
    completionCriteria: ['Achieves >95% precision on spam detection', 'Supports single-message inference function'],
    testingGuide: 'Test adversarial spam messages and legitimate messages containing words like "free" or "offer".',
    optionalExtensions: ['Add n-gram features (ngram_range=(1, 2))'],
  },
  {
    id: 'proj-recommender',
    phaseId: 'phase-2',
    title: 'Content & Course Recommendation System',
    difficulty: 'Intermediate',
    goal: 'Build a cosine-similarity recommendation engine suggesting relevant AI lessons or movies based on item features.',
    requirements: [
      'Convert item metadata/tags into TF-IDF or embedding vectors',
      'Compute pairwise cosine similarity matrix',
      'Return top-K ranked recommendations excluding the query item',
    ],
    skillsRequired: ['machine_learning', 'mathematics', 'data_analysis'],
    steps: [
      { id: 's1', title: 'Build feature matrix', detail: 'Combine title, tags, and category descriptions.' },
      { id: 's2', title: 'Compute cosine similarity', detail: 'Use sklearn.metrics.pairwise.cosine_similarity.' },
      { id: 's3', title: 'Rank & filter results', detail: 'Sort similarity scores descending and return top 5.' },
    ],
    architecture: 'Item Feature Matrix -> Cosine Similarity -> Top-K Ranker.',
    tools: ['NumPy', 'Scikit-learn', 'Pandas'],
    starterCode: `from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def recommend(item_idx: int, feature_matrix: np.ndarray, top_k: int = 5):
    sims = cosine_similarity(feature_matrix[item_idx:item_idx+1], feature_matrix)[0]
    # TODO: Sort and exclude item_idx`,
    completionCriteria: ['Returns top-K relevant recommendations with similarity scores', 'Handles unknown item lookups'],
    testingGuide: 'Verify item never recommends itself and similarity scores sit in [0, 1].',
    optionalExtensions: ['Blend collaborative user rating weights'],
  },

  // Phase 3: Deep Learning
  {
    id: 'proj-digit-classifier',
    phaseId: 'phase-3',
    title: 'MNIST Handwritten Digit Classifier',
    difficulty: 'Intermediate',
    goal: 'Train a PyTorch MLP and CNN to classify handwritten digits (0-9) with >98% test accuracy.',
    requirements: [
      'Load MNIST with torchvision DataLoader',
      'Implement nn.Module with Conv2d, ReLU, MaxPool2d, and Linear layers',
      'Track training loss and validation accuracy per epoch',
    ],
    skillsRequired: ['deep_learning', 'python', 'mathematics'],
    steps: [
      { id: 's1', title: 'Setup DataLoaders', detail: 'Normalize pixel values to mean/std and batch into 64 samples.' },
      { id: 's2', title: 'Define CNN architecture', detail: 'Stack 2 conv blocks followed by a classification head.' },
      { id: 's3', title: 'Write PyTorch training loop', detail: 'zero_grad(), forward, CrossEntropyLoss, backward(), step().' },
    ],
    architecture: 'Conv2d -> ReLU -> Pool -> Conv2d -> ReLU -> Pool -> Flatten -> Linear -> Logits.',
    tools: ['PyTorch', 'torchvision', 'Matplotlib'],
    starterCode: `import torch
import torch.nn as nn

class DigitCNN(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(1, 16, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2),
            nn.Flatten(),
            nn.Linear(16 * 14 * 14, 10)
        )
    def forward(self, x):
        return self.net(x)`,
    completionCriteria: ['Validation accuracy >98%', 'Plots loss curve and saves model state_dict'],
    testingGuide: 'Visualize 10 test predictions alongside confidence probabilities.',
    optionalExtensions: ['Compare MLP vs CNN parameter counts and accuracy'],
  },
  {
    id: 'proj-image-classifier',
    phaseId: 'phase-3',
    title: 'Transfer Learning Image Classifier',
    difficulty: 'Intermediate',
    goal: 'Fine-tune a pretrained ResNet/MobileNet backbone on a custom multi-class image dataset.',
    requirements: [
      'Apply data augmentation (RandomHorizontalFlip, ColorJitter)',
      'Freeze pretrained backbone weights and replace final Linear head',
      'Unfreeze top layers with lower learning rate for fine-tuning',
    ],
    skillsRequired: ['deep_learning', 'machine_learning', 'python'],
    steps: [
      { id: 's1', title: 'Configure transforms', detail: 'Resize to 224x224 and apply ImageNet normalization.' },
      { id: 's2', title: 'Load pretrained weights', detail: 'Swap model.fc with nn.Linear(in_features, num_classes).' },
      { id: 's3', title: 'Evaluate confusion matrix', detail: 'Measure per-class accuracy on validation set.' },
    ],
    architecture: 'Pretrained Vision Backbone (Frozen) -> Custom Classification Head.',
    tools: ['PyTorch', 'torchvision.models'],
    starterCode: `from torchvision import models
import torch.nn as nn

model = models.resnet18(weights="DEFAULT")
for param in model.parameters():
    param.requires_grad = False
model.fc = nn.Linear(model.fc.in_features, 5)`,
    completionCriteria: ['Converges in <10 epochs on small dataset', 'Correctly predicts new unseen images'],
    testingGuide: 'Run inference with model.eval() and torch.no_grad().',
    optionalExtensions: ['Export to ONNX for fast CPU inference'],
  },
  {
    id: 'proj-nn-scratch',
    phaseId: 'phase-3',
    title: 'Neural Network From Scratch (NumPy Only)',
    difficulty: 'Advanced',
    goal: 'Implement forward pass, ReLU/Sigmoid, binary cross-entropy loss, backpropagation, and gradient descent using pure NumPy.',
    requirements: [
      'Zero PyTorch/TensorFlow imports allowed',
      'Derive and code analytical gradients dW and db for each layer',
      'Successfully learn non-linear XOR or spiral classification boundary',
    ],
    skillsRequired: ['deep_learning', 'mathematics', 'python'],
    steps: [
      { id: 's1', title: 'Implement activations & derivatives', detail: 'Code relu, relu_grad, sigmoid, and binary cross-entropy.' },
      { id: 's2', title: 'Implement forward cache', detail: 'Store Z and A values for use during backprop.' },
      { id: 's3', title: 'Implement backward pass & SGD', detail: 'Verify gradients numerically with finite differences.' },
    ],
    architecture: '2-Layer MLP class with forward(), backward(), and step() using NumPy matrix multiplication.',
    tools: ['NumPy', 'Matplotlib'],
    starterCode: `import numpy as np

def relu(z):
    return np.maximum(0, z)

def relu_backward(dA, z):
    dZ = np.array(dA, copy=True)
    dZ[z <= 0] = 0
    return dZ`,
    completionCriteria: ['Loss decreases monotonically', 'Solves non-linear decision boundary (>95% accuracy)'],
    testingGuide: 'Run finite-difference gradient check (error < 1e-6).',
    optionalExtensions: ['Add Adam optimizer and L2 weight decay'],
  },

  // Phase 4: Transformers & LLMs
  {
    id: 'proj-text-generator',
    phaseId: 'phase-4',
    title: 'Character-Level Autoregressive Text Generator',
    difficulty: 'Intermediate',
    goal: 'Build a clean tokenizer, context-window dataset, and autoregressive sampling loop with temperature scaling.',
    requirements: [
      'Implement encode() and decode() character or BPE vocabulary mappings',
      'Train a neural language model to predict the next token',
      'Implement temperature & top-k sampling during generation',
    ],
    skillsRequired: ['nlp', 'transformers', 'llms', 'deep_learning'],
    steps: [
      { id: 's1', title: 'Build tokenizer & batches', detail: 'Create (X, Y) shifted sequences of block_size.' },
      { id: 's2', title: 'Train next-token model', detail: 'Optimize cross-entropy loss over vocabulary logits.' },
      { id: 's3', title: 'Implement generation loop', detail: 'Sample tokens iteratively with torch.multinomial.' },
    ],
    architecture: 'Token Embedding -> Positional Embedding -> Decoder Block -> LM Head.',
    tools: ['PyTorch', 'tiktoken / custom tokenizer'],
    starterCode: `import torch
import torch.nn.functional as F

def sample_next_token(logits: torch.Tensor, temperature: float = 0.8):
    scaled = logits / max(temperature, 1e-5)
    probs = F.softmax(scaled, dim=-1)
    return torch.multinomial(probs, num_samples=1)`,
    completionCriteria: ['Coherent style generation after training', 'Lower temperature produces more deterministic outputs'],
    testingGuide: 'Compare outputs at temperature 0.2, 0.8, and 1.4.',
    optionalExtensions: ['Add top-p (nucleus) sampling'],
  },
  {
    id: 'proj-ai-assistant',
    phaseId: 'phase-4',
    title: 'Context-Aware CLI AI Assistant',
    difficulty: 'Intermediate',
    goal: 'Build a multi-turn conversational assistant managing context window budgets, system prompts, and streaming output.',
    requirements: [
      'Track token budget across multi-turn history',
      'Implement sliding-window or summary compaction when approaching context limit',
      'Stream responses token-by-token to terminal',
    ],
    skillsRequired: ['llms', 'apis', 'python'],
    steps: [
      { id: 's1', title: 'Implement token estimator', detail: 'Count message tokens before dispatching API requests.' },
      { id: 's2', title: 'Build conversation manager', detail: 'Preserve system prompt while trimming oldest turns safely.' },
      { id: 's3', title: 'Add streaming output', detail: 'Print chunks immediately for low perceived latency.' },
    ],
    architecture: 'CLI Loop -> Context Window Manager -> Streaming LLM Client.',
    tools: ['Python', 'Gemini API / OpenAI-compatible SDK'],
    starterCode: `class ContextManager:
    def __init__(self, max_turns: int = 10):
        self.max_turns = max_turns
        self.messages = []

    def add(self, role: str, content: str):
        self.messages.append({"role": role, "content": content})
        if len(self.messages) > self.max_turns * 2:
            self.messages = self.messages[-self.max_turns * 2:]`,
    completionCriteria: ['Maintains memory across turns without exceeding token limits', 'Handles API timeouts gracefully'],
    testingGuide: 'Simulate 25 turns and verify system prompt stays pinned while oldest turns rotate out.',
    optionalExtensions: ['Save chat transcripts to Markdown'],
  },
  {
    id: 'proj-mini-gpt',
    phaseId: 'phase-4',
    title: 'Mini-GPT Transformer From Scratch',
    difficulty: 'Advanced',
    goal: 'Implement causal masked multi-head self-attention, residual connections, LayerNorm, and a full decoder-only Transformer.',
    requirements: [
      'Implement scaled dot-product attention with lower-triangular causal mask',
      'Combine MultiHeadAttention + FeedForward + LayerNorm blocks',
      'Verify shapes (B, T, C) at every transformation',
    ],
    skillsRequired: ['transformers', 'llms', 'deep_learning', 'mathematics'],
    steps: [
      { id: 's1', title: 'Build CausalSelfAttention', detail: 'Project Q, K, V, split heads, apply tril mask, compute attention weights.' },
      { id: 's2', title: 'Build TransformerBlock', detail: 'Use pre-LayerNorm residual formulation x = x + attn(ln1(x)).' },
      { id: 's3', title: 'Assemble MiniGPT', detail: 'Add token + positional embeddings and linear vocabulary head.' },
    ],
    architecture: 'Embeddings -> N x [LN -> CausalMHA -> Residual -> LN -> MLP -> Residual] -> LN -> Linear.',
    tools: ['PyTorch'],
    starterCode: `import torch
import torch.nn as nn
import math

class Head(nn.Module):
    def __init__(self, n_embd: int, head_size: int, block_size: int):
        super().__init__()
        self.key = nn.Linear(n_embd, head_size, bias=False)
        self.query = nn.Linear(n_embd, head_size, bias=False)
        self.value = nn.Linear(n_embd, head_size, bias=False)
        self.register_buffer("tril", torch.tril(torch.ones(block_size, block_size)))`,
    completionCriteria: ['Forward pass produces (B, T, vocab_size) logits', 'Zero future-token leakage confirmed'],
    testingGuide: 'Modify token at position t+1 and assert output logits at position t remain identical.',
    optionalExtensions: ['Add Rotary Positional Embeddings (RoPE)'],
  },

  // Phase 5: Prompt Engineering & RAG
  {
    id: 'proj-pdf-chatbot',
    phaseId: 'phase-5',
    title: 'Cited PDF Question-Answering Chatbot',
    difficulty: 'Intermediate',
    goal: 'Build an end-to-end RAG system that parses PDFs, chunks text with overlap, indexes embeddings, and answers with page citations.',
    requirements: [
      'Extract text per page from PDF files',
      'Chunk text into 500-token windows with 80-token overlap and page metadata',
      'Retrieve top-k chunks and instruct LLM to cite page numbers or say "Not found in document"',
    ],
    skillsRequired: ['rag', 'prompt_engineering', 'llms', 'apis'],
    steps: [
      { id: 's1', title: 'PDF ingestion & chunking', detail: 'Preserve page_number and document_title in metadata.' },
      { id: 's2', title: 'Embed & index vectors', detail: 'Store vectors in FAISS / Chroma / in-memory cosine index.' },
      { id: 's3', title: 'Grounded synthesis prompt', detail: 'Inject retrieved chunks and require explicit citations.' },
    ],
    architecture: 'PDF -> Overlap Chunker -> Embedding Model -> Vector Store -> Top-K Retriever -> Grounded LLM.',
    tools: ['Python', 'pypdf', 'Gemini Embeddings', 'Chroma/FAISS'],
    starterCode: `def chunk_text(text: str, chunk_size: int = 500, overlap: int = 80) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap
    return chunks`,
    completionCriteria: ['Answers include verifiable page citations', 'Refuses gracefully when topic is absent from PDF'],
    testingGuide: 'Ask both factual questions present in the PDF and trick questions absent from it.',
    optionalExtensions: ['Add hybrid BM25 + dense vector reranking'],
  },
  {
    id: 'proj-knowledge-assistant',
    phaseId: 'phase-5',
    title: 'Personal Knowledge Base RAG Assistant',
    difficulty: 'Intermediate',
    goal: 'Index your personal Markdown notes and code snippets into a searchable semantic assistant.',
    requirements: [
      'Parse Markdown headings to create semantically coherent chunks',
      'Support filtering retrieval by tag or folder',
      'Output structured JSON containing answer, confidence, and source filenames',
    ],
    skillsRequired: ['rag', 'prompt_engineering', 'python'],
    steps: [
      { id: 's1', title: 'Markdown-aware chunker', detail: 'Split by H2/H3 sections instead of arbitrary character cuts.' },
      { id: 's2', title: 'Metadata filtering', detail: 'Filter vector candidates by note category before ranking.' },
      { id: 's3', title: 'Structured JSON response', detail: 'Enforce response schema for clean UI rendering.' },
    ],
    architecture: 'Markdown Parser -> Section Chunks -> Vector Index + Metadata Filter -> Structured LLM Output.',
    tools: ['Python', 'Embeddings API', 'JSON Schema'],
    starterCode: `def split_markdown_sections(md: str) -> list[dict]:
    sections = []
    # TODO: Split on ## headings and preserve heading context
    return sections`,
    completionCriteria: ['Retrieves exact relevant note sections', 'Returns valid JSON matching schema'],
    testingGuide: 'Test multi-note synthesis queries.',
    optionalExtensions: ['Add incremental file-hash indexing so unchanged notes are skipped'],
  },
  {
    id: 'proj-college-notes-ai',
    phaseId: 'phase-5',
    title: 'College Notes AI Study Companion',
    difficulty: 'Intermediate',
    goal: 'Build a RAG evaluator & study companion that generates flashcards and verifies groundedness against lecture slides.',
    requirements: [
      'Implement retrieval precision@k and faithfulness evaluation checks',
      'Generate quiz questions strictly grounded in uploaded lecture notes',
    ],
    skillsRequired: ['rag', 'prompt_engineering', 'llms'],
    steps: [
      { id: 's1', title: 'Ingest lecture notes', detail: 'Index syllabus topics and lecture summaries.' },
      { id: 's2', title: 'Evaluate RAG quality', detail: 'Create a 10-question golden test set and score hit rate.' },
    ],
    architecture: 'Lecture Store -> Hybrid Retrieval -> Grounded Quiz Generator -> Evaluation Harness.',
    tools: ['Python', 'RAGAS concepts', 'LLM-as-a-Judge'],
    starterCode: `def recall_at_k(retrieved_ids: list[str], relevant_ids: set[str]) -> float:
    if not relevant_ids:
        return 0.0
    hits = len(set(retrieved_ids) & relevant_ids)
    return hits / len(relevant_ids)`,
    completionCriteria: ['Measures retrieval recall@k on golden set', 'Generates grounded study cards'],
    testingGuide: 'Compare chunk size 300 vs 800 on recall@k.',
    optionalExtensions: ['Add query rewriting for vague student questions'],
  },

  // Phase 6: Fine-Tuning
  {
    id: 'proj-domain-model',
    phaseId: 'phase-6',
    title: 'LoRA Domain-Specific Instruction Model',
    difficulty: 'Advanced',
    goal: 'Curate an instruction-tuning dataset and fine-tune an open-weights LLM using LoRA/PEFT.',
    requirements: [
      'Format dataset into clean instruction/input/output JSONL',
      'Configure LoraConfig (rank r, lora_alpha, target_modules)',
      'Evaluate base model vs fine-tuned model on holdout domain prompts',
    ],
    skillsRequired: ['fine_tuning', 'llms', 'deep_learning'],
    steps: [
      { id: 's1', title: 'Curate & deduplicate dataset', detail: 'Create train/val splits with strict schema validation.' },
      { id: 's2', title: 'Configure QLoRA/PEFT', detail: 'Attach low-rank adapters to attention projections.' },
      { id: 's3', title: 'Train & evaluate', detail: 'Monitor train/val loss curves and run side-by-side inference.' },
    ],
    architecture: '4-bit Base Weights + Trainable LoRA Adapters -> SFTTrainer -> Merged Adapter Weights.',
    tools: ['Hugging Face transformers', 'peft', 'trl', 'datasets'],
    starterCode: `from peft import LoraConfig

lora_config = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "v_proj"],
    lora_dropout=0.05,
    task_type="CAUSAL_LM"
)`,
    completionCriteria: ['Trainable params < 2% of total model params', 'Demonstrates measurable improvement on domain validation set'],
    testingGuide: 'Check validation loss does not diverge from training loss (overfitting check).',
    optionalExtensions: ['Run quantized GGUF export for local inference'],
  },
  {
    id: 'proj-finetuned-classifier',
    phaseId: 'phase-6',
    title: 'Fine-Tuned Support Ticket Classifier',
    difficulty: 'Intermediate',
    goal: 'Fine-tune a compact encoder transformer (DistilBERT/DeBERTa) to route customer tickets with high accuracy and low latency.',
    requirements: [
      'Tokenize tickets with truncation and padding',
      'Train with Hugging Face Trainer and compute macro-F1',
      'Compare latency and cost vs zero-shot LLM prompting',
    ],
    skillsRequired: ['fine_tuning', 'nlp', 'machine_learning'],
    steps: [
      { id: 's1', title: 'Prepare labeled splits', detail: 'Stratify train/val/test by ticket category.' },
      { id: 's2', title: 'Train sequence classifier', detail: 'Use AutoModelForSequenceClassification.' },
      { id: 's3', title: 'Benchmark inference', detail: 'Measure ms/request and save model checkpoint.' },
    ],
    architecture: 'Tokenizer -> Fine-Tuned Encoder -> Classification Head -> Softmax.',
    tools: ['PyTorch', 'Hugging Face Transformers', 'evaluate'],
    starterCode: `from transformers import AutoTokenizer, AutoModelForSequenceClassification

model_name = "distilbert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=4)`,
    completionCriteria: ['Macro F1 > 0.90 on test split', 'Saved model loads cleanly from disk for inference'],
    testingGuide: 'Verify predictions on ambiguous multi-intent tickets.',
    optionalExtensions: ['Add confidence threshold fallback to human review'],
  },

  // Phase 7: AI Agents
  {
    id: 'proj-research-assistant',
    phaseId: 'phase-7',
    title: 'Autonomous AI Research Assistant',
    difficulty: 'Advanced',
    goal: 'Build a ReAct-style research agent that plans sub-queries, calls search/document tools, synthesizes findings, and cites sources.',
    requirements: [
      'Implement Observe-Plan-Act loop with max_steps guardrail',
      'Define typed JSON tool schemas for search and note-taking',
      'Handle tool errors gracefully without infinite retry loops',
    ],
    skillsRequired: ['agents', 'llms', 'apis', 'python'],
    steps: [
      { id: 's1', title: 'Define tool registry', detail: 'Create deterministic Python functions with strict parameter schemas.' },
      { id: 's2', title: 'Implement agent state loop', detail: 'Execute tool calls, append observations, and terminate on final answer.' },
      { id: 's3', title: 'Add execution trace & guardrails', detail: 'Log every step and enforce step/token budgets.' },
    ],
    architecture: 'Goal -> Planner -> Tool Router -> Observation Memory -> Final Synthesized Report.',
    tools: ['Python', 'Function Calling API', 'Structured JSON'],
    starterCode: `def run_agent(goal: str, max_steps: int = 6):
    history = [{"role": "user", "content": goal}]
    for step in range(max_steps):
        # 1. Call model with tool declarations
        # 2. If tool_call -> execute safely -> append observation
        # 3. If final_answer -> return
        pass
    return "Stopped: max steps reached"`,
    completionCriteria: ['Completes multi-step lookup tasks reliably', 'Never loops infinitely on failing tools'],
    testingGuide: 'Inject a simulated failing API tool and verify graceful recovery.',
    optionalExtensions: ['Add critic/verifier sub-agent before final output'],
  },
  {
    id: 'proj-study-planner',
    phaseId: 'phase-7',
    title: 'AI Study Planner Agent',
    difficulty: 'Intermediate',
    goal: 'Create an agent that reads learner weak topics, quiz scores, and daily time budget to generate an adaptive weekly study schedule.',
    requirements: [
      'Combine short-term session state with persistent learner memory',
      'Use tool calling to read mastery scores and write schedule blocks',
    ],
    skillsRequired: ['agents', 'prompt_engineering', 'python'],
    steps: [
      { id: 's1', title: 'Design memory & calendar tools', detail: 'Expose get_weak_topics() and create_study_block() tools.' },
      { id: 's2', title: 'Run planning loop', detail: 'Prioritize weak topics and overdue revisions first.' },
    ],
    architecture: 'Learner Memory Reader -> Planning Agent -> Schedule Validator.',
    tools: ['Python', 'Gemini Function Calling'],
    starterCode: `tools = [
    {"name": "get_weak_topics", "description": "Returns topics needing revision"},
    {"name": "schedule_session", "description": "Books a study block"},
]`,
    completionCriteria: ['Produces realistic schedule fitting daily minute budget', 'Prioritizes lowest-mastery topics'],
    testingGuide: 'Test with 15 min/day vs 90 min/day constraints.',
    optionalExtensions: ['Export schedule to iCalendar (.ics)'],
  },
  {
    id: 'proj-tool-agent',
    phaseId: 'phase-7',
    title: 'Sandboxed File & API Tool-Using Agent',
    difficulty: 'Advanced',
    goal: 'Build a multi-tool coding & data analyst agent with path-confined file tools, schema validation, and human-in-the-loop confirmation.',
    requirements: [
      'Enforce strict directory sandboxing on file read/write tools',
      'Require confirmation gate before destructive or write operations',
    ],
    skillsRequired: ['agents', 'backend', 'apis'],
    steps: [
      { id: 's1', title: 'Build safe file tools', detail: 'Validate resolved paths stay inside workspace root.' },
      { id: 's2', title: 'Add approval guardrails', detail: 'Pause and prompt user before executing write actions.' },
    ],
    architecture: 'Agent Loop -> Policy Guardrail Layer -> Sandboxed Tool Executors.',
    tools: ['Python', 'pathlib', 'JSON Schema'],
    starterCode: `from pathlib import Path

WORKSPACE = Path("./sandbox").resolve()

def safe_read(rel_path: str) -> str:
    target = (WORKSPACE / rel_path).resolve()
    if not str(target).startswith(str(WORKSPACE) + "/"):
        raise PermissionError("Path traversal blocked")
    return target.read_text()`,
    completionCriteria: ['Blocks "../" path traversal attempts', 'Logs every tool invocation with latency and status'],
    testingGuide: 'Attempt directory traversal and malformed tool arguments.',
    optionalExtensions: ['Add multi-agent planner + executor split'],
  },

  // Phase 8: AI Deployment & Engineering
  {
    id: 'proj-deploy-app',
    phaseId: 'phase-8',
    title: 'Production Full-Stack AI Application',
    difficulty: 'Advanced',
    goal: 'Build, containerize, secure, and deploy a full-stack AI service with FastAPI, SQL persistence, rate limiting, auth, and Docker.',
    requirements: [
      'Expose typed FastAPI endpoints with Pydantic validation',
      'Keep all AI API keys in server environment variables',
      'Add structured logging, rate limiting, and health check endpoint',
      'Write a production multi-stage Dockerfile',
    ],
    skillsRequired: ['backend', 'apis', 'deployment', 'python'],
    steps: [
      { id: 's1', title: 'Build FastAPI backend', detail: 'Define Pydantic request/response schemas and /healthz route.' },
      { id: 's2', title: 'Add DB, auth & rate limiting', detail: 'Persist request history in SQL and limit requests per user.' },
      { id: 's3', title: 'Containerize with Docker', detail: 'Create Dockerfile and .env.example for reproducible deployment.' },
      { id: 's4', title: 'Observability & security check', detail: 'Add structured JSON logs and verify zero secret leakage.' },
    ],
    architecture: 'React Client -> Reverse Proxy -> FastAPI Service (Rate Limit + Auth + Gemini Proxy) -> SQL DB.',
    tools: ['FastAPI', 'Pydantic', 'Docker', 'SQLite/PostgreSQL', 'Git'],
    starterCode: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os

app = FastAPI(title="AI Engineering Service")

class QueryRequest(BaseModel):
    prompt: str

@app.get("/health")
def health():
    return {"status": "ok"}`,
    completionCriteria: ['Passes /health check inside Docker container', 'Rejects invalid payloads with 422 and enforces rate limits'],
    testingGuide: 'Run pytest + curl integration checks against Docker container.',
    optionalExtensions: ['Add Prometheus metrics and CI GitHub Actions workflow'],
  },
];
