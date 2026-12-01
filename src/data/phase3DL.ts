import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE3_DL_LESSONS: Lesson[] = [
  {
    id: 'p3-neurons-architecture',
    phaseId: 'phase-3',
    moduleId: 'p3-m1',
    order: 1,
    title: 'Artificial Neurons, Weights, Biases & Neural Architecture',
    description: 'Understand how biological inspiration translates into artificial neurons, weights, biases, dense layers, and multilayer perceptrons.',
    difficulty: 'Intermediate',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Introduction to deep learning', 'Artificial neurons', 'Neural network architecture', 'Weights', 'Biases', 'Dense layers', 'Multilayer perceptrons'],
    objectives: [
      'Compute a single artificial neuron output from inputs, weights, bias, and activation',
      'Explain how Dense (Linear) layers stack into a Multilayer Perceptron (MLP)',
      'Count trainable parameters inside a neural network layer',
    ],
    prerequisites: ['Feature Engineering, Evaluation Metrics, Overfitting & CV'],
    simpleExplanation:
      'An artificial neuron takes several input numbers, multiplies each by a learned importance score (`weight`), adds an offset (`bias`), and passes the result through an activation gate. Stack dozens of neurons into a layer, and stack multiple layers together, and you get a Neural Network (MLP) capable of learning complex non-linear patterns.',
    realLifeAnalogy:
      'Imagine deciding whether to carry an umbrella: rain forecast has a huge positive weight (+3.0), sunny sky has a negative weight (-2.0), and your personal cautiousness is the bias (+0.5). Sum those weighted clues—if the score passes your threshold, you grab the umbrella.',
    technicalExplanation:
      'A Dense (fully connected) layer transforms an input tensor $x \\in \\mathbb{R}^{B \\times d_{in}}$ into $z = xW^T + b$, where $W \\in \\mathbb{R}^{d_{out} \\times d_{in}}$ and $b \\in \\mathbb{R}^{d_{out}}$. Without non-linear activation functions between layers, stacking linear layers collapses algebraically into a single linear transformation—so non-linearities are mandatory for deep representation learning.',
    vocabulary: [
      { term: 'Weight (W)', definition: 'Learnable multiplier determining how strongly an input influences a neuron.' },
      { term: 'Bias (b)', definition: 'Learnable offset shifting a neuron’s activation threshold.' },
      { term: 'Dense / Linear Layer', definition: 'Layer where every input connects to every output neuron.' },
      { term: 'MLP', definition: 'Multilayer Perceptron — input layer, one or more hidden dense layers with activations, and output layer.' },
    ],
    examples: [
      {
        title: 'Parameter count in a PyTorch Linear layer',
        explanation: 'nn.Linear(128, 64) has 128*64 weights + 64 biases = 8,256 parameters.',
        code: `import torch.nn as nn\nlayer = nn.Linear(128, 64)\nprint(sum(p.numel() for p in layer.parameters()))  # 8256`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import torch
import torch.nn as nn

class SimpleMLP(nn.Module):
    def __init__(self, in_dim: int, hidden: int, out_dim: int):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, hidden),
            nn.ReLU(),
            nn.Linear(hidden, out_dim)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)

model = SimpleMLP(4, 16, 2)
sample = torch.randn(3, 4)
print("Logits shape:", model(sample).shape)`,
      lineByLine: [
        { lines: 'Lines 4-11', explanation: 'Defines a 2-layer MLP with ReLU non-linearity inside nn.Sequential.' },
        { lines: 'Lines 13-14', explanation: 'forward() specifies how batch tensors flow through the layers.' },
        { lines: 'Lines 16-18', explanation: 'Passes a batch of 3 samples (4 features each), outputting shape (3, 2).' },
      ],
    },
    diagram: {
      type: 'image',
      src: '/src/assets/images/diagram_neural_network_1796136798703.jpg',
      caption: 'Multilayer Neural Network Architecture: Input -> Hidden Dense Layers (Weights & Biases + ReLU) -> Output',
    },
    commonMistakes: [
      {
        mistake: 'Putting two `nn.Linear` layers back-to-back with no activation function',
        why: 'Two linear maps multiply together into a single linear map, losing all deep representation power.',
        fix: 'Insert ReLU/GELU between hidden linear layers.',
      },
    ],
    whyItMattersInAI:
      'Every Transformer block in GPT, Claude, and Gemini still contains a 2-layer MLP (Feed-Forward Network) storing massive factual knowledge inside dense weights.',
    summary:
      'Neurons compute weighted sums plus bias; stacking Dense layers with non-linear activations creates MLPs that model arbitrarily rich functions.',
    importantPoints: [
      'Parameters in Linear(in, out) = in * out + out.',
      'Always place non-linear activations between hidden Dense layers.',
      'Input batch shape is (batch_size, num_features).',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Calculate total parameters in `nn.Linear(10, 5)` including biases.', hint: '10 * 5 + 5', solution: '55 parameters.' },
      { id: 'ex2', prompt: 'Compute neuron output for x=[2, -1], w=[0.5, 3.0], b=1.0.', hint: '2*0.5 + (-1)*3.0 + 1.0', solution: '-1.0' },
      { id: 'ex3', prompt: 'Explain why an MLP needs activation functions between hidden layers.', hint: 'Linearity collapse.', solution: 'Without non-linear activations, stacked linear layers simplify to one linear layer.' },
      { id: 'ex4', prompt: 'Write a 3-layer `nn.Sequential` going 16 -> 32 -> 16 -> 1 with ReLU.', hint: 'No activation after final logit if using BCEWithLogitsLoss.', solution: 'nn.Sequential(nn.Linear(16,32), nn.ReLU(), nn.Linear(32,16), nn.ReLU(), nn.Linear(16,1))' },
      { id: 'ex5', prompt: 'If batch size is 32 and input has 784 pixels, what is the input tensor shape?', hint: '(batch, features)', solution: '(32, 784)' },
    ],
    challenge: {
      id: 'ch-p3-neuron',
      title: 'MLP Parameter Counter',
      difficulty: 'Intermediate',
      prompt: 'Write `count_mlp_params(layer_dims: list[int]) -> int` returning total weights + biases for consecutive dense layers, e.g., `[4, 8, 2]` -> `(4*8+8) + (8*2+2) = 58`.',
      starterCode: `def count_mlp_params(layer_dims: list[int]) -> int:
    # Sum weights + biases for each consecutive pair
    pass
`,
      expectedBehavior: 'Computes exact parameter count across arbitrary layer widths.',
      testCases: [{ input: '[4, 8, 2]', expected: '58' }],
      hints: ['for a, b in zip(layer_dims, layer_dims[1:]): total += a * b + b'],
      lessonId: 'p3-neurons-architecture',
      phaseId: 'phase-3',
    },
    quiz: [
      {
        id: 'q3-na-1',
        lessonId: 'p3-neurons-architecture',
        phaseId: 'phase-3',
        topic: 'Parameters',
        type: 'mcq',
        question: 'How many trainable parameters (weights + biases) does `nn.Linear(20, 10)` have?',
        options: ['200', '210', '30', '220'],
        correctIndex: 1,
        explanation: '20 * 10 = 200 weights plus 10 biases = 210 parameters.',
        wrongOptionExplanations: ['Forgot the 10 biases.', 'Correct.', 'Added instead of multiplied.', 'Too high.'],
        difficulty: 2,
      },
      {
        id: 'q3-na-2',
        lessonId: 'p3-neurons-architecture',
        phaseId: 'phase-3',
        topic: 'Non-linearity',
        type: 'true_false',
        question: 'True or False: A 10-layer neural network with NO activation functions can only learn linear relationships.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Composing linear matrices collapses into a single linear matrix.',
        wrongOptionExplanations: ['Correct.', 'Non-linear activations are what enable curved decision boundaries.'],
        difficulty: 2,
      },
      {
        id: 'q3-na-3',
        lessonId: 'p3-neurons-architecture',
        phaseId: 'phase-3',
        topic: 'Weights & Biases',
        type: 'mcq',
        question: 'What is the role of the bias term `b` in `z = w * x + b`?',
        options: ['Slows down gradient descent', 'Shifts the activation threshold independently of inputs', 'Deletes negative weights', 'Stores dataset labels'],
        correctIndex: 1,
        explanation: 'Bias lets a neuron activate even when inputs are zero or shifted.',
        wrongOptionExplanations: ['Does not slow training.', 'Correct.', 'Does not delete weights.', 'Parameters do not store labels.'],
        difficulty: 1,
      },
      {
        id: 'q3-na-4',
        lessonId: 'p3-neurons-architecture',
        phaseId: 'phase-3',
        topic: 'PyTorch',
        type: 'code_completion',
        question: 'In a PyTorch `nn.Module` subclass, which method defines the forward pass?',
        options: ['run(self, x)', 'forward(self, x)', 'predict(self, x)', 'call(self, x)'],
        correctIndex: 1,
        explanation: 'PyTorch invokes forward(self, x) automatically when you call model(x).',
        wrongOptionExplanations: ['Not nn.Module convention.', 'Correct.', 'Sklearn convention.', 'Internal __call__ delegates to forward.'],
        difficulty: 1,
      },
      {
        id: 'q3-na-5',
        lessonId: 'p3-neurons-architecture',
        phaseId: 'phase-3',
        topic: 'Shapes',
        type: 'mcq',
        question: 'If input batch shape is `(64, 128)` and passes through `nn.Linear(128, 32)`, what is the output shape?',
        options: ['(32, 128)', '(64, 32)', '(64, 128)', '(128, 32)'],
        correctIndex: 1,
        explanation: 'Batch size (64) stays unchanged; feature dimension transforms from 128 to 32.',
        wrongOptionExplanations: ['Swapped dims.', 'Correct.', 'Feature dim changed to 32.', 'Lost batch dim.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Foundation for MNIST Digit Classifier and Neural Network from Scratch.',
    youtubeResources: [
      ytSearch('yt-p3-na', 'But what is a Neural Network?', '3Blue1Brown', '3Blue1Brown But what is a neural network', 'World-famous geometric visualization of neurons, weights, and layers.', 'Beginner', '19m', 'Neural network intuition'),
    ],
    documentationResources: [
      docLink('doc-p3-na', 'Build the Neural Network — PyTorch Tutorials', 'PyTorch.org', 'https://pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html', 'documentation', 'Official PyTorch nn.Module tutorial.'),
    ],
    relatedLessonIds: ['p2-features-eval', 'p3-backprop-training'],
    skillTags: ['deep_learning', 'mathematics'],
  },
  {
    id: 'p3-backprop-training',
    phaseId: 'phase-3',
    moduleId: 'p3-m2',
    order: 2,
    title: 'Activations, Forward/Backpropagation, Loss & Optimization',
    description: 'Trace how networks learn via forward propagation, loss functions, backpropagation gradients, gradient descent, Adam, epochs, batch size, and learning rate.',
    difficulty: 'Intermediate',
    durationMinutes: 45,
    contentStatus: 'complete',
    subtopics: [
      'Activation functions', 'Forward propagation', 'Loss functions', 'Backpropagation',
      'Gradient descent', 'Optimization', 'Epochs', 'Batch size', 'Learning rate',
    ],
    objectives: [
      'Compare ReLU, GELU, Sigmoid, and Softmax activations',
      'Explain how Cross-Entropy and MSE loss quantify prediction error',
      'Trace the 5-step PyTorch training loop: zero_grad, forward, loss, backward, step',
    ],
    prerequisites: ['Artificial Neurons, Weights, Biases & Neural Architecture'],
    simpleExplanation:
      'Training a neural network is a repeating 4-beat rhythm: (1) Forward pass makes a guess, (2) Loss function scores how wrong the guess was, (3) Backpropagation uses the chain rule to figure out which weights caused the error, and (4) the Optimizer nudges every weight slightly downhill using the `learning_rate`.',
    realLifeAnalogy:
      'Imagine blindfolded hiking down a foggy mountain to reach the lowest valley (minimum loss). Your feet feel which direction slopes downhill (`gradient` via backprop), and your stride size (`learning_rate`) decides how big a step you take—too tiny takes forever, too huge overshoots the valley!',
    technicalExplanation:
      'ReLU ($\\max(0, x)$) and GELU prevent vanishing gradients common in deep Sigmoid stacks. During `loss.backward()`, PyTorch’s autograd walks the dynamic computation graph backwards using the chain rule to populate `param.grad`. Optimizers like SGD or Adam update weights via `optimizer.step()`. One **epoch** equals one full pass through the dataset, split into mini-batches of `batch_size`.',
    vocabulary: [
      { term: 'ReLU / GELU', definition: 'Modern hidden-layer activations; GELU is standard in Transformers.' },
      { term: 'Backpropagation', definition: 'Chain-rule algorithm computing partial derivatives of loss w.r.t. every parameter.' },
      { term: 'Learning Rate (lr)', definition: 'Step size scaling weight updates; typically 1e-3 for Adam or 1e-4 for fine-tuning.' },
      { term: 'Epoch vs Batch', definition: 'One epoch = full dataset; one batch = mini-subset processed per optimizer step.' },
    ],
    examples: [
      {
        title: 'The Universal 5-Line PyTorch Training Step',
        explanation: 'Never forget optimizer.zero_grad() before loss.backward().',
        code: `optimizer.zero_grad()
preds = model(x_batch)
loss = criterion(preds, y_batch)
loss.backward()
optimizer.step()`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import torch
import torch.nn as nn

model = nn.Linear(2, 1)
optimizer = torch.optim.Adam(model.parameters(), lr=0.05)
criterion = nn.MSELoss()

X = torch.tensor([[1.0, 2.0], [2.0, 3.0], [4.0, 5.0]])
y = torch.tensor([[5.0], [8.0], [14.0]])

for epoch in range(200):
    optimizer.zero_grad()
    loss = criterion(model(X), y)
    loss.backward()
    optimizer.step()

print("Final loss:", round(float(loss.item()), 5))`,
      lineByLine: [
        { lines: 'Lines 4-6', explanation: 'Creates linear model, Adam optimizer (lr=0.05), and MSE loss.' },
        { lines: 'Line 12', explanation: 'Clears accumulated gradients from previous step.' },
        { lines: 'Lines 13-14', explanation: 'Forward pass computes predictions and scalar loss.' },
        { lines: 'Lines 15-16', explanation: 'backward() computes dLoss/dW and step() updates weights.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting `optimizer.zero_grad()` inside the training loop',
        why: 'PyTorch accumulates gradients across backward() calls by default, causing exploding updates.',
        fix: 'Always call `optimizer.zero_grad()` at the start of every batch step.',
      },
      {
        mistake: 'Setting learning_rate too high (e.g., 1.0 with Adam)',
        why: 'Weights diverge wildly and loss becomes `NaN`.',
        fix: 'Start around 1e-3 for training from scratch or 2e-5 for fine-tuning.',
      },
    ],
    whyItMattersInAI:
      'Every GPT pretraining run, LoRA fine-tune, and vision classifier executes this exact forward -> loss -> backward -> optimizer.step() cycle billions of times.',
    summary:
      'Forward pass predicts, loss measures error, backprop computes gradients, and optimizers step downhill controlled by learning rate and batch size.',
    importantPoints: [
      'Always call optimizer.zero_grad() before loss.backward().',
      'CrossEntropyLoss in PyTorch expects raw logits (do NOT apply Softmax manually before it).',
      'Too high LR -> NaN/oscillating loss; too low LR -> stalled training.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Write out the 5 steps of a PyTorch training batch in exact order.', hint: 'zero_grad -> forward -> loss -> backward -> step.', solution: '1. optimizer.zero_grad() 2. out=model(x) 3. loss=fn(out,y) 4. loss.backward() 5. optimizer.step()' },
      { id: 'ex2', prompt: 'If a dataset has 1,000 samples and batch_size=50, how many steps are in 1 epoch?', hint: '1000 / 50', solution: '20 optimizer steps per epoch.' },
      { id: 'ex3', prompt: 'Apply ReLU to [-3.0, 0.0, 2.5].', hint: 'max(0, x)', solution: '[0.0, 0.0, 2.5]' },
      { id: 'ex4', prompt: 'Why should you NOT put `nn.Softmax()` at the end of a model trained with `nn.CrossEntropyLoss()`?', hint: 'Double softmax.', solution: 'CrossEntropyLoss applies LogSoftmax internally for numerical stability.' },
      { id: 'ex5', prompt: 'What happens if loss suddenly prints `nan` during epoch 1?', hint: 'Learning rate / exploding gradients.', solution: 'Learning rate is likely too high or inputs contain NaNs; lower LR and clip gradients.' },
    ],
    challenge: {
      id: 'ch-p3-gd',
      title: 'Single-Step Gradient Descent',
      difficulty: 'Intermediate',
      prompt: 'Write `gd_step(weight: float, grad: float, lr: float) -> float` returning the updated weight `weight - lr * grad` rounded to 6 decimals.',
      starterCode: `def gd_step(weight: float, grad: float, lr: float) -> float:
    # Return updated weight after one gradient descent step
    pass
`,
      expectedBehavior: 'Moves weight opposite to gradient direction scaled by lr.',
      testCases: [{ input: 'weight=2.0, grad=4.0, lr=0.1', expected: '1.6' }],
      hints: ['return round(weight - lr * grad, 6)'],
      lessonId: 'p3-backprop-training',
      phaseId: 'phase-3',
    },
    quiz: [
      {
        id: 'q3-bt-1',
        lessonId: 'p3-backprop-training',
        phaseId: 'phase-3',
        topic: 'PyTorch Loop',
        type: 'debugging',
        question: 'What happens if you omit `optimizer.zero_grad()` in a PyTorch training loop?',
        options: ['Faster convergence', 'Gradients accumulate across steps, corrupting updates', 'Model weights freeze at zero', 'RuntimeError'],
        correctIndex: 1,
        explanation: 'PyTorch adds new gradients onto existing `.grad` buffers unless zeroed.',
        wrongOptionExplanations: ['Corrupts direction.', 'Correct.', 'Weights keep changing wildly.', 'No automatic error—silent bug!'],
        difficulty: 2,
      },
      {
        id: 'q3-bt-2',
        lessonId: 'p3-backprop-training',
        phaseId: 'phase-3',
        topic: 'Loss Functions',
        type: 'mcq',
        question: 'Which loss function is standard for multi-class classification?',
        options: ['Mean Squared Error', 'Cross-Entropy Loss', 'Cosine Distance', 'L1 Loss'],
        correctIndex: 1,
        explanation: 'Cross-Entropy penalizes confident wrong class probabilities sharply.',
        wrongOptionExplanations: ['MSE is for continuous regression.', 'Correct.', 'For embeddings.', 'For robust regression.'],
        difficulty: 1,
      },
      {
        id: 'q3-bt-3',
        lessonId: 'p3-backprop-training',
        phaseId: 'phase-3',
        topic: 'Epochs & Batches',
        type: 'mcq',
        question: 'With 600 training images and `batch_size=100`, how many batches make 1 epoch?',
        options: ['6', '100', '600', '60,000'],
        correctIndex: 0,
        explanation: '600 / 100 = 6 mini-batches per full pass (epoch).',
        wrongOptionExplanations: ['Correct.', 'That is batch size.', 'Total samples.', 'Multiplied instead of divided.'],
        difficulty: 1,
      },
      {
        id: 'q3-bt-4',
        lessonId: 'p3-backprop-training',
        phaseId: 'phase-3',
        topic: 'Learning Rate',
        type: 'scenario',
        question: 'During training, your loss jumps from 0.8 to 4.2 to `NaN` in 5 steps. What is the first fix to try?',
        options: ['Increase learning rate 10x', 'Decrease learning rate (e.g., 10x smaller) and check gradient clipping', 'Remove validation set', 'Set epochs=1'],
        correctIndex: 1,
        explanation: 'Diverging / NaN loss is the classic symptom of an excessively large learning rate.',
        wrongOptionExplanations: ['Worsens divergence.', 'Correct.', 'Unrelated.', 'Does not fix divergence.'],
        difficulty: 2,
      },
      {
        id: 'q3-bt-5',
        lessonId: 'p3-backprop-training',
        phaseId: 'phase-3',
        topic: 'Backpropagation',
        type: 'true_false',
        question: 'True or False: Backpropagation uses the calculus chain rule to compute gradients from the output loss back toward earlier layers.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Reverse-mode automatic differentiation applies the chain rule efficiently in one backward pass.',
        wrongOptionExplanations: ['Correct.', 'Chain rule is the mathematical core of backprop.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Core training engine in MNIST Digit Classifier and Neural Network from Scratch.',
    youtubeResources: [
      ytSearch('yt-p3-bt', 'Backpropagation & Micrograd From Scratch', 'Andrej Karpathy', 'Andrej Karpathy micrograd backpropagation', 'Unmatched intuition building autograd and backprop from scratch.', 'Intermediate', '2h 25m', 'Autograd and backprop'),
      ytSearch('yt-p3-bt2', 'Gradient Descent Step-by-Step', '3Blue1Brown', '3Blue1Brown gradient descent how neural networks learn', 'Visual explanation of loss landscapes and gradient descent.', 'Beginner', '21m', 'Gradient descent'),
    ],
    documentationResources: [
      docLink('doc-p3-bt', 'Optimization Loop — PyTorch Tutorials', 'PyTorch.org', 'https://pytorch.org/tutorials/beginner/basics/optimization_tutorial.html', 'documentation', 'Official PyTorch training loop documentation.'),
    ],
    relatedLessonIds: ['p3-neurons-architecture', 'p3-tensors-pytorch-cnn'],
    skillTags: ['deep_learning', 'mathematics'],
  },
  {
    id: 'p3-tensors-pytorch-cnn',
    phaseId: 'phase-3',
    moduleId: 'p3-m3',
    order: 3,
    title: 'Tensors, PyTorch/TensorFlow, CNNs & Transfer Learning',
    description: 'Work with GPU tensors, compare PyTorch and TensorFlow, build Convolutional Neural Networks for computer vision, and apply transfer learning.',
    difficulty: 'Intermediate',
    durationMinutes: 45,
    contentStatus: 'complete',
    subtopics: ['Tensor operations', 'PyTorch', 'TensorFlow', 'CNN', 'Computer vision', 'Image classification', 'Transfer learning', 'Neural networks from scratch'],
    objectives: [
      'Manipulate PyTorch tensor shapes, devices (CPU/GPU), and autograd (`torch.no_grad()`)',
      'Explain why CNNs (Conv2d + Pooling) excel on images compared to flattened MLPs',
      'Apply Transfer Learning by freezing a pretrained backbone and training a new head',
    ],
    prerequisites: ['Activations, Forward/Backpropagation, Loss & Optimization'],
    simpleExplanation:
      'A `tensor` is just a multi-dimensional array (like NumPy) that can live on a GPU and track gradients automatically. While PyTorch is the research & industry favorite for dynamic flexibility (and TensorFlow/Keras excels in certain deployment stacks), both use tensors. For images, **Convolutional Neural Networks (CNNs)** slide small pattern detectors (edges -> textures -> shapes) across pixels, and **Transfer Learning** reuses a giant pretrained vision model instead of training from zero.',
    realLifeAnalogy:
      'Training a vision model from scratch on 500 photos is like teaching a newborn human how edges, shapes, and lighting work from zero. Transfer learning is hiring an experienced photographer and simply teaching them the names of your 5 new flower species.',
    technicalExplanation:
      'Images have spatial 2D structure `(B, C, H, W)` in PyTorch. `nn.Conv2d` shares a small `3x3` kernel across every spatial position—dramatically cutting parameters and preserving translation invariance. During evaluation/inference, always switch `model.eval()` (disabling Dropout and locking BatchNorm stats) and wrap in `with torch.no_grad():`.',
    vocabulary: [
      { term: 'Tensor', definition: 'GPU-capable multi-dimensional array supporting automatic differentiation.' },
      { term: 'Conv2d', definition: '2D convolution sliding learnable spatial filters across an image.' },
      { term: 'Transfer Learning', definition: 'Reusing pretrained weights from ImageNet/large corpora and fine-tuning on a smaller target task.' },
    ],
    examples: [
      {
        title: 'Proper PyTorch Inference Context',
        explanation: 'Always use model.eval() + torch.no_grad() during evaluation.',
        code: `model.eval()\nwith torch.no_grad():\n    logits = model(test_images)\n    preds = logits.argmax(dim=1)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import torch
import torch.nn as nn

class TinyCNN(nn.Module):
    def __init__(self, num_classes: int = 10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(1, 16, kernel_size=3, padding=1),
            nn.ReLU(),
            nn.MaxPool2d(2)
        )
        self.classifier = nn.Linear(16 * 14 * 14, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = torch.flatten(x, start_dim=1)
        return self.classifier(x)

cnn = TinyCNN()
print("Output shape:", cnn(torch.randn(4, 1, 28, 28)).shape)`,
      lineByLine: [
        { lines: 'Lines 7-11', explanation: 'Extracts 16 feature maps via 3x3 convolution and halves 28x28 -> 14x14 via MaxPool2d.' },
        { lines: 'Line 12', explanation: 'Projects flattened 16*14*14 features into 10 class logits.' },
        { lines: 'Lines 15-17', explanation: 'Preserves batch dim (start_dim=1) while flattening spatial features.' },
        { lines: 'Line 20', explanation: 'Verifies batch of 4 grayscale 28x28 images outputs (4, 10).' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting `model.eval()` and `torch.no_grad()` during testing/inference',
        why: 'Dropout keeps randomly zeroing activations and autograd wastes huge GPU memory.',
        fix: 'Wrap validation/inference in `model.eval()` + `with torch.no_grad():`.',
      },
    ],
    whyItMattersInAI:
      'Multimodal LLMs (like Gemini Vision and CLIP) use vision encoders built on CNN/ViT tensor pipelines and transfer learning.',
    summary:
      'PyTorch/TensorFlow run tensor graphs on GPUs; CNNs capture spatial image hierarchies; Transfer Learning adapts pretrained models rapidly with small datasets.',
    importantPoints: [
      'PyTorch image convention is (Batch, Channels, Height, Width).',
      'Always call model.train() for training and model.eval() + torch.no_grad() for inference.',
      'Freeze early backbone layers first during small-dataset transfer learning.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'An image batch has shape (8, 3, 28, 28). After `nn.MaxPool2d(2)`, what is its new shape?', hint: 'Halves H and W.', solution: '(8, 3, 14, 14)' },
      { id: 'ex2', prompt: 'Write the two context lines required before running validation predictions in PyTorch.', hint: 'eval and no_grad.', solution: 'model.eval()\nwith torch.no_grad():' },
      { id: 'ex3', prompt: 'Freeze all parameters in `backbone` using a loop.', hint: 'param.requires_grad = False', solution: 'for p in backbone.parameters():\n    p.requires_grad = False' },
      { id: 'ex4', prompt: 'Move tensor `x` to GPU if CUDA is available else CPU.', hint: 'torch.device', solution: 'device = "cuda" if torch.cuda.is_available() else "cpu"\nx = x.to(device)' },
      { id: 'ex5', prompt: 'Compare PyTorch vs TensorFlow in 2 sentences.', hint: 'Dynamic eager vs static/Keras ecosystem.', solution: 'PyTorch leads research and modern LLM/agent stacks with Pythonic eager execution; TensorFlow/Keras offers mature production serving (TF Serving/TFLite).' },
    ],
    challenge: {
      id: 'ch-p3-conv',
      title: 'Conv2d Output Shape Calculator',
      difficulty: 'Intermediate',
      prompt: 'Write `conv_out_size(size: int, kernel: int, padding: int = 0, stride: int = 1) -> int` using `((size + 2 * padding - kernel) // stride) + 1`.',
      starterCode: `def conv_out_size(size: int, kernel: int, padding: int = 0, stride: int = 1) -> int:
    # Compute spatial output dimension
    pass
`,
      expectedBehavior: 'Accurately computes post-convolution height/width.',
      testCases: [{ input: 'size=28, kernel=3, padding=1, stride=1', expected: '28' }],
      hints: ['return ((size + 2 * padding - kernel) // stride) + 1'],
      lessonId: 'p3-tensors-pytorch-cnn',
      phaseId: 'phase-3',
    },
    quiz: [
      {
        id: 'q3-tp-1',
        lessonId: 'p3-tensors-pytorch-cnn',
        phaseId: 'phase-3',
        topic: 'PyTorch Shapes',
        type: 'mcq',
        question: 'What is the standard image tensor dimension order in PyTorch `nn.Conv2d`?',
        options: ['(Batch, Height, Width, Channels)', '(Batch, Channels, Height, Width)', '(Channels, Batch, Height, Width)', '(Height, Width, Batch)'],
        correctIndex: 1,
        explanation: 'PyTorch uses NCHW: (Batch, Channels, Height, Width).',
        wrongOptionExplanations: ['TensorFlow defaults to NHWC.', 'Correct.', 'Batch is dim 0.', 'Missing channels and wrong order.'],
        difficulty: 2,
      },
      {
        id: 'q3-tp-2',
        lessonId: 'p3-tensors-pytorch-cnn',
        phaseId: 'phase-3',
        topic: 'Evaluation Mode',
        type: 'mcq',
        question: 'Why must you call `model.eval()` before evaluating a model with Dropout or BatchNorm?',
        options: ['It increases learning rate', 'It disables random Dropout and uses running BatchNorm averages for deterministic predictions', 'It compiles to ONNX', 'It clears GPU memory'],
        correctIndex: 1,
        explanation: 'Without model.eval(), Dropout keeps dropping neurons randomly during testing.',
        wrongOptionExplanations: ['Does not touch LR.', 'Correct.', 'Does not compile.', 'Use torch.no_grad() for memory.'],
        difficulty: 2,
      },
      {
        id: 'q3-tp-3',
        lessonId: 'p3-tensors-pytorch-cnn',
        phaseId: 'phase-3',
        topic: 'Transfer Learning',
        type: 'true_false',
        question: 'True or False: Transfer learning works well on small datasets because early vision layers already detect universal edges and textures.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Pretrained visual features transfer strongly across domains.',
        wrongOptionExplanations: ['Correct.', 'Universal low-level features are reusable.'],
        difficulty: 1,
      },
      {
        id: 'q3-tp-4',
        lessonId: 'p3-tensors-pytorch-cnn',
        phaseId: 'phase-3',
        topic: 'Autograd',
        type: 'code_completion',
        question: 'Which context manager disables gradient tracking during inference to save memory and speed up execution?',
        options: ['with torch.eval():', 'with torch.no_grad():', 'with torch.zero_grad():', 'with torch.freeze():'],
        correctIndex: 1,
        explanation: 'torch.no_grad() skips building the autograd computation graph.',
        wrongOptionExplanations: ['eval() is a module method, not context manager.', 'Correct.', 'zero_grad() is an optimizer method.', 'Does not exist.'],
        difficulty: 2,
      },
      {
        id: 'q3-tp-5',
        lessonId: 'p3-tensors-pytorch-cnn',
        phaseId: 'phase-3',
        topic: 'CNNs',
        type: 'mcq',
        question: 'Why are CNNs better than MLPs for high-resolution images?',
        options: ['CNNs ignore colors', 'Weight sharing across small kernels dramatically reduces parameters and captures spatial locality', 'CNNs do not need activations', 'CNNs cannot overfit'],
        correctIndex: 1,
        explanation: 'Sliding a 3x3 filter reuses weights across every pixel location instead of learning separate weights per pixel.',
        wrongOptionExplanations: ['CNNs process RGB channels.', 'Correct.', 'CNNs still use ReLU/GELU.', 'CNNs can still overfit without regularization.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Used directly in MNIST Digit Classifier and Transfer Learning Image Classifier.',
    youtubeResources: [
      ytSearch('yt-p3-tp', 'PyTorch for Deep Learning Full Course', 'freeCodeCamp', 'freeCodeCamp PyTorch for Deep Learning Daniel Bourke', 'Hands-on PyTorch tensors, CNNs, and transfer learning.', 'Intermediate', '25h', 'PyTorch and Computer Vision'),
    ],
    documentationResources: [
      docLink('doc-p3-tp', 'Transfer Learning for Computer Vision — PyTorch', 'PyTorch.org', 'https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html', 'documentation', 'Official PyTorch transfer learning tutorial.'),
    ],
    relatedLessonIds: ['p3-backprop-training', 'p4-nlp-tokenization-embeddings'],
    skillTags: ['deep_learning', 'python'],
  },
];
