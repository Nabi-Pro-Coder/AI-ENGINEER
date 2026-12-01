import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE6_FINETUNING_LESSONS: Lesson[] = [
  {
    id: 'p6-prompt-rag-vs-finetune',
    phaseId: 'phase-6',
    moduleId: 'p6-m1',
    order: 1,
    title: 'Fine-Tuning Concepts: Prompting vs RAG vs Fine-Tuning',
    description: 'Understand what fine-tuning changes inside a model, when it beats prompting or RAG, and how to prepare clean training & validation datasets.',
    difficulty: 'Intermediate',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: [
      'Fine-tuning concepts', 'When fine-tuning is useful', 'Prompting vs RAG vs fine-tuning',
      'Dataset preparation', 'Dataset formatting', 'Training data', 'Validation data',
    ],
    objectives: [
      'Choose confidently between Prompt Engineering, RAG, and Fine-Tuning for any product goal',
      'Prepare deduplicated instruction-tuning JSONL datasets with held-out validation splits',
      'Explain why fine-tuning teaches style/behavior/domain patterns whereas RAG injects dynamic facts',
    ],
    prerequisites: ['RAG Pipeline: Document Chunking, Embeddings, Vector DBs & Grounding'],
    simpleExplanation:
      'Prompting adjusts instructions; RAG attaches live reference documents; **Fine-Tuning** actually updates a model’s neural weights on your curated examples. Rule of thumb: use **RAG** when the model needs new or private facts ("What is our 2026 refund policy?"), and use **Fine-Tuning** when you want consistent style, domain tone, strict formatting, or a smaller/faster specialized model.',
    realLifeAnalogy:
      'Prompting = giving a chef clear recipe instructions. RAG = handing them today’s fresh grocery inventory sheet. Fine-Tuning = sending the chef to a 3-month French pastry academy so technique becomes muscle memory.',
    technicalExplanation:
      'Fine-tuning starts from a pretrained checkpoint and continues gradient descent on `(prompt, ideal_completion)` pairs formatted in chat/instruction JSONL. Always reserve 10–20% as a clean validation split, check for near-duplicate leakage between train and validation, and verify that prompt engineering + few-shot + RAG cannot already solve the task cheaper first.',
    vocabulary: [
      { term: 'Supervised Fine-Tuning (SFT)', definition: 'Training a pretrained LLM on curated prompt-response demonstration pairs.' },
      { term: 'JSONL', definition: 'JSON Lines format—one independent JSON training example per line.' },
      { term: 'Catastrophic Forgetting', definition: 'When aggressive fine-tuning degrades a model’s general capabilities.' },
    ],
    examples: [
      {
        title: 'Standard Chat SFT JSONL Record',
        explanation: 'Clean role-structured training example.',
        code: `{"messages": [{"role": "system", "content": "Classify bug severity."}, {"role": "user", "content": "Login button dead on iOS"}, {"role": "assistant", "content": "{\\"severity\\": \\"P0\\"}"}]}`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import json

examples = [
    {"instruction": "Summarize SQL error", "output": "Missing table users_v2."},
    {"instruction": "Summarize HTTP 429", "output": "Rate limit exceeded; retry with backoff."},
]

with open("sft_train.jsonl", "w", encoding="utf-8") as f:
    for row in examples:
        f.write(json.dumps(row) + "\\n")
print("Wrote", len(examples), "JSONL records")`,
      lineByLine: [
        { lines: 'Lines 3-6', explanation: 'Curated clean instruction -> ideal output pairs.' },
        { lines: 'Lines 8-10', explanation: 'Writes one valid JSON object per line (.jsonl) for Hugging Face datasets.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Fine-tuning an LLM to memorize company facts that change weekly',
        why: 'Weights freeze at training time and models still hallucinate memorized facts; RAG handles dynamic knowledge far better.',
        fix: 'Use RAG for facts and fine-tuning for behavior, format, or compact latency.',
      },
    ],
    whyItMattersInAI:
      'Knowing when NOT to fine-tune saves months of wasted GPU spend—and knowing how to curate high-signal datasets makes fine-tuning shine when truly needed.',
    summary:
      'Start with Prompting -> add RAG for dynamic facts -> use Fine-Tuning for specialized behavior, format adherence, or distilling big-model quality into small fast models.',
    importantPoints: [
      '1,000 clean, diverse examples beat 50,000 noisy scraped examples.',
      'RAG = external knowledge; Fine-tuning = behavior/skill/domain adaptation.',
      'Always hold out a clean validation dataset with zero duplicates from training.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Should you use RAG or Fine-Tuning to answer questions over daily-updated legal contracts?', hint: 'Dynamic facts.', solution: 'RAG — documents update daily and require exact citations.' },
      { id: 'ex2', prompt: 'Should you use Fine-Tuning to make a small 8B model match your company’s exact SQL dialect without huge prompts?', hint: 'Behavior + compact latency.', solution: 'Fine-Tuning — reduces prompt length and teaches consistent syntax.' },
      { id: 'ex3', prompt: 'Why is deduplicating training rows critical before splitting train/val?', hint: 'Leakage.', solution: 'Duplicate examples across train and val create false validation scores.' },
      { id: 'ex4', prompt: 'What file format stores one JSON training sample per line?', hint: '.jsonl', solution: 'JSONL (JSON Lines).' },
      { id: 'ex5', prompt: 'List the 3-step decision ladder before starting a fine-tune.', hint: 'Prompt -> RAG -> FT.', solution: '1. Prompt + Few-Shot, 2. Add RAG if knowledge is missing, 3. Fine-tune for persistent skill/latency gains.' },
    ],
    challenge: {
      id: 'ch-p6-prep',
      title: 'JSONL Dataset Deduplicator & Splitter',
      difficulty: 'Intermediate',
      prompt: 'Write `dedupe_and_split(records: list[dict], val_ratio: float = 0.2) -> tuple[list[dict], list[dict]]` removing duplicate `"instruction"` texts (keeping first) and returning `(train, val)`.',
      starterCode: `def dedupe_and_split(records: list[dict], val_ratio: float = 0.2) -> tuple[list[dict], list[dict]]:
    # Deduplicate by record["instruction"] and split into train, val
    pass
`,
      expectedBehavior: 'Eliminates duplicates and puts at least 1 item in val when len >= 2.',
      testCases: [{ input: '[{"instruction":"a"},{"instruction":"a"},{"instruction":"b"},{"instruction":"c"}], 0.34', expected: '2 train, 1 val' }],
      hints: ['Track seen instructions in a set()', 'val_count = max(1, int(len(clean) * val_ratio)) if len(clean) >= 2 else 0'],
      lessonId: 'p6-prompt-rag-vs-finetune',
      phaseId: 'phase-6',
    },
    quiz: [
      {
        id: 'q6-prf-1',
        lessonId: 'p6-prompt-rag-vs-finetune',
        phaseId: 'phase-6',
        topic: 'RAG vs Fine-Tuning',
        type: 'scenario',
        question: 'Your product needs accurate answers about live inventory prices changing every hour. Best approach?',
        options: ['Fine-tune every hour', 'RAG / Tool calling to live database', 'Raise temperature', 'Zero-shot guessing'],
        correctIndex: 1,
        explanation: 'RAG and live database tools inject real-time facts reliably without retraining weights.',
        wrongOptionExplanations: ['Expensive and still lags.', 'Correct.', 'Increases guesses.', 'Cannot know live prices.'],
        difficulty: 2,
      },
      {
        id: 'q6-prf-2',
        lessonId: 'p6-prompt-rag-vs-finetune',
        phaseId: 'phase-6',
        topic: 'Data Quality',
        type: 'true_false',
        question: 'True or False: 500 carefully curated, verified examples often outperform 50,000 noisy examples in SFT.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Instruction tuning is highly sensitive to label quality and consistency.',
        wrongOptionExplanations: ['Correct.', 'Noisy training data teaches bad habits.'],
        difficulty: 1,
      },
      {
        id: 'q6-prf-3',
        lessonId: 'p6-prompt-rag-vs-finetune',
        phaseId: 'phase-6',
        topic: 'Dataset Format',
        type: 'mcq',
        question: 'Which file format stores one independent JSON training example per line for streaming large datasets?',
        options: ['.csvx', '.jsonl', '.docx', '.exe'],
        correctIndex: 1,
        explanation: 'JSONL (JSON Lines) allows line-by-line streaming without loading giant arrays into RAM.',
        wrongOptionExplanations: ['Not standard.', 'Correct.', 'Word document.', 'Binary executable.'],
        difficulty: 1,
      },
      {
        id: 'q6-prf-4',
        lessonId: 'p6-prompt-rag-vs-finetune',
        phaseId: 'phase-6',
        topic: 'Forgetting',
        type: 'mcq',
        question: 'What is "catastrophic forgetting" during fine-tuning?',
        options: ['Losing your API key', 'The model overwrites general abilities while adapting too aggressively to narrow training data', 'Running out of disk space', 'Tokenizer crash'],
        correctIndex: 1,
        explanation: 'Excessive epochs or learning rates distort pretrained weights, hurting general skills.',
        wrongOptionExplanations: ['Unrelated.', 'Correct.', 'Storage issue.', 'Not tokenizer.'],
        difficulty: 2,
      },
      {
        id: 'q6-prf-5',
        lessonId: 'p6-prompt-rag-vs-finetune',
        phaseId: 'phase-6',
        topic: 'When to Fine-Tune',
        type: 'mcq',
        question: 'Which use case is BEST suited for fine-tuning?',
        options: ['Looking up today’s weather', 'Teaching a compact model a specialized classification style/format with ultra-low latency', 'Reading a 10-page user PDF upload', 'Storing user passwords'],
        correctIndex: 1,
        explanation: 'Fine-tuning shines at distilling specialized behavior/format into fast, small models.',
        wrongOptionExplanations: ['Use a weather API tool.', 'Correct.', 'Use RAG/long-context.', 'Never store secrets in model weights.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Guides dataset curation in Domain-Specific AI Model and Fine-Tuned Text Classifier.',
    youtubeResources: [
      ytSearch('yt-p6-prf', 'Prompting vs RAG vs Fine-Tuning Explained', 'IBM Technology', 'Prompting vs RAG vs Fine tuning explained', 'Clear architectural decision framework for LLM adaptation.', 'Beginner', '15m', 'Choosing adaptation method'),
    ],
    documentationResources: [
      docLink('doc-p6-prf', 'Fine-Tuning Gemini & Open Models Guide', 'Hugging Face', 'https://huggingface.co/learn/nlp-course/chapter3/1', 'course', 'Official Hugging Face fine-tuning chapter.'),
    ],
    relatedLessonIds: ['p5-rag-pipeline', 'p6-finetuning-lora'],
    skillTags: ['fine_tuning', 'llms'],
  },
  {
    id: 'p6-finetuning-lora',
    phaseId: 'phase-6',
    moduleId: 'p6-m2',
    order: 2,
    title: 'LoRA, QLoRA, PEFT, Training Loops, Evaluation & Deployment',
    description: 'Master Parameter-Efficient Fine-Tuning (PEFT), LoRA low-rank matrices, QLoRA 4-bit quantization, training hyperparameters, evaluation, saving, and inference.',
    difficulty: 'Advanced',
    durationMinutes: 45,
    contentStatus: 'complete',
    subtopics: [
      'Model selection', 'Training loops', 'Epochs', 'Learning rate', 'Loss', 'Batch size',
      'Overfitting', 'LoRA', 'QLoRA concepts', 'PEFT', 'Evaluation', 'Model saving',
      'Model inference', 'Model deployment',
    ],
    objectives: [
      'Explain how LoRA freezes base weights and trains compact low-rank A*B adapter matrices',
      'Understand how QLoRA combines 4-bit NF4 base quantization with LoRA to fine-tune big models on a single GPU',
      'Configure epochs, learning rate, gradient accumulation, evaluation loss monitoring, and adapter saving/merging',
    ],
    prerequisites: ['Fine-Tuning Concepts: Prompting vs RAG vs Fine-Tuning'],
    simpleExplanation:
      'Updating all 8 billion weights of a modern LLM requires huge multi-GPU servers. **LoRA (Low-Rank Adaptation)** freezes the giant original model and attaches tiny trainable adapter matrices alongside key layers—cutting trainable parameters by ~99%! **QLoRA** compresses the frozen base model into 4-bit memory first, letting you fine-tune massive models on a single consumer GPU.',
    realLifeAnalogy:
      'Instead of reprinting an entire 1,000-page encyclopedia (`full fine-tuning`), LoRA leaves the book untouched (`frozen base`) and slips in a 10-page transparent sticky-note overlay (`A * B adapter`) that adjusts only the chapters you care about.',
    technicalExplanation:
      'For a frozen weight matrix $W_0 \\in \\mathbb{R}^{d \\times k}$, LoRA learns $W = W_0 + \\frac{\\alpha}{r} B A$ where $A \\in \\mathbb{R}^{r \\times k}$ and $B \\in \\mathbb{R}^{d \\times r}$ with rank $r \\ll \\min(d, k)$ (e.g., $r = 8$ or $16$). Typically 1–3 epochs with cosine LR schedule (`2e-4` for LoRA) suffices; watch validation loss closely so it doesn’t rise while training loss drops (overfitting). After training, adapters can be saved separately (`model.save_pretrained()`) or merged (`merge_and_unload()`) for zero-overhead inference.',
    vocabulary: [
      { term: 'PEFT', definition: 'Parameter-Efficient Fine-Tuning — updating <2% of parameters while keeping base weights frozen.' },
      { term: 'LoRA', definition: 'Low-Rank Adaptation adding trainable rank-r matrices A and B to attention/MLP projections.' },
      { term: 'QLoRA', definition: '4-bit quantized base weights + bf16/fp16 LoRA adapters for dramatic VRAM savings.' },
      { term: 'Merge & Unload', definition: 'Adding W_0 + (alpha/r) * B @ A permanently after training for fast zero-latency inference.' },
    ],
    examples: [
      {
        title: 'Parameter reduction math for LoRA',
        explanation: 'Adapting a 4096x4096 layer with rank r=8.',
        code: `# Full matrix: 4096 * 4096 = 16,777,216 params\n# LoRA A (8 x 4096) + B (4096 x 8) = 65,536 params (0.39%!)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `from peft import LoraConfig, get_peft_model

# Conceptual Hugging Face PEFT setup
lora_cfg = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "v_proj"],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
)
# peft_model = get_peft_model(base_model, lora_cfg)
# peft_model.print_trainable_parameters()
# After training: peft_model.save_pretrained("./my_lora_adapter")
print("Configured LoRA rank:", lora_cfg.r, "alpha:", lora_cfg.lora_alpha)`,
      lineByLine: [
        { lines: 'Lines 4-11', explanation: 'Configures rank r=16 adapters targeting attention Q and V projections.' },
        { lines: 'Lines 12-14', explanation: 'Attaches adapters via get_peft_model(), trains only ~1% of params, and saves lightweight adapter checkpoint.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Training for 15 epochs on a 500-example dataset',
        why: 'The model memorizes training strings verbatim, hurting validation loss and causing overfitting.',
        fix: 'Use 1–3 epochs, monitor eval_loss every quarter-epoch, and stop when eval_loss plateaus.',
      },
    ],
    whyItMattersInAI:
      'LoRA/QLoRA democratized LLM customization—letting solo AI engineers specialize open models on single GPUs and swap domain adapters dynamically in production.',
    summary:
      'LoRA/QLoRA update tiny low-rank adapter matrices atop frozen (or 4-bit quantized) base models, slashing GPU memory and training cost while preventing catastrophic forgetting.',
    importantPoints: [
      'Trainable parameters drop from 100% to ~0.5–2% with LoRA.',
      'Watch eval_loss vs train_loss to prevent overfitting.',
      'Merge LoRA weights before deployment for zero extra inference latency.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Calculate LoRA parameter count for a 1024x1024 weight matrix with rank r=8.', hint: '1024*8 + 8*1024', solution: '16,384 parameters vs 1,048,576 full parameters (~1.56%).' },
      { id: 'ex2', prompt: 'What memory savings does QLoRA add on top of LoRA?', hint: 'Quantization bit-width.', solution: 'Stores frozen base weights in 4-bit (NF4) instead of 16-bit, cutting base VRAM ~4x.' },
      { id: 'ex3', prompt: 'If train_loss drops from 1.8 -> 0.1 while eval_loss rises 1.9 -> 2.6, what happened?', hint: 'Generalization gap.', solution: 'Overfitting — reduce epochs, raise dropout/weight decay, or add more diverse training examples.' },
      { id: 'ex4', prompt: 'Why merge LoRA adapters (`merge_and_unload()`) before serving?', hint: 'Inference latency.', solution: 'Eliminates the parallel adapter branch addition during every token forward pass.' },
      { id: 'ex5', prompt: 'What role does `gradient_accumulation_steps` play on smaller GPUs?', hint: 'Effective batch size.', solution: 'Simulates a larger effective batch size by summing gradients over multiple small micro-batches before stepping.' },
    ],
    challenge: {
      id: 'ch-p6-lora',
      title: 'LoRA Parameter Savings Calculator',
      difficulty: 'Intermediate',
      prompt: 'Write `lora_savings(d: int, k: int, r: int) -> float` returning the percentage of parameters saved compared to full fine-tuning: `round((1 - (r * (d + k)) / (d * k)) * 100, 2)`.',
      starterCode: `def lora_savings(d: int, k: int, r: int) -> float:
    # Return percentage of parameters saved by LoRA
    pass
`,
      expectedBehavior: 'Accurately computes parameter savings percentage.',
      testCases: [{ input: 'd=1024, k=1024, r=8', expected: '98.44' }],
      hints: ['lora_params = r * (d + k)', 'full_params = d * k'],
      lessonId: 'p6-finetuning-lora',
      phaseId: 'phase-6',
    },
    quiz: [
      {
        id: 'q6-fl-1',
        lessonId: 'p6-finetuning-lora',
        phaseId: 'phase-6',
        topic: 'LoRA',
        type: 'mcq',
        question: 'How does LoRA dramatically reduce GPU memory and trainable parameters?',
        options: ['It deletes half the Transformer layers', 'It freezes base weights and trains two small low-rank matrices A and B', 'It converts text to grayscale images', 'It removes attention heads'],
        correctIndex: 1,
        explanation: 'Factorizing weight updates into rank-r matrices A and B shrinks trainable parameter counts by ~98–99%.',
        wrongOptionExplanations: ['Base layers remain intact.', 'Correct.', 'Unrelated.', 'All heads stay intact.'],
        difficulty: 2,
      },
      {
        id: 'q6-fl-2',
        lessonId: 'p6-finetuning-lora',
        phaseId: 'phase-6',
        topic: 'QLoRA',
        type: 'mcq',
        question: 'What is the key addition in QLoRA compared to standard LoRA?',
        options: ['Training without a loss function', 'Quantizing the frozen base model to 4-bit precision', 'Doubling the learning rate to 1.0', 'Using K-Means clustering'],
        correctIndex: 1,
        explanation: 'QLoRA stores the frozen base model in 4-bit NormalFloat (NF4), fitting large models into single GPUs.',
        wrongOptionExplanations: ['Still uses cross-entropy loss.', 'Correct.', 'Would diverge.', 'Unrelated.'],
        difficulty: 2,
      },
      {
        id: 'q6-fl-3',
        lessonId: 'p6-finetuning-lora',
        phaseId: 'phase-6',
        topic: 'Overfitting',
        type: 'scenario',
        question: 'During fine-tuning, training loss keeps falling while validation loss starts climbing steadily after epoch 2. What should you do?',
        options: ['Train for 20 more epochs', 'Stop early / use the epoch 2 checkpoint', 'Delete validation data', 'Increase rank r to 512'],
        correctIndex: 1,
        explanation: 'Rising validation loss marks the onset of overfitting; restore the lowest-val-loss checkpoint.',
        wrongOptionExplanations: ['Worsens overfitting.', 'Correct.', 'Hides the signal.', 'Increases capacity to overfit.'],
        difficulty: 2,
      },
      {
        id: 'q6-fl-4',
        lessonId: 'p6-finetuning-lora',
        phaseId: 'phase-6',
        topic: 'Deployment',
        type: 'true_false',
        question: 'True or False: Merging LoRA adapters back into the base weights (`merge_and_unload`) produces a standard model with zero extra runtime adapter overhead.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Because W + BA is linear addition, merged weights execute at full base-model speed.',
        wrongOptionExplanations: ['Correct.', 'Linearity makes merging exact.'],
        difficulty: 2,
      },
      {
        id: 'q6-fl-5',
        lessonId: 'p6-finetuning-lora',
        phaseId: 'phase-6',
        topic: 'PEFT',
        type: 'mcq',
        question: 'What does PEFT stand for?',
        options: ['Prompt Engineering For Transformers', 'Parameter-Efficient Fine-Tuning', 'Parallel Execution File Transfer', 'Python Evaluation Framework Tool'],
        correctIndex: 1,
        explanation: 'PEFT encompasses adapter methods like LoRA that adapt large models by tuning very few parameters.',
        wrongOptionExplanations: ['Not Prompt Engineering.', 'Correct.', 'Not file transfer.', 'Not an eval tool.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Powers the LoRA Domain-Specific Model and Fine-Tuned Classifier projects.',
    youtubeResources: [
      ytSearch('yt-p6-fl', 'LoRA and QLoRA Fine-Tuning Explained', 'Hugging Face', 'LoRA QLoRA PEFT fine tuning explained clearly', 'Visual intuition and Hugging Face PEFT walkthrough.', 'Intermediate', '28m', 'LoRA and PEFT'),
    ],
    documentationResources: [
      docLink('doc-p6-fl', 'LoRA Paper (Hu et al.) PDF', 'arXiv', 'https://arxiv.org/pdf/2106.09685', 'pdf', 'Original Low-Rank Adaptation research paper.'),
      docLink('doc-p6-fl2', 'Hugging Face PEFT Documentation', 'Hugging Face', 'https://huggingface.co/docs/peft/index', 'documentation', 'Official PEFT & LoRA API reference.'),
    ],
    relatedLessonIds: ['p6-prompt-rag-vs-finetune', 'p7-agents-loop-tools'],
    skillTags: ['fine_tuning', 'deep_learning', 'llms'],
  },
];
