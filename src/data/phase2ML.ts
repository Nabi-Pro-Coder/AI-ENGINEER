import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE2_ML_LESSONS: Lesson[] = [
  {
    id: 'p2-intro-workflow',
    phaseId: 'phase-2',
    moduleId: 'p2-m1',
    order: 1,
    title: 'AI vs ML vs Deep Learning & End-to-End ML Workflow',
    description: 'Distinguish Artificial Intelligence, Machine Learning, and Deep Learning, and map out the 6-stage ML engineering workflow.',
    difficulty: 'Beginner',
    durationMinutes: 30,
    contentStatus: 'complete',
    subtopics: ['AI vs ML vs deep learning', 'ML workflow', 'Supervised vs unsupervised learning'],
    objectives: [
      'Differentiate rule-based AI, classical Machine Learning, and Deep Learning',
      'Walk through the 6 stages of a real-world ML workflow from problem framing to monitoring',
      'Choose between supervised and unsupervised paradigms for a business problem',
    ],
    prerequisites: ['Pandas, Data Visualization & Matplotlib'],
    simpleExplanation:
      'Artificial Intelligence (AI) is the broad goal of making machines act smart. Machine Learning (ML) is a subfield where computers learn patterns from data instead of hand-written `if/else` rules. Deep Learning (DL) is a specialized branch of ML using multi-layered neural networks for complex inputs like images, audio, and language.',
    realLifeAnalogy:
      'Think of three ways to sort ripe apples: (1) Hand-written rules ("if red > 80%") = Rule-based AI. (2) Measuring weight, firmness, and color on 1,000 labeled apples so an algorithm discovers the dividing boundary = Machine Learning. (3) Feeding raw camera photos directly into a multi-layer brain = Deep Learning.',
    technicalExplanation:
      'In classical programming, Rules + Data -> Answers. In Machine Learning, Data + Answers (Labels) -> Learned Model Rules. A standard production ML workflow moves through: (1) Problem Definition, (2) Data Collection & Cleaning, (3) Feature Engineering & Splitting, (4) Model Training, (5) Evaluation & Error Analysis, and (6) Deployment & Drift Monitoring.',
    vocabulary: [
      { term: 'Artificial Intelligence', definition: 'Umbrella discipline covering any technique enabling machines to mimic intelligent decision-making.' },
      { term: 'Machine Learning', definition: 'Algorithms that learn statistical mappings from training data rather than explicit rules.' },
      { term: 'Deep Learning', definition: 'ML subset using multi-layer neural networks that learn hierarchical representations automatically.' },
      { term: 'Supervised Learning', definition: 'Learning from labeled (input X, target y) pairs.' },
      { term: 'Unsupervised Learning', definition: 'Discovering hidden structure or clusters from unlabeled inputs X.' },
    ],
    examples: [
      {
        title: 'Matching Problems to ML Paradigms',
        explanation: 'Identify supervised regression, supervised classification, and unsupervised clustering.',
        code: `# Regression (continuous number): predict house price ($340,000)
# Classification (discrete category): spam vs not-spam
# Clustering (no labels): group customers by shopping behavior`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `from sklearn.linear_model import LogisticRegression
import numpy as np

# Features: [study_hours, practice_quizzes], Label: 1=Pass, 0=Retry
X = np.array([[1, 0], [2, 1], [5, 4], [7, 6]])
y = np.array([0, 0, 1, 1])

model = LogisticRegression()
model.fit(X, y)
print("Prediction for (4h, 3 quizzes):", model.predict([[4, 3]])[0])`,
      lineByLine: [
        { lines: 'Lines 1-2', explanation: 'Import Scikit-learn classifier and NumPy.' },
        { lines: 'Lines 5-6', explanation: 'Define 2D feature matrix X and 1D target labels y.' },
        { lines: 'Lines 8-9', explanation: 'Instantiate and train (.fit) the model on labeled examples.' },
        { lines: 'Line 10', explanation: 'Predict outcome for an unseen student profile.' },
      ],
    },
    diagram: {
      type: 'flow',
      caption: 'End-to-End Machine Learning Lifecycle',
      steps: [
        { label: '1. Frame Problem', detail: 'Define target metric & task type' },
        { label: '2. Clean & Split Data', detail: 'Train / Validation / Test' },
        { label: '3. Train Baseline', detail: 'Fit simple interpretable model' },
        { label: '4. Evaluate & Iterate', detail: 'Inspect errors & engineer features' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Jumping straight to deep neural networks on a 500-row spreadsheet',
        why: 'Tree ensembles (Random Forest / XGBoost) and linear baselines train faster and outperform deep nets on small tabular datasets.',
        fix: 'Start with a simple baseline (Logistic/Linear Regression or Random Forest) before scaling complexity.',
      },
    ],
    whyItMattersInAI:
      'Even when working with LLMs, understanding the ML workflow prevents data leakage, clarifies evaluation metrics, and helps you know when classical ML beats expensive LLM calls.',
    summary:
      'AI > ML > Deep Learning. Every ML system follows a disciplined loop of data preparation, splitting, baseline training, evaluation, and iteration.',
    importantPoints: [
      'Supervised learning uses labeled targets; unsupervised learning finds patterns without labels.',
      'Always build a simple baseline model first.',
      'Data quality impacts accuracy far more than exotic algorithm tweaks.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Classify whether predicting tomorrow’s temperature (°C) is Regression or Classification.', hint: 'Temperature is continuous.', solution: 'Supervised Regression.' },
      { id: 'ex2', prompt: 'Classify grouping 10,000 unlabeled news articles by topic.', hint: 'No labels provided.', solution: 'Unsupervised Learning (Clustering / Topic Modeling).' },
      { id: 'ex3', prompt: 'List the 6 stages of the ML workflow in order.', hint: 'Start with framing, end with monitoring.', solution: '1. Problem Framing, 2. Data Collection/Cleaning, 3. Split/Features, 4. Training, 5. Evaluation, 6. Deployment/Monitoring.' },
      { id: 'ex4', prompt: 'Explain why you should try LogisticRegression before a 10-layer neural net on CSV data.', hint: 'Speed, interpretability, small-data performance.', solution: 'Linear/tree baselines establish a fast, interpretable benchmark and prevent overfitting small tabular data.' },
      { id: 'ex5', prompt: 'Identify X and y in a spam detector.', hint: 'Input vs target.', solution: 'X = email text/features; y = 1 (spam) or 0 (ham).' },
    ],
    challenge: {
      id: 'ch-p2-workflow',
      title: 'Task Router Classifier',
      difficulty: 'Beginner',
      prompt: 'Write `identify_ml_task(has_labels: bool, target_is_continuous: bool) -> str` returning `"regression"`, `"classification"`, or `"unsupervised"`.',
      starterCode: `def identify_ml_task(has_labels: bool, target_is_continuous: bool) -> str:
    # Return the matching ML paradigm
    pass
`,
      expectedBehavior: 'Maps problem properties to the exact ML task.',
      testCases: [
        { input: 'True, True', expected: 'regression' },
        { input: 'True, False', expected: 'classification' },
        { input: 'False, False', expected: 'unsupervised' },
      ],
      hints: ['if not has_labels: return "unsupervised"'],
      lessonId: 'p2-intro-workflow',
      phaseId: 'phase-2',
    },
    quiz: [
      {
        id: 'q2-iw-1',
        lessonId: 'p2-intro-workflow',
        phaseId: 'phase-2',
        topic: 'AI Hierarchy',
        type: 'mcq',
        question: 'Which correctly describes the relationship between AI, ML, and Deep Learning?',
        options: ['DL contains AI', 'AI contains ML, and ML contains Deep Learning', 'ML and AI are unrelated', 'Deep Learning is only for rule-based logic'],
        correctIndex: 1,
        explanation: 'Deep Learning is a subset of Machine Learning, which is itself a subset of Artificial Intelligence.',
        wrongOptionExplanations: ['Reversed.', 'Correct.', 'ML is inside AI.', 'DL learns representations via neural networks.'],
        difficulty: 1,
      },
      {
        id: 'q2-iw-2',
        lessonId: 'p2-intro-workflow',
        phaseId: 'phase-2',
        topic: 'Supervised vs Unsupervised',
        type: 'mcq',
        question: 'Predicting whether a credit card transaction is fraudulent using historical labeled transactions is:',
        options: ['Unsupervised clustering', 'Supervised classification', 'Supervised regression', 'Reinforcement learning'],
        correctIndex: 1,
        explanation: 'Because historical transactions have discrete fraud/legit labels, it is supervised classification.',
        wrongOptionExplanations: ['Labels exist.', 'Correct.', 'Output is a category, not a continuous number.', 'Not reward-action loop.'],
        difficulty: 1,
      },
      {
        id: 'q2-iw-3',
        lessonId: 'p2-intro-workflow',
        phaseId: 'phase-2',
        topic: 'Baselines',
        type: 'true_false',
        question: 'True or False: In ML engineering, building a fast simple baseline before complex models helps catch pipeline bugs early.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. A simple baseline validates data loading, feature shapes, and evaluation metrics immediately.',
        wrongOptionExplanations: ['Correct.', 'Baselines are essential engineering discipline.'],
        difficulty: 1,
      },
      {
        id: 'q2-iw-4',
        lessonId: 'p2-intro-workflow',
        phaseId: 'phase-2',
        topic: 'Workflow',
        type: 'mcq',
        question: 'Which Scikit-learn method trains a model on features X and targets y?',
        options: ['model.train(X, y)', 'model.fit(X, y)', 'model.learn(X, y)', 'model.eval(X, y)'],
        correctIndex: 1,
        explanation: 'All Scikit-learn estimators follow the uniform `.fit(X, y)` and `.predict(X)` interface.',
        wrongOptionExplanations: ['PyTorch uses .train() for mode, sklearn uses .fit().', 'Correct.', 'Not a sklearn method.', 'Not a sklearn method.'],
        difficulty: 1,
      },
      {
        id: 'q2-iw-5',
        lessonId: 'p2-intro-workflow',
        phaseId: 'phase-2',
        topic: 'Unsupervised',
        type: 'scenario',
        question: 'You have 50,000 customer purchase logs with NO labels and want to discover 4 natural buyer personas. What should you use?',
        options: ['Linear Regression', 'Unsupervised Clustering', 'Logistic Regression', 'Confusion Matrix'],
        correctIndex: 1,
        explanation: 'Clustering discovers natural groupings in unlabeled data.',
        wrongOptionExplanations: ['Requires numeric targets.', 'Correct.', 'Requires class labels.', 'Evaluation chart for classifiers.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Sets up the end-to-end structure for House Price Prediction and Spam Classifier.',
    youtubeResources: [
      ytSearch('yt-p2-iw', 'Machine Learning for Everybody', 'freeCodeCamp', 'freeCodeCamp Machine Learning for Everybody Kylie Ying', 'Clear conceptual and coding intro to ML workflow.', 'Beginner', '3h 53m', 'ML foundations'),
    ],
    documentationResources: [
      docLink('doc-p2-iw', 'Scikit-learn Getting Started', 'Scikit-learn', 'https://scikit-learn.org/stable/getting_started.html', 'documentation', 'Official Scikit-learn intro to estimators, fit, and predict.'),
    ],
    relatedLessonIds: ['p1-pandas-matplotlib', 'p2-data-splits'],
    skillTags: ['machine_learning', 'data_analysis'],
  },
  {
    id: 'p2-data-splits',
    phaseId: 'phase-2',
    moduleId: 'p2-m1',
    order: 2,
    title: 'Data Cleaning, Preprocessing, Features, Labels & Splits',
    description: 'Clean messy datasets, separate features (X) and labels (y), and create leak-free training, validation, and test splits.',
    difficulty: 'Beginner',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Data collection', 'Data cleaning', 'Data preprocessing', 'Features', 'Labels', 'Training datasets', 'Testing datasets', 'Validation datasets'],
    objectives: [
      'Separate input feature matrix X from target label vector y',
      'Split data into Training, Validation, and Testing sets cleanly',
      'Prevent data leakage by fitting scalers/imputers ONLY on the training split',
    ],
    prerequisites: ['AI vs ML vs Deep Learning & End-to-End ML Workflow'],
    simpleExplanation:
      'Features (`X`) are the clues a model looks at (like house size and bedrooms); the label (`y`) is the answer we want to predict (price). Never let the model memorize the test! We split data into Training (study textbook), Validation (practice mock exams to tune settings), and Testing (final sealed exam touched only once at the end).',
    realLifeAnalogy:
      'If a teacher gives you the exact final exam questions to study beforehand, scoring 100% proves nothing—that is data leakage. Keeping a sealed test set ensures you truly generalize to unseen problems.',
    technicalExplanation:
      'A classic bug is running `StandardScaler().fit_transform(X)` on the entire dataset before `train_test_split()`. Doing so leaks test-set mean and standard deviation into training. Always split first (`X_train, X_test, y_train, y_test = train_test_split(...)`), call `.fit_transform()` on `X_train`, and `.transform()` ONLY on `X_val` and `X_test`.',
    vocabulary: [
      { term: 'Feature (X)', definition: 'An individual measurable input attribute fed into a model.' },
      { term: 'Label (y)', definition: 'The ground-truth target value the model learns to predict.' },
      { term: 'Train / Val / Test Split', definition: 'Partitioning data so training learns weights, validation tunes hyperparameters, and test measures true generalization.' },
      { term: 'Data Leakage', definition: 'Accidental exposure of test/future information during training or preprocessing, inflating scores falsely.' },
    ],
    examples: [
      {
        title: 'Leak-Free Train/Val/Test Split & Scaling',
        explanation: 'Fit scaler strictly on X_train.',
        code: `from sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)\nscaler = StandardScaler()\nX_train_s = scaler.fit_transform(X_train)\nX_test_s = scaler.transform(X_test)  # NEVER fit on X_test!`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.impute import SimpleImputer

df = pd.DataFrame({
    "sqft": [1200, 1500, None, 2100, 1800],
    "rooms": [2, 3, 3, 4, 3],
    "price": [220, 270, 260, 390, 310]
})

X = df[["sqft", "rooms"]]
y = df["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

imputer = SimpleImputer(strategy="median")
X_train_clean = imputer.fit_transform(X_train)
X_test_clean = imputer.transform(X_test)
print("Train shape:", X_train_clean.shape, "Test shape:", X_test_clean.shape)`,
      lineByLine: [
        { lines: 'Lines 5-9', explanation: 'Simulates a real dataset with a missing sqft value (None).' },
        { lines: 'Lines 11-12', explanation: 'Separates input features X from target label y.' },
        { lines: 'Line 13', explanation: 'Splits 80% train / 20% test deterministically using random_state=42.' },
        { lines: 'Lines 15-17', explanation: 'Learns median sqft strictly from X_train, then applies it to both train and test.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Calling `scaler.fit_transform(X_test)` instead of `scaler.transform(X_test)`',
        why: 'Recomputes mean/std on test samples, shifting test features onto a different scale than the model learned!',
        fix: 'Use `fit_transform` ONLY on `X_train` and `transform` on `X_val` / `X_test`.',
      },
    ],
    whyItMattersInAI:
      'Data leakage is one of the top reasons ML models work great in notebooks and fail completely in production.',
    summary:
      'Clean missing/noisy values, split into train/val/test BEFORE preprocessing, and fit scalers/imputers strictly on training data.',
    importantPoints: [
      'Always split data before scaling, imputing, or selecting features.',
      'Use stratify=y in train_test_split for imbalanced classification datasets.',
      'Keep random_state fixed during experiments for reproducibility.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Split X and y into 80% train and 20% test with random_state=42.', hint: 'test_size=0.2', solution: 'X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)' },
      { id: 'ex2', prompt: 'Why must you NOT tune hyperparameters on the final test set?', hint: 'Think about overfitting to the test set.', solution: 'Tuning on test data leaks test feedback into design choices; use a separate validation set.' },
      { id: 'ex3', prompt: 'Explain what `stratify=y` does in `train_test_split`.', hint: 'Preserves class ratios.', solution: 'Ensures train and test sets have the exact same percentage of each class label.' },
      { id: 'ex4', prompt: 'Spot the bug: `X = scaler.fit_transform(X); X_tr, X_te = train_test_split(X)`.', hint: 'Order of operations.', solution: 'Data leakage! Split first, then fit scaler only on X_tr.' },
      { id: 'ex5', prompt: 'Identify features and label in predicting student GPA from study_hours and sleep_hours.', hint: 'Inputs vs target.', solution: 'Features (X): study_hours, sleep_hours. Label (y): GPA.' },
    ],
    challenge: {
      id: 'ch-p2-splits',
      title: 'Leak-Free Min-Max Scaler',
      difficulty: 'Intermediate',
      prompt: 'Write `scale_train_test(train: list[float], test: list[float]) -> tuple[list[float], list[float]]` computing min and max ONLY from `train` and scaling both lists to `(x - min_v) / (max_v - min_v)`.',
      starterCode: `def scale_train_test(train: list[float], test: list[float]) -> tuple[list[float], list[float]]:
    # Compute min and max strictly from train, then transform both
    pass
`,
      expectedBehavior: 'Applies training min/max bounds identically to train and test.',
      testCases: [{ input: 'train=[0.0, 10.0], test=[5.0, 20.0]', expected: '([0.0, 1.0], [0.5, 2.0])' }],
      hints: ['lo, hi = min(train), max(train)', 'span = (hi - lo) or 1.0'],
      lessonId: 'p2-data-splits',
      phaseId: 'phase-2',
    },
    quiz: [
      {
        id: 'q2-ds-1',
        lessonId: 'p2-data-splits',
        phaseId: 'phase-2',
        topic: 'Data Leakage',
        type: 'debugging',
        question: 'Which code causes data leakage?',
        options: ['Splitting first, then fitting StandardScaler on X_train', 'Fitting StandardScaler on all X before train_test_split', 'Using Pipeline(Scaler, Model)', 'Setting random_state=42'],
        correctIndex: 1,
        explanation: 'Computing scaling statistics across all rows before splitting leaks test distribution info into training.',
        wrongOptionExplanations: ['Safe.', 'Correct.', 'Pipelines prevent leakage automatically.', 'Controls shuffling seed.'],
        difficulty: 2,
      },
      {
        id: 'q2-ds-2',
        lessonId: 'p2-data-splits',
        phaseId: 'phase-2',
        topic: 'Dataset Splits',
        type: 'mcq',
        question: 'What is the dedicated purpose of the Validation dataset?',
        options: ['Final unbiased evaluation after all changes', 'Tuning hyperparameters and comparing candidate models', 'Training model weights directly', 'Storing user passwords'],
        correctIndex: 1,
        explanation: 'Validation guides model selection and hyperparameter tuning while keeping the test set untouched.',
        wrongOptionExplanations: ['That is the Test set.', 'Correct.', 'That is the Training set.', 'Unrelated.'],
        difficulty: 1,
      },
      {
        id: 'q2-ds-3',
        lessonId: 'p2-data-splits',
        phaseId: 'phase-2',
        topic: 'Scaling',
        type: 'code_completion',
        question: 'After calling `scaler.fit_transform(X_train)`, which method should you call on `X_test`?',
        options: ['scaler.fit_transform(X_test)', 'scaler.transform(X_test)', 'scaler.fit(X_test)', 'scaler.reset(X_test)'],
        correctIndex: 1,
        explanation: 'transform() reuses the training mean and std without refitting on test data.',
        wrongOptionExplanations: ['Refits on test data—bug!', 'Correct.', 'Overwrites training stats.', 'Invalid method.'],
        difficulty: 2,
      },
      {
        id: 'q2-ds-4',
        lessonId: 'p2-data-splits',
        phaseId: 'phase-2',
        topic: 'Features vs Labels',
        type: 'true_false',
        question: 'True or False: In Scikit-learn, X is typically a 2D array `(n_samples, n_features)` while y is 1D `(n_samples,)`.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Even a single feature is passed as a 2D column matrix `[[x1], [x2]]`.',
        wrongOptionExplanations: ['Correct.', 'X is always 2D in sklearn estimators.'],
        difficulty: 1,
      },
      {
        id: 'q2-ds-5',
        lessonId: 'p2-data-splits',
        phaseId: 'phase-2',
        topic: 'Imbalanced Data',
        type: 'scenario',
        question: 'Only 2% of transactions are fraud. How do you ensure both train and test sets preserve the 2% fraud ratio?',
        options: ['Drop 98% of data', 'Pass stratify=y to train_test_split', 'Use test_size=0.9', 'Do not split'],
        correctIndex: 1,
        explanation: 'stratify=y preserves exact class proportions across train and test splits.',
        wrongOptionExplanations: ['Throws away valuable data.', 'Correct.', 'Leaves too little training data.', 'Cannot evaluate generalization.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Essential preprocessing step in House Price Prediction and Student Performance Predictor.',
    youtubeResources: [
      ytSearch('yt-p2-ds', 'Train Test Split and Data Leakage Explained', 'StatQuest', 'StatQuest train test split cross validation', 'Visual explanation of splits and preventing data leakage.', 'Beginner', '14m', 'Data splitting'),
    ],
    documentationResources: [
      docLink('doc-p2-ds', 'Preprocessing Data — Scikit-learn', 'Scikit-learn', 'https://scikit-learn.org/stable/modules/preprocessing.html', 'documentation', 'Official scaling, encoding, and imputation guide.'),
    ],
    relatedLessonIds: ['p2-intro-workflow', 'p2-regression-classification'],
    skillTags: ['machine_learning', 'data_analysis'],
  },
  {
    id: 'p2-regression-classification',
    phaseId: 'phase-2',
    moduleId: 'p2-m2',
    order: 3,
    title: 'Linear Regression & Logistic Regression',
    description: 'Understand continuous value prediction with Linear Regression and binary probability classification with Logistic Regression.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: ['Classification', 'Regression', 'Linear regression', 'Logistic regression'],
    objectives: [
      'Explain the line equation y = wx + b and Mean Squared Error loss in Linear Regression',
      'Understand how Logistic Regression passes wx + b through a Sigmoid to output probabilities (0 to 1)',
      'Inspect learned weights (`coef_`) and probabilities (`predict_proba`) in Scikit-learn',
    ],
    prerequisites: ['Data Cleaning, Preprocessing, Features, Labels & Splits'],
    simpleExplanation:
      'Linear Regression draws the best straight line (or plane) through data points to predict a continuous number like house price. Despite its name, Logistic Regression is a classifier: it squashes that linear score through an S-shaped Sigmoid curve so the output becomes a probability between 0% and 100%.',
    realLifeAnalogy:
      'Linear Regression is like estimating a taxi fare from distance (`$3 base + $2/km`). Logistic Regression is like estimating the chance a student passes an exam based on study hours—passing 0 hours gives ~5% chance, 10 hours gives ~98% chance, smoothly bounded between 0 and 1.',
    technicalExplanation:
      'Linear Regression learns weights $w$ and bias $b$ minimizing Mean Squared Error $\\frac{1}{n}\\sum(y_i - \\hat{y}_i)^2$. Logistic Regression computes $z = w \\cdot x + b$, applies $\\sigma(z) = \\frac{1}{1 + e^{-z}}$, and minimizes Binary Cross-Entropy (Log Loss). Predictions threshold $\\sigma(z) \\ge 0.5$ by default, though you can tune the threshold via `predict_proba()`.',
    vocabulary: [
      { term: 'Linear Regression', definition: 'Predicts a continuous scalar target as a weighted sum of input features plus bias.' },
      { term: 'Logistic Regression', definition: 'Linear model wrapped in a Sigmoid function to predict class probabilities.' },
      { term: 'Sigmoid Function', definition: 'Maps any real number (-inf, +inf) smoothly into (0, 1).' },
    ],
    examples: [
      {
        title: 'Inspecting Linear Regression Weights',
        explanation: 'See exactly how much each square foot adds to predicted price.',
        code: `from sklearn.linear_model import LinearRegression\nreg = LinearRegression().fit(X_train, y_train)\nprint("Weights:", reg.coef_, "Bias:", reg.intercept_)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `from sklearn.linear_model import LogisticRegression
import numpy as np

X_hours = np.array([[1], [2], [3], [5], [6], [8]])
y_pass = np.array([0, 0, 0, 1, 1, 1])

clf = LogisticRegression().fit(X_hours, y_pass)
probs = clf.predict_proba([[4.0]])[0]
print(f"Fail prob: {probs[0]:.2f}, Pass prob: {probs[1]:.2f}")`,
      lineByLine: [
        { lines: 'Lines 4-5', explanation: 'Creates 1-feature dataset of study hours and pass/fail labels.' },
        { lines: 'Line 7', explanation: 'Fits logistic regression decision boundary.' },
        { lines: 'Line 8', explanation: 'predict_proba returns [P(class 0), P(class 1)] summing to 1.0.' },
        { lines: 'Line 9', explanation: 'Displays probability for 4 hours of study.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming Logistic Regression is a regression algorithm because of its name',
        why: 'It predicts class probabilities and is strictly a classification algorithm.',
        fix: 'Use LinearRegression/RandomForestRegressor for numbers; LogisticRegression for categories.',
      },
    ],
    whyItMattersInAI:
      'A single dense neuron with Sigmoid activation IS Logistic Regression! Neural networks are literally stacked generalizations of linear + logistic layers.',
    summary:
      'Linear Regression predicts continuous numbers via $w \\cdot x + b$; Logistic Regression classifies categories by passing $w \\cdot x + b$ through Sigmoid.',
    importantPoints: [
      'Linear Regression -> continuous target; Logistic Regression -> classification probabilities.',
      'Use .predict_proba() when you need confidence scores or custom thresholds.',
      'Feature scaling improves Logistic Regression convergence.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Given w=2.0, b=5.0, x=10, compute Linear Regression output y.', hint: 'y = w*x + b', solution: '25.0' },
      { id: 'ex2', prompt: 'What is Sigmoid(0)?', hint: '1 / (1 + e^0)', solution: '0.5' },
      { id: 'ex3', prompt: 'Get predicted probability of class 1 for sample `x` from `clf`.', hint: 'clf.predict_proba(x)[:, 1]', solution: 'prob_pos = clf.predict_proba(x)[:, 1]' },
      { id: 'ex4', prompt: 'Why is MSE sensitive to large outliers in regression?', hint: 'Errors are squared.', solution: 'Squaring a 10x larger error produces a 100x larger penalty.' },
      { id: 'ex5', prompt: 'Threshold `prob >= 0.7` instead of 0.5 for high-precision spam filtering.', hint: '(probs >= 0.7).astype(int)', solution: 'preds = (clf.predict_proba(X_test)[:, 1] >= 0.7).astype(int)' },
    ],
    challenge: {
      id: 'ch-p2-logreg',
      title: 'Sigmoid & Linear Forward Step',
      difficulty: 'Intermediate',
      prompt: 'Implement `sigmoid_predict(x: float, weight: float, bias: float) -> float` computing `1 / (1 + math.exp(-(weight * x + bias)))`.',
      starterCode: `import math

def sigmoid_predict(x: float, weight: float, bias: float) -> float:
    # Compute z = weight * x + bias and return sigmoid(z)
    pass
`,
      expectedBehavior: 'Returns probability strictly in (0, 1).',
      testCases: [{ input: 'x=2, weight=0, bias=0', expected: '0.5' }],
      hints: ['z = weight * x + bias', 'return 1.0 / (1.0 + math.exp(-z))'],
      lessonId: 'p2-regression-classification',
      phaseId: 'phase-2',
    },
    quiz: [
      {
        id: 'q2-rc-1',
        lessonId: 'p2-regression-classification',
        phaseId: 'phase-2',
        topic: 'Logistic Regression',
        type: 'mcq',
        question: 'What task is Logistic Regression used for?',
        options: ['Predicting house prices', 'Classification (predicting discrete classes)', 'Image generation', 'Clustering unlabeled data'],
        correctIndex: 1,
        explanation: 'Logistic Regression predicts probabilities for categorical classification problems.',
        wrongOptionExplanations: ['Use Linear Regression for prices.', 'Correct.', 'Not generative.', 'Requires labels.'],
        difficulty: 1,
      },
      {
        id: 'q2-rc-2',
        lessonId: 'p2-regression-classification',
        phaseId: 'phase-2',
        topic: 'Sigmoid',
        type: 'mcq',
        question: 'What is the output range of the Sigmoid function?',
        options: ['(-1, 1)', '(0, 1)', '[0, infinity)', '(-infinity, +infinity)'],
        correctIndex: 1,
        explanation: 'Sigmoid squashes all real numbers smoothly between 0 and 1, representing valid probabilities.',
        wrongOptionExplanations: ['tanh outputs (-1, 1).', 'Correct.', 'ReLU outputs [0, inf).', 'Linear output is unbounded.'],
        difficulty: 1,
      },
      {
        id: 'q2-rc-3',
        lessonId: 'p2-regression-classification',
        phaseId: 'phase-2',
        topic: 'Scikit-learn API',
        type: 'code_completion',
        question: 'Which method returns class probabilities instead of hard 0/1 labels?',
        options: ['model.predict()', 'model.predict_proba()', 'model.score()', 'model.transform()'],
        correctIndex: 1,
        explanation: 'predict_proba(X) returns probability estimates for every class.',
        wrongOptionExplanations: ['Returns hard labels.', 'Correct.', 'Returns accuracy/R2.', 'For preprocessors.'],
        difficulty: 1,
      },
      {
        id: 'q2-rc-4',
        lessonId: 'p2-regression-classification',
        phaseId: 'phase-2',
        topic: 'Loss',
        type: 'true_false',
        question: 'True or False: Linear Regression typically minimizes Mean Squared Error (MSE).',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Ordinary Least Squares finds weights minimizing the sum of squared residuals.',
        wrongOptionExplanations: ['Correct.', 'Linear regression minimizes squared errors.'],
        difficulty: 1,
      },
      {
        id: 'q2-rc-5',
        lessonId: 'p2-regression-classification',
        phaseId: 'phase-2',
        topic: 'Thresholds',
        type: 'scenario',
        question: 'In medical screening, you want fewer missed positive cases. Should you lower or raise the classification probability threshold from 0.50?',
        options: ['Lower it (e.g., 0.30)', 'Raise it (e.g., 0.90)', 'Keep 0.50 always', 'Remove Sigmoid'],
        correctIndex: 0,
        explanation: 'Lowering the threshold flags more uncertain cases as positive, increasing recall (fewer false negatives).',
        wrongOptionExplanations: ['Correct.', 'Raising increases missed positives.', 'Threshold tuning is standard ML.', 'Sigmoid gives the probabilities needed.'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Forms the baseline models in House Price Prediction and Student Performance Predictor.',
    youtubeResources: [
      ytSearch('yt-p2-rc', 'Linear and Logistic Regression Clearly Explained', 'StatQuest', 'StatQuest linear regression logistic regression', 'Intuitive visual breakdown of regression and sigmoid.', 'Beginner', '27m', 'Linear & Logistic Regression'),
    ],
    documentationResources: [
      docLink('doc-p2-rc', 'Linear Models — Scikit-learn', 'Scikit-learn', 'https://scikit-learn.org/stable/modules/linear_model.html', 'documentation', 'Official guide to LinearRegression and LogisticRegression.'),
    ],
    relatedLessonIds: ['p2-data-splits', 'p2-trees-knn-kmeans'],
    skillTags: ['machine_learning', 'mathematics'],
  },
  {
    id: 'p2-trees-knn-kmeans',
    phaseId: 'phase-2',
    moduleId: 'p2-m2',
    order: 4,
    title: 'Decision Trees, Random Forests, KNN & K-Means Clustering',
    description: 'Master non-linear ML algorithms: Decision Trees, Random Forest ensembles, K-Nearest Neighbors, and unsupervised K-Means.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: ['Decision trees', 'Random forests', 'K-nearest neighbors', 'Clustering', 'K-means'],
    objectives: [
      'Understand how Decision Trees split features using Gini impurity or information gain',
      'Explain why Random Forests reduce overfitting via bagging across many trees',
      'Contrast distance-based KNN (supervised) with K-Means clustering (unsupervised)',
    ],
    prerequisites: ['Linear Regression & Logistic Regression'],
    simpleExplanation:
      'A Decision Tree asks a series of yes/no questions like "Is income > $50k?" until it reaches a decision. A single deep tree memorizes noise easily, so a Random Forest trains hundreds of diverse trees and averages their votes. KNN classifies a new point by checking its K closest neighbors, while K-Means groups unlabeled points into K clusters.',
    realLifeAnalogy:
      'Decision Tree = playing 20 Questions. Random Forest = asking 100 independent doctors and taking the majority diagnosis. KNN = guessing someone’s music taste from their 5 closest friends. K-Means = placing 3 food trucks at the centers of the 3 busiest neighborhoods.',
    technicalExplanation:
      'Trees split nodes to maximize purity (minimizing Gini impurity or MSE) and handle non-linear interactions without feature scaling. Random Forests train each tree on a bootstrap sample with random feature subsets (`max_features`), drastically reducing variance. Both KNN and K-Means rely on Euclidean distance, so feature scaling (`StandardScaler`) is mandatory before running them.',
    vocabulary: [
      { term: 'Random Forest', definition: 'Ensemble of many decorrelated Decision Trees combined by voting or averaging.' },
      { term: 'K-Nearest Neighbors (KNN)', definition: 'Lazy supervised algorithm predicting based on the K closest training points.' },
      { term: 'K-Means', definition: 'Unsupervised algorithm iteratively assigning points to K nearest centroids and updating centroids.' },
    ],
    examples: [
      {
        title: 'Random Forest & K-Means in Scikit-learn',
        explanation: 'Compare supervised RandomForestClassifier with unsupervised KMeans.',
        code: `from sklearn.ensemble import RandomForestClassifier\nfrom sklearn.cluster import KMeans\n\nrf = RandomForestClassifier(n_estimators=100, random_state=42)\nkm = KMeans(n_clusters=3, n_init="auto", random_state=42)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(n_samples=300, n_features=6, random_state=42)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

rf = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
rf.fit(X_tr, y_tr)
print("Test Accuracy:", round(rf.score(X_te, y_te), 3))`,
      lineByLine: [
        { lines: 'Line 5', explanation: 'Generates synthetic 6-feature classification dataset.' },
        { lines: 'Line 6', explanation: 'Splits 80/20 train/test.' },
        { lines: 'Lines 8-9', explanation: 'Builds 100 trees capped at depth 6 to avoid overfitting, then fits.' },
        { lines: 'Line 10', explanation: 'Evaluates accuracy on holdout test set.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Running KNN or K-Means on unscaled features (e.g., age 20-60 vs salary 30,000-200,000)',
        why: 'Salary dominates Euclidean distance completely, making age irrelevant.',
        fix: 'Always wrap KNN and K-Means in a `StandardScaler` Pipeline.',
      },
    ],
    whyItMattersInAI:
      'Tree ensembles remain the #1 tabular ML family in industry, and K-Means clustering is widely used for embedding topic discovery and vector quantization in RAG.',
    summary:
      'Random Forests combine many trees for robust non-linear predictions; KNN and K-Means use scaled distances for neighborhood lookup and unlabeled clustering.',
    importantPoints: [
      'Trees do not require feature scaling; KNN and K-Means DO.',
      'Limiting max_depth prevents single trees from overfitting.',
      'Choose K in K-Means using the elbow method or silhouette score.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Explain why a Random Forest generalizes better than a single unconstrained Decision Tree.', hint: 'Variance reduction via averaging.', solution: 'Averaging many decorrelated trees cancels out individual overfitting noise.' },
      { id: 'ex2', prompt: 'Why must features be scaled before running KNN?', hint: 'Euclidean distance.', solution: 'Large-scale features dominate distance calculations unless all features are standardized.' },
      { id: 'ex3', prompt: 'Write a Scikit-learn KMeans model with 4 clusters.', hint: 'KMeans(n_clusters=4)', solution: 'from sklearn.cluster import KMeans\nkm = KMeans(n_clusters=4, random_state=42).fit(X_scaled)' },
      { id: 'ex4', prompt: 'What happens to a Decision Tree if `max_depth=None` on noisy data?', hint: 'Memorization.', solution: 'It grows pure leaves for every noisy point and severely overfits.' },
      { id: 'ex5', prompt: 'Inspect top feature importances from a fitted RandomForest `rf`.', hint: 'rf.feature_importances_', solution: 'print(rf.feature_importances_)' },
    ],
    challenge: {
      id: 'ch-p2-knn',
      title: 'Euclidean Nearest Neighbor',
      difficulty: 'Intermediate',
      prompt: 'Write `nearest_index(query: list[float], points: list[list[float]]) -> int` returning the 0-based index of the closest point by squared Euclidean distance.',
      starterCode: `def nearest_index(query: list[float], points: list[list[float]]) -> int:
    # Return index of closest point using sum((a - b) ** 2 for a, b in zip(query, p))
    pass
`,
      expectedBehavior: 'Finds exact closest vector index.',
      testCases: [{ input: 'query=[0,0], points=[[5,5],[1,1],[3,0]]', expected: '1' }],
      hints: ['Compute squared distance for each point and track min index'],
      lessonId: 'p2-trees-knn-kmeans',
      phaseId: 'phase-2',
    },
    quiz: [
      {
        id: 'q2-tk-1',
        lessonId: 'p2-trees-knn-kmeans',
        phaseId: 'phase-2',
        topic: 'Feature Scaling',
        type: 'mcq',
        question: 'Which pair of algorithms REQUIRES feature scaling for good performance?',
        options: ['Decision Tree & Random Forest', 'KNN & K-Means', 'Random Forest & XGBoost', 'None'],
        correctIndex: 1,
        explanation: 'KNN and K-Means compute distances between points, so unscaled large-magnitude features distort distances.',
        wrongOptionExplanations: ['Trees split threshold-by-threshold and are scale-invariant.', 'Correct.', 'Tree ensembles are scale-invariant.', 'Distance models need scaling.'],
        difficulty: 2,
      },
      {
        id: 'q2-tk-2',
        lessonId: 'p2-trees-knn-kmeans',
        phaseId: 'phase-2',
        topic: 'K-Means',
        type: 'true_false',
        question: 'True or False: K-Means is a supervised learning algorithm requiring ground-truth labels.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. K-Means is unsupervised and clusters points solely from feature similarity.',
        wrongOptionExplanations: ['K-Means takes only X, no labels y.', 'Correct.'],
        difficulty: 1,
      },
      {
        id: 'q2-tk-3',
        lessonId: 'p2-trees-knn-kmeans',
        phaseId: 'phase-2',
        topic: 'Random Forest',
        type: 'mcq',
        question: 'How does a Random Forest reduce overfitting compared to a single Decision Tree?',
        options: ['By training on a single feature', 'By averaging predictions across many trees built on random samples & features', 'By deleting 90% of training rows', 'By using K-Means'],
        correctIndex: 1,
        explanation: 'Bagging + random feature subsampling decorrelates trees so averaging cancels out noise.',
        wrongOptionExplanations: ['Uses subsets, not a single fixed feature.', 'Correct.', 'Uses bootstrap samples of full size.', 'Unrelated.'],
        difficulty: 2,
      },
      {
        id: 'q2-tk-4',
        lessonId: 'p2-trees-knn-kmeans',
        phaseId: 'phase-2',
        topic: 'KNN',
        type: 'scenario',
        question: 'In KNN, what typically happens if you set K = 1 on noisy training data?',
        options: ['Severe underfitting', 'Overfitting (decision boundary chases every noisy outlier)', 'Faster prediction than Linear Regression', 'Zero training error and highest test accuracy'],
        correctIndex: 1,
        explanation: 'K=1 memorizes every single noisy training point, creating jagged overfitting.',
        wrongOptionExplanations: ['Large K underfits; K=1 overfits.', 'Correct.', 'KNN scans training data at inference.', 'Test accuracy suffers on noise.'],
        difficulty: 2,
      },
      {
        id: 'q2-tk-5',
        lessonId: 'p2-trees-knn-kmeans',
        phaseId: 'phase-2',
        topic: 'Attributes',
        type: 'code_completion',
        question: 'Which attribute on a trained Scikit-learn RandomForest shows which input columns mattered most?',
        options: ['rf.coef_', 'rf.feature_importances_', 'rf.weights_', 'rf.centroids_'],
        correctIndex: 1,
        explanation: 'RandomForest exposes .feature_importances_ summing to 1.0.',
        wrongOptionExplanations: ['Linear models use coef_.', 'Correct.', 'Not standard.', 'KMeans uses cluster_centers_.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Powers non-linear House Price predictions and customer/topic grouping.',
    youtubeResources: [
      ytSearch('yt-p2-tk', 'Random Forests, KNN & K-Means Explained', 'StatQuest', 'StatQuest Random Forests K-means KNN', 'Crystal-clear visual animations of trees, KNN, and K-Means.', 'Intermediate', '35m', 'Trees, KNN, K-Means'),
    ],
    documentationResources: [
      docLink('doc-p2-tk', 'Ensemble Methods — Scikit-learn', 'Scikit-learn', 'https://scikit-learn.org/stable/modules/ensemble.html', 'documentation', 'Official guide to Random Forests and ensembles.'),
    ],
    relatedLessonIds: ['p2-regression-classification', 'p2-features-eval'],
    skillTags: ['machine_learning', 'data_analysis'],
  },
  {
    id: 'p2-features-eval',
    phaseId: 'phase-2',
    moduleId: 'p2-m3',
    order: 5,
    title: 'Feature Engineering, Evaluation Metrics, Overfitting & CV',
    description: 'Engineer predictive features, evaluate classifiers with Precision/Recall/F1/Confusion Matrix, diagnose overfitting vs underfitting, and run Cross-Validation.',
    difficulty: 'Intermediate',
    durationMinutes: 45,
    contentStatus: 'complete',
    subtopics: [
      'Feature engineering', 'Scikit-learn', 'Model evaluation', 'Accuracy', 'Precision',
      'Recall', 'F1 score', 'Confusion matrix', 'Overfitting', 'Underfitting', 'Cross-validation',
    ],
    objectives: [
      'Interpret Confusion Matrix, Accuracy, Precision, Recall, and F1 score accurately',
      'Diagnose Overfitting (high variance) vs Underfitting (high bias) from train vs validation scores',
      'Run K-Fold Cross-Validation and Scikit-learn Pipelines cleanly',
    ],
    prerequisites: ['Decision Trees, Random Forests, KNN & K-Means Clustering'],
    simpleExplanation:
      'Accuracy alone can fool you! If 99% of emails are safe, a dumb model that always predicts "safe" gets 99% accuracy while catching 0% of spam. Precision asks "of the spam I flagged, how many were truly spam?" Recall asks "of all real spam, how many did I catch?" F1 balances both. Meanwhile, Cross-Validation tests your model on multiple folds so you spot Overfitting (memorizing training data) vs Underfitting (too simple to learn).',
    realLifeAnalogy:
      'Imagine a metal detector at an airport. High Recall means catching almost every real knife (few missed threats), even if keys trigger some false alarms. High Precision means whenever it beeps, it is truly a threat. Memorizing last year’s exact traveler faces is Overfitting; never turning on the scanner is Underfitting.',
    technicalExplanation:
      'Precision = $TP / (TP + FP)$, Recall = $TP / (TP + FN)$, $F_1 = 2 \\cdot \\frac{\\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}$. A Confusion Matrix tabulates $[TN, FP; FN, TP]$. K-Fold Cross-Validation (`cross_val_score`) splits training data into $K$ folds, training on $K-1$ and validating on the remaining fold $K$ times—reporting mean and std without touching the final test set.',
    vocabulary: [
      { term: 'Precision', definition: 'TP / (TP + FP) — trustworthiness of positive predictions.' },
      { term: 'Recall', definition: 'TP / (TP + FN) — fraction of actual positives successfully caught.' },
      { term: 'F1 Score', definition: 'Harmonic mean of Precision and Recall; great for imbalanced classes.' },
      { term: 'Overfitting', definition: 'Model fits training noise closely (99% train, 62% val) and fails to generalize.' },
      { term: 'Underfitting', definition: 'Model is too simple to capture signal (60% train, 58% val).' },
    ],
    examples: [
      {
        title: '5-Fold Cross-Validation inside a leak-free Pipeline',
        explanation: 'Chain StandardScaler + LogisticRegression inside make_pipeline.',
        code: `from sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import cross_val_score\n\npipe = make_pipeline(StandardScaler(), LogisticRegression())\nscores = cross_val_score(pipe, X_train, y_train, cv=5, scoring="f1")\nprint("Mean F1:", scores.mean())`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score

y_true = [1, 0, 1, 1, 0, 0, 1, 0]
y_pred = [1, 0, 1, 0, 1, 0, 1, 0]

print("Confusion Matrix:\n", confusion_matrix(y_true, y_pred))
print("Precision:", round(precision_score(y_true, y_pred), 2))
print("Recall:", round(recall_score(y_true, y_pred), 2))
print("F1:", round(f1_score(y_true, y_pred), 2))`,
      lineByLine: [
        { lines: 'Lines 3-4', explanation: 'Ground-truth labels vs model predictions (1=Positive, 0=Negative).' },
        { lines: 'Line 6', explanation: 'Prints [[TN, FP], [FN, TP]] = [[3, 1], [1, 3]].' },
        { lines: 'Lines 7-9', explanation: 'Computes Precision (3/4=0.75), Recall (3/4=0.75), and F1 (0.75).' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Reporting accuracy on an imbalanced 99:1 fraud or medical dataset',
        why: 'Predicting the majority class blindly scores 99% accuracy while being completely useless.',
        fix: 'Use Precision, Recall, F1, PR-AUC, and Confusion Matrix.',
      },
    ],
    whyItMattersInAI:
      'RAG retrieval evaluation uses Precision@k and Recall@k; LLM safety classifiers balance false positives vs missed risks; every fine-tuning run watches train vs validation loss for overfitting.',
    summary:
      'Evaluate beyond accuracy with Precision, Recall, F1, and Confusion Matrices; use Pipelines + K-Fold Cross-Validation to catch overfitting and leakage early.',
    importantPoints: [
      'High train + low validation = Overfitting (add data, regularize, simplify model).',
      'Low train + low validation = Underfitting (better features, richer model).',
      'Wrap preprocessors and models in sklearn Pipeline before cross_val_score.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Given TP=8, FP=2, FN=2, calculate Precision, Recall, and F1.', hint: 'P=8/10, R=8/10.', solution: 'Precision = 0.80, Recall = 0.80, F1 = 0.80.' },
      { id: 'ex2', prompt: 'Your model gets 99% train accuracy and 64% validation accuracy. Diagnose the problem and list 2 fixes.', hint: 'High variance.', solution: 'Overfitting. Fixes: collect more data, reduce model depth/complexity, add regularization.' },
      { id: 'ex3', prompt: 'Your model gets 55% train accuracy and 54% validation accuracy. Diagnose it.', hint: 'High bias.', solution: 'Underfitting. Engineer stronger features or use a more expressive model.' },
      { id: 'ex4', prompt: 'Why is `Pipeline` critical when running `cross_val_score`?', hint: 'Think about scaler fitting per fold.', solution: 'Pipeline refits the scaler independently inside each fold’s training subset, preventing leakage.' },
      { id: 'ex5', prompt: 'Engineer a useful ratio feature from `price` and `sqft` in Pandas.', hint: 'df["price_per_sqft"] = ...', solution: 'df["price_per_sqft"] = df["price"] / df["sqft"]' },
    ],
    challenge: {
      id: 'ch-p2-metrics',
      title: 'Classification Metrics From Scratch',
      difficulty: 'Intermediate',
      prompt: 'Write `f1_from_counts(tp: int, fp: int, fn: int) -> float` returning the F1 score rounded to 4 decimals (return `0.0` if `2 * tp + fp + fn == 0`).',
      starterCode: `def f1_from_counts(tp: int, fp: int, fn: int) -> float:
    # Return (2 * tp) / (2 * tp + fp + fn) safely
    pass
`,
      expectedBehavior: 'Computes exact F1 score without ZeroDivisionError.',
      testCases: [
        { input: 'tp=8, fp=2, fn=2', expected: '0.8' },
        { input: 'tp=0, fp=0, fn=0', expected: '0.0' },
      ],
      hints: ['denom = 2 * tp + fp + fn', 'return round((2 * tp) / denom, 4) if denom else 0.0'],
      lessonId: 'p2-features-eval',
      phaseId: 'phase-2',
    },
    quiz: [
      {
        id: 'q2-fe-1',
        lessonId: 'p2-features-eval',
        phaseId: 'phase-2',
        topic: 'Overfitting',
        type: 'mcq',
        question: 'A model achieves 99.4% training accuracy and 61.0% validation accuracy. This is a textbook case of:',
        options: ['Underfitting', 'Overfitting', 'Perfect generalization', 'Data cleaning'],
        correctIndex: 1,
        explanation: 'A massive gap between training and validation performance indicates overfitting to training noise.',
        wrongOptionExplanations: ['Underfitting has poor training accuracy too.', 'Correct.', 'Validation score is poor.', 'Not a cleaning step.'],
        difficulty: 1,
      },
      {
        id: 'q2-fe-2',
        lessonId: 'p2-features-eval',
        phaseId: 'phase-2',
        topic: 'Precision vs Recall',
        type: 'mcq',
        question: 'Which metric measures: "Out of all actual positive cases, how many did the model correctly detect?"',
        options: ['Precision', 'Recall', 'Specificity', 'MSE'],
        correctIndex: 1,
        explanation: 'Recall = TP / (TP + FN) measures coverage of actual positives.',
        wrongOptionExplanations: ['Precision is TP / (TP + FP).', 'Correct.', 'Specificity is TN / (TN + FP).', 'MSE is for regression.'],
        difficulty: 2,
      },
      {
        id: 'q2-fe-3',
        lessonId: 'p2-features-eval',
        phaseId: 'phase-2',
        topic: 'Accuracy Trap',
        type: 'true_false',
        question: 'True or False: 99% accuracy always proves a classifier is performing well.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. On datasets with 99% negative samples, predicting 0 for everything achieves 99% accuracy with 0% recall.',
        wrongOptionExplanations: ['Class imbalance breaks raw accuracy.', 'Correct.'],
        difficulty: 1,
      },
      {
        id: 'q2-fe-4',
        lessonId: 'p2-features-eval',
        phaseId: 'phase-2',
        topic: 'Cross-Validation',
        type: 'mcq',
        question: 'In 5-fold cross-validation, how many times is the model trained and evaluated?',
        options: ['1 time', '5 times', '10 times', '25 times'],
        correctIndex: 1,
        explanation: 'Each of the 5 folds serves as the validation set once while the other 4 folds train.',
        wrongOptionExplanations: ['Single holdout split.', 'Correct.', 'That would be 10-fold.', 'Not 25.'],
        difficulty: 1,
      },
      {
        id: 'q2-fe-5',
        lessonId: 'p2-features-eval',
        phaseId: 'phase-2',
        topic: 'F1 Score',
        type: 'code_completion',
        question: 'Why does F1 use the harmonic mean instead of the arithmetic average of Precision and Recall?',
        options: ['It is easier to type', 'It heavily penalizes extreme imbalance (e.g., P=1.0 and R=0.01 gives F1~0.02)', 'It ignores false positives', 'It only works on regression'],
        correctIndex: 1,
        explanation: 'Harmonic mean stays low unless BOTH Precision and Recall are high.',
        wrongOptionExplanations: ['Arithmetic average is simpler.', 'Correct.', 'Precision captures FP.', 'Classification metric.'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Used in Spam Classifier and Student Performance Predictor to evaluate precision, recall, and cross-validation.',
    youtubeResources: [
      ytSearch('yt-p2-fe', 'Confusion Matrix, Precision, Recall & Cross Validation', 'StatQuest', 'StatQuest confusion matrix precision recall F1 cross validation', 'Essential StatQuest visual guides on evaluation metrics.', 'Intermediate', '25m', 'Model evaluation & CV'),
    ],
    documentationResources: [
      docLink('doc-p2-fe', 'Model Evaluation — Scikit-learn', 'Scikit-learn', 'https://scikit-learn.org/stable/modules/model_evaluation.html', 'documentation', 'Official metrics, confusion matrix, and scoring reference.'),
    ],
    relatedLessonIds: ['p2-trees-knn-kmeans', 'p3-neurons-architecture'],
    skillTags: ['machine_learning', 'mathematics'],
  },
];
