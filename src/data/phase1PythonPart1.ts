import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE1_PART1_LESSONS: Lesson[] = [
  {
    id: 'p1-intro-programming',
    phaseId: 'phase-1',
    moduleId: 'p1-m1',
    order: 1,
    title: 'Introduction to Programming & Python Setup',
    description: 'Understand what programming is, how computers execute instructions, and how to install Python and run your first script.',
    difficulty: 'Beginner',
    durationMinutes: 25,
    contentStatus: 'complete',
    subtopics: ['Introduction to programming', 'Python installation', 'Interpreter & REPL'],
    objectives: [
      'Explain how source code turns into computer actions',
      'Install Python 3.11+ and verify it in your terminal',
      'Run Python interactively in the REPL and from a .py file',
    ],
    prerequisites: ['None — designed for absolute beginners'],
    simpleExplanation:
      'Programming is simply writing a clear, step-by-step recipe for a computer. Computers are fast at math and repetition, but they cannot guess what you mean. Python is a programming language designed to read almost like plain English, making it the #1 language used by AI engineers worldwide.',
    realLifeAnalogy:
      'Think of a master chef who moves at lightning speed but follows instructions literally. If a recipe says "bake until golden," the chef gets confused. Python lets you write exact instructions like "set oven to 180 degrees for 12 minutes" in a clean, readable format.',
    technicalExplanation:
      'Python is a high-level, interpreted, dynamically typed language. When you run a `.py` file, the CPython interpreter parses your text into an Abstract Syntax Tree (AST), compiles it into bytecode (`.pyc`), and executes that bytecode on the Python Virtual Machine (PVM). Installing Python gives you both the `python3` executable and `pip` package manager.',
    vocabulary: [
      { term: 'Source Code', definition: 'Human-readable instructions written in a programming language like Python.' },
      { term: 'Interpreter', definition: 'A program that reads and executes Python code line by line without needing a separate manual compile step.' },
      { term: 'REPL', definition: 'Read-Eval-Print Loop — an interactive terminal prompt where you type one Python line and see the result immediately.' },
      { term: 'Script (.py)', definition: 'A saved text file containing Python code that can be executed repeatedly.' },
    ],
    examples: [
      {
        title: 'Checking your Python version in terminal',
        explanation: 'After installing Python from python.org, verify it responds in your command line.',
        code: 'python3 --version\n# Output: Python 3.12.2',
      },
      {
        title: 'Your first AI Engineer greeting',
        explanation: 'The print() function sends text to the screen.',
        code: 'print("Hello, AI Engineer Academy!")',
      },
    ],
    codeExample: {
      language: 'python',
      code: `# first_script.py
name = "Aarav"
goal = "AI Engineer"
print("Welcome,", name)
print("Target role:", goal)`,
      lineByLine: [
        { lines: 'Line 1', explanation: 'A comment starting with #. Python ignores it—it is strictly for human notes.' },
        { lines: 'Line 2', explanation: 'Stores the text "Aarav" in a labeled container named name.' },
        { lines: 'Line 3', explanation: 'Stores the text "AI Engineer" in goal.' },
        { lines: 'Lines 4-5', explanation: 'Calls print() to display both messages on the terminal.' },
      ],
    },
    diagram: {
      type: 'flow',
      caption: 'How Python executes your code',
      steps: [
        { label: '1. Write .py File', detail: 'Human-readable Python text' },
        { label: '2. Bytecode Compiler', detail: 'Translates syntax into compact instructions' },
        { label: '3. Python VM', detail: 'Executes instructions on CPU & memory' },
        { label: '4. Output', detail: 'Displays text, saves files, or runs AI models' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Typing "python3" inside an already open Python >>> prompt',
        why: 'Once you see >>>, you are already inside Python, not the OS terminal.',
        fix: 'Type exit() to return to the terminal shell before running shell commands.',
      },
      {
        mistake: 'Forgetting to check "Add Python to PATH" on Windows',
        why: 'The terminal will report "python is not recognized".',
        fix: 'Re-run the official installer and check "Add python.exe to PATH".',
      },
    ],
    whyItMattersInAI:
      'Every major AI framework—PyTorch, Hugging Face, LangChain, FastAPI, and Scikit-learn—is built around Python. Mastering Python fundamentals is the launchpad for every AI system you will ever engineer.',
    summary:
      'Programming gives computers unambiguous step-by-step instructions. Python pairs readable syntax with an interpreter (`python3`) so you can test ideas in seconds and scale them into full AI pipelines.',
    importantPoints: [
      'Python files always use the .py extension.',
      'Lines starting with # are comments ignored by Python.',
      'Use python3 --version to verify installation.',
      'Exit the interactive >>> prompt with exit().',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Write a single print statement that displays your name and today’s study goal.', hint: 'Use print("Name - Goal") with quotes around the text.', solution: 'print("Maya - Complete Phase 1 Python")' },
      { id: 'ex2', prompt: 'Write two comments explaining what your script does above a print("Ready!") line.', hint: 'Start each comment line with #.', solution: '# Greeting script\n# Author: Student\nprint("Ready!")' },
      { id: 'ex3', prompt: 'Predict what happens if you forget the closing quote in print("Hello).', hint: 'Think about syntax rules.', solution: 'Python raises a SyntaxError (unterminated string literal) before running.' },
      { id: 'ex4', prompt: 'Print a 3-line ASCII banner using three separate print() calls.', hint: 'Call print() three times in order.', solution: 'print("====")\nprint("AI LAB")\nprint("====")' },
      { id: 'ex5', prompt: 'What command runs a file named train.py from your terminal?', hint: 'Pass the filename to python3.', solution: 'python3 train.py' },
    ],
    challenge: {
      id: 'ch-p1-intro',
      title: 'Academy Startup Banner',
      difficulty: 'Beginner',
      prompt: 'Write a Python script that stores your preferred name in `student_name` and prints exactly two lines: "Initializing AI Lab for <student_name>" and "Status: Ready".',
      starterCode: `student_name = "Alex"
# Print the two required startup lines below
`,
      expectedBehavior: 'Outputs two cleanly formatted lines using the student_name variable.',
      testCases: [
        { input: 'student_name = "Alex"', expected: 'Initializing AI Lab for Alex\nStatus: Ready' },
        { input: 'student_name = "Priya"', expected: 'Initializing AI Lab for Priya\nStatus: Ready' },
      ],
      hints: ['Use print("Initializing AI Lab for", student_name)', 'Add a second print("Status: Ready")'],
      lessonId: 'p1-intro-programming',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-intro-1',
        lessonId: 'p1-intro-programming',
        phaseId: 'phase-1',
        topic: 'Python Setup',
        type: 'mcq',
        question: 'What does the # symbol do at the start of a Python line?',
        options: ['Deletes the line', 'Marks a comment ignored by Python', 'Imports a library', 'Prints bold text'],
        correctIndex: 1,
        explanation: '# starts a single-line comment so developers can leave notes without affecting execution.',
        wrongOptionExplanations: ['Comments are skipped, not deleted from disk.', 'Correct.', 'Imports use the import keyword.', 'Python comments do not format output.'],
        difficulty: 1,
      },
      {
        id: 'q1-intro-2',
        lessonId: 'p1-intro-programming',
        phaseId: 'phase-1',
        topic: 'Python Execution',
        type: 'true_false',
        question: 'True or False: Python requires you to manually run a C compiler before executing a .py script.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. The Python interpreter automatically handles bytecode compilation and execution when you run python3 script.py.',
        wrongOptionExplanations: ['Unlike C/C++, Python does not require a manual compile step.', 'Correct.'],
        difficulty: 1,
      },
      {
        id: 'q1-intro-3',
        lessonId: 'p1-intro-programming',
        phaseId: 'phase-1',
        topic: 'REPL',
        type: 'mcq',
        question: 'What does the >>> symbol indicate in your terminal?',
        options: ['A file download is running', 'You are inside the interactive Python REPL', 'An error occurred', 'Git branch status'],
        correctIndex: 1,
        explanation: '>>> is the standard Python interactive REPL prompt waiting for Python statements.',
        wrongOptionExplanations: ['It is not a download indicator.', 'Correct.', 'Errors print Tracebacks.', 'Git does not use >>> as a prompt.'],
        difficulty: 1,
      },
      {
        id: 'q1-intro-4',
        lessonId: 'p1-intro-programming',
        phaseId: 'phase-1',
        topic: 'Syntax Errors',
        type: 'debugging',
        question: 'Why does print(Hello World) fail with an error?',
        options: ['print must be uppercase', 'Text strings must be wrapped in quotes', 'World is a reserved keyword', 'Spaces are forbidden in Python'],
        correctIndex: 1,
        explanation: 'Text literals must be enclosed in matching single (\'...\') or double ("...") quotes.',
        wrongOptionExplanations: ['Python is case-sensitive and uses lowercase print().', 'Correct.', 'World is not a keyword.', 'Spaces inside strings are fine.'],
        difficulty: 1,
      },
      {
        id: 'q1-intro-5',
        lessonId: 'p1-intro-programming',
        phaseId: 'phase-1',
        topic: 'File Extensions',
        type: 'code_completion',
        question: 'Which command executes a file named model.py from the terminal?',
        options: ['run model.py', 'python3 model.py', 'execute model', 'pip model.py'],
        correctIndex: 1,
        explanation: 'Invoking python3 followed by the filename runs the script.',
        wrongOptionExplanations: ['run is not a Python CLI command.', 'Correct.', 'execute is invalid.', 'pip installs packages rather than running scripts.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'You will use your local Python setup to run the CLI Smart Calculator and every subsequent AI project.',
    youtubeResources: [
      ytSearch('yt-p1-1', 'Python Tutorial for Beginners - Full Course', 'freeCodeCamp', 'freeCodeCamp Python for Everybody full course', 'Comprehensive beginner-friendly Python walkthrough from installation onward.', 'Beginner', '4h 26m', 'Python fundamentals and setup'),
      ytSearch('yt-p1-2', 'Install and Setup Python for Beginners', 'Corey Schafer', 'Corey Schafer Python install setup beginner', 'Clear step-by-step installation and terminal setup guide.', 'Beginner', '18m', 'Environment setup'),
    ],
    documentationResources: [
      docLink('doc-p1-1', 'The Python Tutorial — Official Docs', 'Python.org', 'https://docs.python.org/3/tutorial/index.html', 'documentation', 'Official Python 3 tutorial starting from using the interpreter.'),
      docLink('doc-p1-2', 'Python Beginner Guide', 'Python.org', 'https://wiki.python.org/moin/BeginnersGuide', 'course', 'Curated beginner setup and learning paths.'),
    ],
    relatedLessonIds: ['p1-variables-types', 'p1-io-operators'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-variables-types',
    phaseId: 'phase-1',
    moduleId: 'p1-m1',
    order: 2,
    title: 'Variables & Core Data Types',
    description: 'Store information in named variables and distinguish integers, floats, strings, booleans, and None.',
    difficulty: 'Beginner',
    durationMinutes: 30,
    contentStatus: 'complete',
    subtopics: ['Variables', 'Data types', 'int, float, str, bool, None', 'Type casting'],
    objectives: [
      'Create descriptive snake_case variable names following Python conventions',
      'Identify int, float, str, bool, and NoneType values with type()',
      'Convert values safely between strings and numbers',
    ],
    prerequisites: ['Introduction to Programming & Python Setup'],
    simpleExplanation:
      'A variable is a named label attached to a piece of data stored in memory. Different kinds of data behave differently: whole numbers (`int`), decimal numbers (`float`), text (`str`), true/false flags (`bool`), and empty/missing values (`None`).',
    realLifeAnalogy:
      'Imagine moving boxes in a warehouse. Each box has a sticky label on the outside (the variable name like `learning_rate`) and holds a specific item inside (like `0.001`). You can peel off the label and move it to a new box whenever you update the value.',
    technicalExplanation:
      'In Python, variables are references to objects in memory, not fixed-size boxes. Everything has a runtime type (`type(x)`), meaning Python is dynamically typed (you do not declare types upfront) yet strongly typed (you cannot add `"5" + 2` without explicit casting via `int("5")`).',
    vocabulary: [
      { term: 'int', definition: 'Whole numbers without decimals, e.g., -4, 0, 1024.' },
      { term: 'float', definition: 'Floating-point decimal numbers, e.g., 3.14, 0.001.' },
      { term: 'str', definition: 'Sequence of text characters wrapped in quotes.' },
      { term: 'bool', definition: 'Logical truth value: either True or False (capitalized).' },
      { term: 'None', definition: 'Special singleton representing the absence of a value.' },
    ],
    examples: [
      {
        title: 'AI Model Hyperparameters as Variables',
        explanation: 'Notice how every parameter maps naturally to a Python data type.',
        code: `model_name = "gemini-4-hydrogen"  # str\nepochs = 10                        # int\nlearning_rate = 0.001             # float\nis_trained = False                # bool`,
      },
      {
        title: 'Inspecting and converting types',
        explanation: 'Use type() to inspect and int()/float()/str() to convert.',
        code: `raw_age = "24"\nage = int(raw_age)\nprint(type(age), age + 1)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `batch_size = 32
accuracy = 0.945
model_tag = "baseline-v1"
passed = accuracy >= 0.90

print(type(batch_size))
print("Passed:", passed)
score_text = str(round(accuracy * 100, 1)) + "%"
print("Score:", score_text)`,
      lineByLine: [
        { lines: 'Lines 1-3', explanation: 'Bind an int (32), a float (0.945), and a str ("baseline-v1").' },
        { lines: 'Line 4', explanation: 'Evaluates comparison accuracy >= 0.90, producing True (bool).' },
        { lines: 'Line 6', explanation: 'Prints <class \'int\'>.' },
        { lines: 'Line 8', explanation: 'Multiplies accuracy by 100, rounds to 1 decimal, converts to str, and joins "%".' },
      ],
    },
    diagram: {
      type: 'flow',
      caption: 'Python Variable Reference Model',
      steps: [
        { label: 'Variable Name', detail: 'learning_rate' },
        { label: 'Object Reference', detail: 'Points to memory address' },
        { label: 'Typed Value', detail: 'float(0.001)' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using quotes around numbers when math is intended: x = "10"',
        why: '"10" + "5" gives "105" (text concatenation) instead of 15.',
        fix: 'Remove quotes for numbers or convert with int(x) / float(x).',
      },
      {
        mistake: 'Writing true instead of True',
        why: 'Python booleans are strictly capitalized: True and False.',
        fix: 'Always capitalize True and False.',
      },
    ],
    whyItMattersInAI:
      'In ML and LLM pipelines, mixing up string `"0.7"` from an environment variable with float `0.7` causes immediate crashes. Knowing exact data types prevents subtle tensor and API bugs.',
    summary:
      'Variables bind readable snake_case names to typed objects (`int`, `float`, `str`, `bool`, `None`). Explicit type conversion keeps calculations bug-free.',
    importantPoints: [
      'Use snake_case for variable names (e.g., max_tokens).',
      'Never start a variable name with a digit or use Python keywords like class or def.',
      'Check any value type anytime with type(value).',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Create variables for an AI dataset: num_rows (int), split_ratio (float), dataset_name (str), and is_cleaned (bool).', hint: 'Assign each with = using appropriate literals.', solution: 'num_rows = 5000\nsplit_ratio = 0.8\ndataset_name = "reviews"\nis_cleaned = True' },
      { id: 'ex2', prompt: 'Convert the string "0.005" into a float and multiply it by 2.', hint: 'Use float("0.005").', solution: 'lr = float("0.005") * 2\nprint(lr)' },
      { id: 'ex3', prompt: 'What is the type of x = 10 / 2 in Python 3?', hint: 'Regular division / always produces decimals.', solution: 'float (5.0)' },
      { id: 'ex4', prompt: 'Fix this invalid variable name: 2nd_score = 90', hint: 'Variable names cannot begin with numbers.', solution: 'second_score = 90' },
      { id: 'ex5', prompt: 'Assign a placeholder variable checkpoint_path with no value yet.', hint: 'Use Python’s empty value keyword.', solution: 'checkpoint_path = None' },
    ],
    challenge: {
      id: 'ch-p1-vars',
      title: 'Training Run Metadata Formatter',
      difficulty: 'Beginner',
      prompt: 'Given string inputs `epochs_str = "12"` and `loss_str = "0.245"`, convert them to int and float, compute `total_steps = epochs * 100`, and print `Steps: 1200 | Loss: 0.245`.',
      starterCode: `epochs_str = "12"
loss_str = "0.245"
# Convert types and print formatted summary
`,
      expectedBehavior: 'Converts both strings and prints exact summary string.',
      testCases: [{ input: 'epochs_str="12", loss_str="0.245"', expected: 'Steps: 1200 | Loss: 0.245' }],
      hints: ['epochs = int(epochs_str)', 'loss = float(loss_str)'],
      lessonId: 'p1-variables-types',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-vars-1',
        lessonId: 'p1-variables-types',
        phaseId: 'phase-1',
        topic: 'Data Types',
        type: 'mcq',
        question: 'What is the output of type(42.0)?',
        options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'bool'>"],
        correctIndex: 1,
        explanation: 'Any number written with a decimal point is a float, even if the decimal is .0.',
        wrongOptionExplanations: ['42 without .0 is int.', 'Correct.', 'Quotes create str.', 'Booleans are True/False.'],
        difficulty: 1,
      },
      {
        id: 'q1-vars-2',
        lessonId: 'p1-variables-types',
        phaseId: 'phase-1',
        topic: 'Type Conversion',
        type: 'debugging',
        question: 'What happens when Python runs: print("Epoch: " + 5)?',
        options: ['Prints Epoch: 5', 'Raises a TypeError', 'Prints 5', 'Converts 5 automatically'],
        correctIndex: 1,
        explanation: 'Python is strongly typed and refuses to concatenate str and int without str(5).',
        wrongOptionExplanations: ['Unlike JS, Python does not auto-coerce numbers to strings in +.', 'Correct.', 'It fails before printing.', 'Requires explicit str(5).'],
        difficulty: 2,
      },
      {
        id: 'q1-vars-3',
        lessonId: 'p1-variables-types',
        phaseId: 'phase-1',
        topic: 'Variable Naming',
        type: 'mcq',
        question: 'Which variable name is valid and follows Python snake_case convention?',
        options: ['1st_model', 'learning-rate', 'max_context_tokens', 'class'],
        correctIndex: 2,
        explanation: 'max_context_tokens uses lowercase words separated by underscores and avoids keywords or hyphens.',
        wrongOptionExplanations: ['Cannot start with a digit.', 'Hyphens are subtraction operators.', 'Correct.', 'class is a reserved keyword.'],
        difficulty: 1,
      },
      {
        id: 'q1-vars-4',
        lessonId: 'p1-variables-types',
        phaseId: 'phase-1',
        topic: 'NoneType',
        type: 'true_false',
        question: 'True or False: None is identical to the number 0.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. 0 is an int, whereas None represents the complete absence of a value (NoneType).',
        wrongOptionExplanations: ['0 is numeric; None means nothing/unset.', 'Correct.'],
        difficulty: 1,
      },
      {
        id: 'q1-vars-5',
        lessonId: 'p1-variables-types',
        phaseId: 'phase-1',
        topic: 'Casting',
        type: 'code_completion',
        question: 'Which expression evaluates to the integer 7?',
        options: ['int("7.5")', 'int(7.9)', 'float("7")', 'str(7)'],
        correctIndex: 1,
        explanation: 'int(7.9) truncates the decimal toward zero, yielding 7. Note that int("7.5") raises ValueError.',
        wrongOptionExplanations: ['int() cannot directly parse a decimal string.', 'Correct.', 'Returns 7.0 (float).', 'Returns "7" (str).'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Used in Expense Tracker and Calculator to validate numeric inputs cleanly.',
    youtubeResources: [
      ytSearch('yt-p1-vars', 'Python Variables and Data Types', 'Corey Schafer', 'Corey Schafer Python strings integers floats', 'Deep, crystal-clear coverage of Python primitive types.', 'Beginner', '22m', 'Variables and core types'),
    ],
    documentationResources: [
      docLink('doc-p1-vars', 'Built-in Types — Python Documentation', 'Python.org', 'https://docs.python.org/3/library/stdtypes.html', 'documentation', 'Authoritative reference on numeric, boolean, and text types.'),
    ],
    relatedLessonIds: ['p1-intro-programming', 'p1-io-operators'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-io-operators',
    phaseId: 'phase-1',
    moduleId: 'p1-m1',
    order: 3,
    title: 'Input, Output & Operators',
    description: 'Read user input, format clean outputs with f-strings, and master arithmetic, comparison, and logical operators.',
    difficulty: 'Beginner',
    durationMinutes: 30,
    contentStatus: 'complete',
    subtopics: ['Input and output', 'f-strings', 'Arithmetic operators', 'Comparison & logical operators'],
    objectives: [
      'Capture user input via input() and convert it from str to numbers',
      'Format rich dynamic messages using f-strings',
      'Combine arithmetic (+, -, *, /, //, %, **) with comparison and logical (and, or, not) operators',
    ],
    prerequisites: ['Variables & Core Data Types'],
    simpleExplanation:
      'Programs become interactive when they accept input, compute something with operators, and display formatted output. In Python, `input()` always reads text, `f"..."` strings make printing variables effortless, and operators handle math and yes/no logic.',
    realLifeAnalogy:
      'Think of an ATM: you type your withdrawal amount (`input`), the machine checks if your balance is enough AND your PIN is valid (`>=`, `and`), subtracts the cash (`-`), and prints a neat receipt (`f-string`).',
    technicalExplanation:
      'Python distinguishes true division `/` (returns float) from floor division `//` (returns floored quotient) and modulo `%` (returns remainder). Logical operators `and`, `or`, `not` use short-circuit evaluation—if the left side of `and` is False, Python skips evaluating the right side.',
    vocabulary: [
      { term: 'f-string', definition: 'Formatted string literal prefixed with f, e.g., f"Loss: {loss:.2f}".' },
      { term: 'Floor Division (//)', definition: 'Divides and rounds down to the nearest whole number.' },
      { term: 'Modulo (%)', definition: 'Returns the remainder after division—essential for even/odd checks and batch intervals.' },
      { term: 'Short-Circuiting', definition: 'Skipping evaluation of the second operand in `and`/`or` once the result is already known.' },
    ],
    examples: [
      {
        title: 'Clean precision formatting with f-strings',
        explanation: 'Format floats to 2 decimal places directly inside curly braces.',
        code: `accuracy = 0.91734\nprint(f"Validation Accuracy: {accuracy * 100:.2f}%")`,
      },
      {
        title: 'Checking batch progress with modulo',
        explanation: 'Log every 10th step cleanly.',
        code: `step = 30\nis_log_step = (step % 10 == 0)\nprint(is_log_step)  # True`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `price = float(input("GPU hourly rate ($): "))
hours = int(input("Training hours: "))
total_cost = price * hours
within_budget = total_cost <= 50.0 and hours > 0
print(f"Total: \${total_cost:.2f} | Approved: {within_budget}")`,
      lineByLine: [
        { lines: 'Lines 1-2', explanation: 'Read strings from user and immediately cast to float and int.' },
        { lines: 'Line 3', explanation: 'Multiply rate by hours.' },
        { lines: 'Line 4', explanation: 'Combine two comparisons with `and` into one boolean.' },
        { lines: 'Line 5', explanation: 'Print formatted cost to 2 decimals alongside approval status.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting that input() always returns a string',
        why: 'x = input("Age: ") followed by x + 1 crashes with TypeError.',
        fix: 'Wrap input() in int(...) or float(...) when expecting numbers.',
      },
      {
        mistake: 'Using = instead of == for comparison',
        why: '= assigns a value; == tests equality.',
        fix: 'Use == whenever comparing two values.',
      },
    ],
    whyItMattersInAI:
      'GPU cost estimators, prompt template builders (f-strings), and training step logging (`step % log_every == 0`) rely daily on operators and formatted strings.',
    summary:
      'Use `input()` with casting to gather values, operators for math and boolean logic, and `f-strings` for readable output.',
    importantPoints: [
      'input() ALWAYS returns a str.',
      'Use // for integer division, ** for exponents, and % for remainders.',
      'Use == for equality checks and = for assignment.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Calculate 2 to the power of 10 using a Python operator.', hint: 'Use **.', solution: 'print(2 ** 10)  # 1024' },
      { id: 'ex2', prompt: 'Check whether an integer n is even using modulo.', hint: 'Even numbers have remainder 0 when divided by 2.', solution: 'is_even = (n % 2 == 0)' },
      { id: 'ex3', prompt: 'Format token_cost = 0.004567 to 4 decimal places in an f-string.', hint: 'Use :.4f inside {}.', solution: 'print(f"Cost: ${token_cost:.4f}")' },
      { id: 'ex4', prompt: 'Write a boolean expression that is True only if score >= 80 and attendance >= 75.', hint: 'Combine with and.', solution: 'eligible = score >= 80 and attendance >= 75' },
      { id: 'ex5', prompt: 'Compute how many full batches of 32 fit into 100 samples, and how many samples remain.', hint: 'Use // and %.', solution: 'batches = 100 // 32\nremainder = 100 % 32' },
    ],
    challenge: {
      id: 'ch-p1-io',
      title: 'Token Budget Estimator',
      difficulty: 'Beginner',
      prompt: 'Write a function `estimate_cost(tokens: int, price_per_million: float) -> str` that computes total USD cost and returns `f"Cost: ${cost:.4f}"`.',
      starterCode: `def estimate_cost(tokens: int, price_per_million: float) -> str:
    # Compute cost and return formatted f-string
    pass
`,
      expectedBehavior: 'Returns formatted USD string with 4 decimal places.',
      testCases: [
        { input: 'tokens=50000, price_per_million=0.50', expected: 'Cost: $0.0250' },
        { input: 'tokens=1000000, price_per_million=1.25', expected: 'Cost: $1.2500' },
      ],
      hints: ['cost = (tokens / 1_000_000) * price_per_million', 'Return f"Cost: ${cost:.4f}"'],
      lessonId: 'p1-io-operators',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-io-1',
        lessonId: 'p1-io-operators',
        phaseId: 'phase-1',
        topic: 'Operators',
        type: 'mcq',
        question: 'What is the result of 17 // 5 in Python?',
        options: ['3.4', '3', '2', '4'],
        correctIndex: 1,
        explanation: '// performs floor division, returning the whole quotient 3.',
        wrongOptionExplanations: ['17 / 5 gives 3.4.', 'Correct.', '17 % 5 gives 2.', 'It floors down, not up.'],
        difficulty: 1,
      },
      {
        id: 'q1-io-2',
        lessonId: 'p1-io-operators',
        phaseId: 'phase-1',
        topic: 'Input',
        type: 'mcq',
        question: 'What data type does input("Enter age: ") return if the user types 21?',
        options: ['int', 'float', 'str', 'bool'],
        correctIndex: 2,
        explanation: 'input() always returns a string regardless of what characters the user typed.',
        wrongOptionExplanations: ['Requires int().', 'Requires float().', 'Correct.', 'Never returns bool directly.'],
        difficulty: 1,
      },
      {
        id: 'q1-io-3',
        lessonId: 'p1-io-operators',
        phaseId: 'phase-1',
        topic: 'Logical Operators',
        type: 'mcq',
        question: 'What does (True and False) or True evaluate to?',
        options: ['True', 'False', 'None', 'SyntaxError'],
        correctIndex: 0,
        explanation: '(True and False) is False, and False or True evaluates to True.',
        wrongOptionExplanations: ['Correct.', 'or only needs one side True.', 'Boolean expressions return bool.', 'Valid syntax.'],
        difficulty: 2,
      },
      {
        id: 'q1-io-4',
        lessonId: 'p1-io-operators',
        phaseId: 'phase-1',
        topic: 'f-strings',
        type: 'code_completion',
        question: 'Which f-string correctly formats pi = 3.14159 to two decimals ("3.14")?',
        options: ['f"{pi:.2f}"', 'f"{pi:2d}"', '"{pi:.2f}"', 'f"{pi.round(2)}"'],
        correctIndex: 0,
        explanation: ':.2f formats a float with 2 digits after the decimal point.',
        wrongOptionExplanations: ['Correct.', 'd is for integers.', 'Missing f prefix.', 'floats do not have a .round() method.'],
        difficulty: 2,
      },
      {
        id: 'q1-io-5',
        lessonId: 'p1-io-operators',
        phaseId: 'phase-1',
        topic: 'Modulo',
        type: 'scenario',
        question: 'You want to save a model checkpoint every 5 epochs. Which condition checks if `epoch` is a checkpoint epoch?',
        options: ['epoch / 5 == 0', 'epoch % 5 == 0', 'epoch // 5 == 0', 'epoch ** 5 == 0'],
        correctIndex: 1,
        explanation: 'epoch % 5 == 0 is True whenever epoch is evenly divisible by 5 (5, 10, 15...).',
        wrongOptionExplanations: ['Only true when epoch is 0.', 'Correct.', 'True for epochs 0..4.', 'Only true when epoch is 0.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Powers interactive user prompts and formatted results in the CLI Smart Calculator.',
    youtubeResources: [
      ytSearch('yt-p1-io', 'Python f-strings and Operators Tutorial', 'freeCodeCamp', 'Python f strings formatting operators tutorial', 'Learn formatted output and math operators cleanly.', 'Beginner', '15m', 'I/O and formatting'),
    ],
    documentationResources: [
      docLink('doc-p1-io', 'Formatted String Literals (f-strings)', 'Python.org', 'https://docs.python.org/3/tutorial/inputoutput.html', 'documentation', 'Official Python Input and Output formatting guide.'),
    ],
    relatedLessonIds: ['p1-variables-types', 'p1-conditionals'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-conditionals',
    phaseId: 'phase-1',
    moduleId: 'p1-m2',
    order: 4,
    title: 'Conditional Statements (if / elif / else)',
    description: 'Make intelligent branching decisions in code using if, elif, else, and clean indentation.',
    difficulty: 'Beginner',
    durationMinutes: 25,
    contentStatus: 'complete',
    subtopics: ['Conditional statements', 'Indentation', 'if / elif / else', 'Nested vs guard conditions'],
    objectives: [
      'Write multi-branch decision logic with if, elif, and else',
      'Understand why Python uses 4-space indentation to define blocks',
      'Order conditions from most specific to most general',
    ],
    prerequisites: ['Input, Output & Operators'],
    simpleExplanation:
      'Conditional statements let your program choose different paths depending on data. Python checks each condition from top to bottom and runs ONLY the first branch whose condition is True.',
    realLifeAnalogy:
      'Think of a hospital triage desk: IF temperature > 39°C, urgent care; ELIF mild fever, standard queue; ELSE routine checkup. You only take one path based on the first rule you match.',
    technicalExplanation:
      'Python relies on consistent indentation (PEP 8 standard: 4 spaces) instead of curly braces `{}` to group statements inside conditional blocks. Any object also has truthiness (`bool(x)`): empty strings `""`, empty lists `[]`, `0`, and `None` evaluate to `False`.',
    vocabulary: [
      { term: 'Branching', definition: 'Executing different blocks of code depending on boolean conditions.' },
      { term: 'elif', definition: 'Short for "else if"; checked only when all preceding conditions were False.' },
      { term: 'Truthy / Falsy', definition: 'Values that behave like True or False in an if-condition (e.g., empty list [] is Falsy).' },
    ],
    examples: [
      {
        title: 'AI Confidence Routing',
        explanation: 'Route high-confidence predictions automatically and flag uncertain ones for review.',
        code: `confidence = 0.68\nif confidence >= 0.90:\n    action = "auto_approve"\nelif confidence >= 0.60:\n    action = "human_review"\nelse:\n    action = "reject"`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `score = 84
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "Needs Practice"
print(f"Grade: {grade}")`,
      lineByLine: [
        { lines: 'Line 1', explanation: 'Sets score to 84.' },
        { lines: 'Lines 2-3', explanation: '84 >= 90 is False, so Python skips grade = "A".' },
        { lines: 'Lines 4-5', explanation: '84 >= 80 is True! Assigns grade = "B" and skips remaining elif/else blocks.' },
        { lines: 'Line 10', explanation: 'Runs after the if/elif/else block finishes, printing Grade: B.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Writing multiple independent `if` statements instead of `elif`',
        why: 'Multiple `if`s check every single condition even after one matched, potentially overwriting your result.',
        fix: 'Use `elif` when branches are mutually exclusive.',
      },
      {
        mistake: 'Forgetting the trailing colon : at the end of if/elif/else',
        why: 'Python requires : before an indented block.',
        fix: 'End every if, elif, and else line with a colon.',
      },
    ],
    whyItMattersInAI:
      'Every guardrail in an AI agent, confidence threshold in a classifier, and early-stopping check in a training loop is controlled by conditional logic.',
    summary:
      'Use `if`, `elif`, and `else` with 4-space indentation to route execution cleanly. Only the first matching branch runs.',
    importantPoints: [
      'Use 4 spaces per indentation level consistently.',
      'Put the strictest/highest threshold first when ordering numeric ranges.',
      'Empty containers ([], "", {}) evaluate to False in conditions.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Write an if/else that prints "Pass" if score >= 60 else "Retry".', hint: 'Check score >= 60.', solution: 'if score >= 60:\n    print("Pass")\nelse:\n    print("Retry")' },
      { id: 'ex2', prompt: 'Check if a user prompt string `prompt` is empty after stripping whitespace.', hint: 'Use if not prompt.strip():', solution: 'if not prompt.strip():\n    print("Empty prompt")' },
      { id: 'ex3', prompt: 'Classify temperature: < 0.3 "Deterministic", <= 0.8 "Balanced", > 0.8 "Creative".', hint: 'Chain if / elif / else.', solution: 'if t < 0.3:\n    mode = "Deterministic"\nelif t <= 0.8:\n    mode = "Balanced"\nelse:\n    mode = "Creative"' },
      { id: 'ex4', prompt: 'Spot the bug: if x = 5: print("five")', hint: 'Assignment vs comparison.', solution: 'Change = to ==: if x == 5:' },
      { id: 'ex5', prompt: 'Write a one-line ternary assignment setting status to "Active" if tokens > 0 else "Empty".', hint: 'a if cond else b', solution: 'status = "Active" if tokens > 0 else "Empty"' },
    ],
    challenge: {
      id: 'ch-p1-cond',
      title: 'Model Confidence Gatekeeper',
      difficulty: 'Beginner',
      prompt: 'Write `route_prediction(confidence: float, is_verified: bool) -> str`. Return `"auto"` if `confidence >= 0.85 and is_verified`, `"review"` if `confidence >= 0.5`, else `"fallback"`.',
      starterCode: `def route_prediction(confidence: float, is_verified: bool) -> str:
    # Implement routing rules
    pass
`,
      expectedBehavior: 'Correctly classifies all three confidence tiers.',
      testCases: [
        { input: '0.91, True', expected: 'auto' },
        { input: '0.91, False', expected: 'review' },
        { input: '0.42, True', expected: 'fallback' },
      ],
      hints: ['Check confidence >= 0.85 and is_verified first', 'Then elif confidence >= 0.5'],
      lessonId: 'p1-conditionals',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-cond-1',
        lessonId: 'p1-conditionals',
        phaseId: 'phase-1',
        topic: 'Conditionals',
        type: 'mcq',
        question: 'If x = 95, what does this print?\nif x >= 70: print("C")\nelif x >= 90: print("A")',
        options: ['A', 'C', 'C and A', 'Nothing'],
        correctIndex: 1,
        explanation: 'Because x >= 70 is checked first and is True, Python runs print("C") and skips the elif.',
        wrongOptionExplanations: ['The elif is never reached because the first if succeeded.', 'Correct.', 'elif only runs if previous conditions were False.', 'The first condition is True.'],
        difficulty: 2,
      },
      {
        id: 'q1-cond-2',
        lessonId: 'p1-conditionals',
        phaseId: 'phase-1',
        topic: 'Truthy/Falsy',
        type: 'true_false',
        question: 'True or False: In Python, an empty list `[]` evaluates to False in an `if` statement.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Empty collections ([], {}, "") and 0 are Falsy in Python.',
        wrongOptionExplanations: ['Correct.', 'Empty collections are Falsy.'],
        difficulty: 2,
      },
      {
        id: 'q1-cond-3',
        lessonId: 'p1-conditionals',
        phaseId: 'phase-1',
        topic: 'Syntax',
        type: 'debugging',
        question: 'Which error occurs if you mix tabs and spaces inconsistently in an if block?',
        options: ['ValueError', 'IndentationError / TabError', 'KeyError', 'ZeroDivisionError'],
        correctIndex: 1,
        explanation: 'Python strictly validates indentation structure and raises IndentationError or TabError.',
        wrongOptionExplanations: ['ValueError is for invalid data values.', 'Correct.', 'KeyError is for missing dict keys.', 'ZeroDivisionError is for / 0.'],
        difficulty: 1,
      },
      {
        id: 'q1-cond-4',
        lessonId: 'p1-conditionals',
        phaseId: 'phase-1',
        topic: 'elif',
        type: 'mcq',
        question: 'How many `elif` clauses can follow a single `if` statement?',
        options: ['At most 1', 'At most 3', 'As many as needed', 'Only inside functions'],
        correctIndex: 2,
        explanation: 'You can chain any number of elif clauses before an optional else.',
        wrongOptionExplanations: ['No limit of 1.', 'No limit of 3.', 'Correct.', 'Works anywhere.'],
        difficulty: 1,
      },
      {
        id: 'q1-cond-5',
        lessonId: 'p1-conditionals',
        phaseId: 'phase-1',
        topic: 'Guard Clauses',
        type: 'code_completion',
        question: 'Which expression safely checks that `items` is non-empty before accessing `items[0]`?',
        options: ['if items and items[0] > 0:', 'if items[0] > 0 and items:', 'if items == None:', 'if len(items) = 1:'],
        correctIndex: 0,
        explanation: 'Short-circuiting checks `items` first; if empty, Python stops before evaluating `items[0]`.',
        wrongOptionExplanations: ['Correct.', 'Crashes with IndexError when empty.', 'Syntax/style issue and fails on [].', 'Uses = instead of ==.'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Powers hint branching ("Too high" / "Too low") in the Adaptive Number Guessing Game.',
    youtubeResources: [
      ytSearch('yt-p1-cond', 'Python Conditionals and Booleans', 'Corey Schafer', 'Corey Schafer Python if else elif booleans', 'Clear breakdown of branching, comparisons, and truthiness.', 'Beginner', '16m', 'Control flow branching'),
    ],
    documentationResources: [
      docLink('doc-p1-cond', 'More Control Flow Tools — if Statements', 'Python.org', 'https://docs.python.org/3/tutorial/controlflow.html', 'documentation', 'Official Python control flow documentation.'),
    ],
    relatedLessonIds: ['p1-io-operators', 'p1-loops'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-loops',
    phaseId: 'phase-1',
    moduleId: 'p1-m2',
    order: 5,
    title: 'Loops: For, While, Break & Continue',
    description: 'Automate repetition over sequences and conditions using for loops, while loops, range(), break, and continue.',
    difficulty: 'Beginner',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Loops', 'For loops', 'While loops', 'Break and continue', 'range() and enumerate()'],
    objectives: [
      'Iterate over lists and numeric ranges using for loops',
      'Write condition-driven while loops that always terminate',
      'Control loop execution early with break and skip iterations with continue',
    ],
    prerequisites: ['Conditional Statements'],
    simpleExplanation:
      'Loops repeat a block of code automatically. Use a `for` loop when you know what items or how many steps to loop through (like 10 epochs). Use a `while` loop when you keep repeating until a condition changes (like waiting until the user guesses the secret number).',
    realLifeAnalogy:
      'A `for` loop is like washing every plate in a stack of 10 plates—you know the exact count. A `while` loop is like stirring soup until it boils—you keep going until the condition becomes true. `break` means stop cooking immediately; `continue` means skip a cracked plate and move to the next.',
    technicalExplanation:
      'Python `for` loops follow the iterator protocol, fetching items from any iterable (`list`, `str`, `range`). `range(start, stop, step)` generates integers lazily without allocating a huge list in memory. `break` exits the nearest enclosing loop; `continue` jumps straight to the next iteration header.',
    vocabulary: [
      { term: 'Iterable', definition: 'Any object Python can loop over item by item (lists, strings, ranges, files).' },
      { term: 'range(n)', definition: 'Produces numbers from 0 up to n - 1.' },
      { term: 'break', definition: 'Immediately exits the current loop.' },
      { term: 'continue', definition: 'Skips the rest of the current iteration and starts the next one.' },
    ],
    examples: [
      {
        title: 'Training Epochs with range()',
        explanation: 'Loop through 5 training epochs starting from 1.',
        code: `for epoch in range(1, 6):\n    print(f"Training epoch {epoch}/5")`,
      },
      {
        title: 'Skipping empty lines with continue and stopping on STOP with break',
        explanation: 'Common pattern when cleaning text logs.',
        code: `lines = ["ok", "", "STOP", "ignored"]\nfor line in lines:\n    if not line:\n        continue\n    if line == "STOP":\n        break\n    print(line)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `attempts = 0
max_attempts = 3
while attempts < max_attempts:
    attempts += 1
    if attempts == 2:
        print("Skipping noisy batch")
        continue
    print(f"Running attempt {attempts}")`,
      lineByLine: [
        { lines: 'Lines 1-2', explanation: 'Initialize counter and upper bound to prevent infinite loops.' },
        { lines: 'Line 3', explanation: 'Repeat while attempts is strictly less than 3.' },
        { lines: 'Line 4', explanation: 'Increment counter immediately so continue never skips the increment!' },
        { lines: 'Lines 5-7', explanation: 'On attempt 2, skip printing "Running attempt" and jump to next iteration.' },
        { lines: 'Line 8', explanation: 'Runs for attempts 1 and 3.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting to update the loop variable inside a while loop',
        why: 'The condition stays True forever, freezing your program (infinite loop).',
        fix: 'Always ensure every branch inside a while loop progresses toward termination.',
      },
      {
        mistake: 'Expecting range(5) to include 5',
        why: 'range(5) yields 0, 1, 2, 3, 4 (stop is exclusive).',
        fix: 'Use range(1, 6) if you want 1 through 5.',
      },
    ],
    whyItMattersInAI:
      'Every neural network training loop runs `for epoch in range(epochs): for batch in dataloader:`, and every AI agent runs a `while` loop until the task finishes or hits `max_steps` (`break`).',
    summary:
      'Use `for` for known sequences/counts, `while` for condition-based repetition, `continue` to skip one item, and `break` to exit early.',
    importantPoints: [
      'range(start, stop) includes start and excludes stop.',
      'Increment while counters BEFORE calling continue.',
      'Use enumerate(items) when you need both index and value.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Print all even numbers from 2 to 10 using range().', hint: 'Use step=2 in range(2, 11, 2).', solution: 'for n in range(2, 11, 2):\n    print(n)' },
      { id: 'ex2', prompt: 'Sum all numbers in [4, 7, 2, 9] using a for loop.', hint: 'Initialize total = 0 before the loop.', solution: 'total = 0\nfor x in [4, 7, 2, 9]:\n    total += x' },
      { id: 'ex3', prompt: 'Write a while loop counting down from 3 to 1, then printing "Go!".', hint: 'Decrement count -= 1 each step.', solution: 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("Go!")' },
      { id: 'ex4', prompt: 'Loop over ["a", "", "b"] and print only non-empty strings using continue.', hint: 'if s == "": continue', solution: 'for s in ["a", "", "b"]:\n    if not s:\n        continue\n    print(s)' },
      { id: 'ex5', prompt: 'Find the first negative number in [5, 3, -2, 8] and stop immediately with break.', hint: 'Break right after printing -2.', solution: 'for x in [5, 3, -2, 8]:\n    if x < 0:\n        print(x)\n        break' },
    ],
    challenge: {
      id: 'ch-p1-loops',
      title: 'Early-Stopping Loss Monitor',
      difficulty: 'Beginner',
      prompt: 'Write `first_low_loss(losses: list[float], threshold: float) -> int` that returns the 1-based epoch index where loss first drops `<= threshold`, or `-1` if never reached.',
      starterCode: `def first_low_loss(losses: list[float], threshold: float) -> int:
    # Loop with enumerate and return 1-based epoch or -1
    pass
`,
      expectedBehavior: 'Returns earliest 1-based epoch meeting threshold.',
      testCases: [
        { input: '[0.9, 0.5, 0.25, 0.2], 0.3', expected: '3' },
        { input: '[0.9, 0.8], 0.1', expected: '-1' },
      ],
      hints: ['for idx, loss in enumerate(losses, start=1):', 'if loss <= threshold: return idx'],
      lessonId: 'p1-loops',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-loops-1',
        lessonId: 'p1-loops',
        phaseId: 'phase-1',
        topic: 'range()',
        type: 'mcq',
        question: 'What sequence does list(range(1, 5)) produce?',
        options: ['[1, 2, 3, 4, 5]', '[1, 2, 3, 4]', '[0, 1, 2, 3, 4]', '[2, 3, 4, 5]'],
        correctIndex: 1,
        explanation: 'range(1, 5) starts at 1 and stops before 5.',
        wrongOptionExplanations: ['5 is excluded.', 'Correct.', 'Starts at 1, not 0.', '1 is included.'],
        difficulty: 1,
      },
      {
        id: 'q1-loops-2',
        lessonId: 'p1-loops',
        phaseId: 'phase-1',
        topic: 'break vs continue',
        type: 'mcq',
        question: 'What is the difference between `break` and `continue`?',
        options: ['No difference', 'break exits the entire loop; continue skips to the next iteration', 'continue exits the program', 'break only skips one line'],
        correctIndex: 1,
        explanation: 'break terminates the loop completely, while continue jumps to the next cycle.',
        wrongOptionExplanations: ['They behave very differently.', 'Correct.', 'continue stays inside the loop.', 'break stops the whole loop.'],
        difficulty: 1,
      },
      {
        id: 'q1-loops-3',
        lessonId: 'p1-loops',
        phaseId: 'phase-1',
        topic: 'While Loops',
        type: 'debugging',
        question: 'How many times does this run?\nn = 5\nwhile n > 0:\n    print(n)',
        options: ['5 times', '4 times', 'Infinitely (never stops)', '0 times'],
        correctIndex: 2,
        explanation: 'n is never decremented inside the loop, so n > 0 remains True forever.',
        wrongOptionExplanations: ['n stays 5.', 'n stays 5.', 'Correct.', '5 > 0 is True initially.'],
        difficulty: 2,
      },
      {
        id: 'q1-loops-4',
        lessonId: 'p1-loops',
        phaseId: 'phase-1',
        topic: 'Iteration',
        type: 'code_completion',
        question: 'How do you loop over a list `names` and get both the index and item cleanly?',
        options: ['for i, name in enumerate(names):', 'for i, name in names:', 'for i in range(names):', 'for name in index(names):'],
        correctIndex: 0,
        explanation: 'enumerate() yields (index, element) pairs automatically.',
        wrongOptionExplanations: ['Correct.', 'Unpacks characters if item is a 2-char string.', 'range() expects an integer.', 'index() is not a built-in function.'],
        difficulty: 2,
      },
      {
        id: 'q1-loops-5',
        lessonId: 'p1-loops',
        phaseId: 'phase-1',
        topic: 'Loop Control',
        type: 'true_false',
        question: 'True or False: A `break` statement inside an inner nested loop exits both the inner and outer loops at once.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. `break` only exits the innermost enclosing loop.',
        wrongOptionExplanations: ['Outer loop keeps running unless handled.', 'Correct.'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Drives the game loop in Number Guessing Game and continuous prompts in Smart Calculator.',
    youtubeResources: [
      ytSearch('yt-p1-loops', 'Python Loops and Iterations', 'Corey Schafer', 'Corey Schafer Python loops for while break continue', 'Covers for/while loops, range, break, and continue clearly.', 'Beginner', '15m', 'Loop structures'),
    ],
    documentationResources: [
      docLink('doc-p1-loops', 'for Statements & range()', 'Python.org', 'https://docs.python.org/3/tutorial/controlflow.html#for-statements', 'documentation', 'Official Python loop reference.'),
    ],
    relatedLessonIds: ['p1-conditionals', 'p1-strings-lists'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-strings-lists',
    phaseId: 'phase-1',
    moduleId: 'p1-m3',
    order: 6,
    title: 'Strings & Lists: Indexing, Slicing & Methods',
    description: 'Master Python’s two most used sequences—text strings and mutable lists—including negative indexing, slicing, and built-in methods.',
    difficulty: 'Beginner',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Strings', 'Lists', 'Indexing & slicing', 'List comprehensions'],
    objectives: [
      'Access elements from the front (0) and back (-1) and slice ranges [start:stop]',
      'Clean text using .strip(), .lower(), .split(), and .join()',
      'Modify lists with .append(), .pop(), sorting, and list comprehensions',
    ],
    prerequisites: ['Loops: For, While, Break & Continue'],
    simpleExplanation:
      'A `str` is an ordered sequence of characters (immutable—you create new strings when editing). A `list` is an ordered, flexible collection of any items (mutable—you can add, remove, or reorder items in place). Both support indexing `[0]` and slicing `[1:4]`.',
    realLifeAnalogy:
      'A string is like a printed book sentence—you cannot erase a letter in ink without reprinting a fresh copy. A list is like a magnetic whiteboard to-do list—you can append, erase, or reorder items anytime.',
    technicalExplanation:
      'Zero-based indexing means the first element sits at `[0]` and the last at `[-1]`. Slicing `seq[start:stop:step]` creates a shallow copy from `start` up to `stop - 1`. List comprehensions `[expr for x in items if cond]` provide a fast, readable way to transform datasets in one line.',
    vocabulary: [
      { term: 'Mutable', definition: 'Can be changed in place after creation (lists are mutable).' },
      { term: 'Immutable', definition: 'Cannot be modified in place; operations return a new object (strings are immutable).' },
      { term: 'Slicing', definition: 'Extracting a sub-sequence using [start:stop].' },
      { term: 'List Comprehension', definition: 'Compact syntax [f(x) for x in seq] for building transformed lists.' },
    ],
    examples: [
      {
        title: 'Cleaning and tokenizing raw text',
        explanation: 'Normalize whitespace/casing and split into words.',
        code: `raw = "  Hello AI World!  "\nwords = raw.strip().lower().split()\nprint(words)  # ['hello', 'ai', 'world!']`,
      },
      {
        title: 'List comprehension for feature scaling',
        explanation: 'Normalize pixel values from 0-255 to 0.0-1.0.',
        code: `pixels = [0, 128, 255]\nnorm = [round(p / 255, 2) for p in pixels]\nprint(norm)  # [0.0, 0.5, 1.0]`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `tokens = ["<bos>", "what", "is", "rag", "<eos>"]
content_tokens = tokens[1:-1]
content_tokens.append("?")
sentence = " ".join(content_tokens)
print(sentence.capitalize())`,
      lineByLine: [
        { lines: 'Line 1', explanation: 'Creates a list of 5 string tokens.' },
        { lines: 'Line 2', explanation: 'Slices from index 1 up to (excluding) the last element -1.' },
        { lines: 'Line 3', explanation: 'Appends "?" to the end of content_tokens.' },
        { lines: 'Line 4', explanation: 'Joins list items into one string separated by spaces.' },
        { lines: 'Line 5', explanation: 'Capitalizes first character and prints: What is rag ?' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Doing `my_list = my_list.append(5)`',
        why: '.append() modifies the list in place and returns None, wiping out your variable!',
        fix: 'Call `my_list.append(5)` on its own line without reassigning.',
      },
      {
        mistake: 'Expecting s.lower() to mutate string s in place',
        why: 'Strings are immutable; s.lower() returns a new string.',
        fix: 'Reassign: `s = s.lower()`.',
      },
    ],
    whyItMattersInAI:
      'NLP text preprocessing, chunk splitting, prompt cleaning, and batching token IDs rely constantly on string methods and list slicing.',
    summary:
      'Strings hold immutable text; lists hold mutable sequences. Both share `[index]` and `[start:stop]` slicing, while list comprehensions transform lists cleanly.',
    importantPoints: [
      'Indexing starts at 0; -1 gets the last item.',
      'list.append() returns None—never assign its return value.',
      'Use " ".join(words) instead of adding strings in a slow loop.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Extract the last 3 characters of text = "transformer" using slicing.', hint: 'Use negative start index.', solution: 'print(text[-3:])  # mer' },
      { id: 'ex2', prompt: 'Clean "  PyTorch  " to lowercase with no surrounding spaces.', hint: 'Chain .strip().lower().', solution: 'clean = "  PyTorch  ".strip().lower()' },
      { id: 'ex3', prompt: 'Use a list comprehension to keep only scores >= 80 from [65, 82, 91, 74].', hint: '[s for s in scores if s >= 80]', solution: 'passed = [s for s in [65, 82, 91, 74] if s >= 80]' },
      { id: 'ex4', prompt: 'Reverse a list `nums = [1, 2, 3, 4]` using slicing.', hint: 'Step -1.', solution: 'rev = nums[::-1]' },
      { id: 'ex5', prompt: 'Join ["AI", "Engineer", "Academy"] with hyphens.', hint: '"-".join(...)', solution: 'slug = "-".join(["AI", "Engineer", "Academy"])' },
    ],
    challenge: {
      id: 'ch-p1-str-list',
      title: 'Prompt Text Sanitizer',
      difficulty: 'Beginner',
      prompt: 'Write `clean_words(text: str) -> list[str]` that strips whitespace, lowercases, splits by whitespace, and filters out words shorter than 3 characters.',
      starterCode: `def clean_words(text: str) -> list[str]:
    # Clean, split, and keep words with len >= 3
    pass
`,
      expectedBehavior: 'Returns normalized list of words with length >= 3.',
      testCases: [
        { input: '"  AI is the Future of Code  "', expected: "['the', 'future', 'code']" },
      ],
      hints: ['words = text.strip().lower().split()', 'Use [w for w in words if len(w) >= 3]'],
      lessonId: 'p1-strings-lists',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-sl-1',
        lessonId: 'p1-strings-lists',
        phaseId: 'phase-1',
        topic: 'Slicing',
        type: 'mcq',
        question: 'What does "python"[1:4] return?',
        options: ['"pyth"', '"yth"', '"ytho"', '"tho"'],
        correctIndex: 1,
        explanation: 'Index 1 is "y", 2 is "t", 3 is "h", and stop index 4 ("o") is excluded.',
        wrongOptionExplanations: ['Index 0 is excluded.', 'Correct.', 'Stop index 4 is excluded.', 'Starts at index 1 ("y"), not 2.'],
        difficulty: 2,
      },
      {
        id: 'q1-sl-2',
        lessonId: 'p1-strings-lists',
        phaseId: 'phase-1',
        topic: 'List Mutation',
        type: 'debugging',
        question: 'What is `items` after:\nitems = [1, 2]\nitems = items.append(3)',
        options: ['[1, 2, 3]', '[1, 2]', 'None', '3'],
        correctIndex: 2,
        explanation: 'list.append() mutates in place and returns None, so reassigning overwrites items with None.',
        wrongOptionExplanations: ['Would be true without items = ...', 'Modified then overwritten.', 'Correct.', 'append does not return the item.'],
        difficulty: 2,
      },
      {
        id: 'q1-sl-3',
        lessonId: 'p1-strings-lists',
        phaseId: 'phase-1',
        topic: 'Immutability',
        type: 'true_false',
        question: 'True or False: You can change the first letter of `s = "cat"` by running `s[0] = "b"`.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. Strings are immutable in Python and raise a TypeError on item assignment.',
        wrongOptionExplanations: ['Strings cannot be mutated in place.', 'Correct.'],
        difficulty: 1,
      },
      {
        id: 'q1-sl-4',
        lessonId: 'p1-strings-lists',
        phaseId: 'phase-1',
        topic: 'List Comprehension',
        type: 'code_completion',
        question: 'Which creates a list of squares for 0, 1, 2, 3?',
        options: ['[x**2 for x in range(4)]', '[x^2 for x in range(4)]', '(x**2 for x in range(4))', '[for x in range(4): x**2]'],
        correctIndex: 0,
        explanation: '[x**2 for x in range(4)] evaluates to [0, 1, 4, 9].',
        wrongOptionExplanations: ['Correct.', '^ is bitwise XOR, not power.', 'Parentheses create a generator, not a list.', 'Invalid syntax.'],
        difficulty: 2,
      },
      {
        id: 'q1-sl-5',
        lessonId: 'p1-strings-lists',
        phaseId: 'phase-1',
        topic: 'String Methods',
        type: 'mcq',
        question: 'Which expression turns `"a,b,c"` into `["a", "b", "c"]`?',
        options: ['"a,b,c".join(",")', '"a,b,c".split(",")', '"a,b,c".strip(",")', '"a,b,c".slice(",")'],
        correctIndex: 1,
        explanation: '.split(",") divides a string at each comma into a list of substrings.',
        wrongOptionExplanations: ['join combines a list into a string.', 'Correct.', 'strip only removes edge characters.', 'Strings have no slice method.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Used in Student Score Analyzer to store lists of scores and clean CSV text.',
    youtubeResources: [
      ytSearch('yt-p1-sl', 'Python Lists, Tuples, and Strings', 'Corey Schafer', 'Corey Schafer Python lists tuples sets', 'Detailed walkthrough of sequences, slicing, and methods.', 'Beginner', '28m', 'Strings and Lists'),
    ],
    documentationResources: [
      docLink('doc-p1-sl', 'An Informal Introduction to Python — Strings & Lists', 'Python.org', 'https://docs.python.org/3/tutorial/introduction.html', 'documentation', 'Official Python tutorial on strings and lists.'),
    ],
    relatedLessonIds: ['p1-loops', 'p1-tuples-sets-dicts'],
    skillTags: ['python', 'programming_logic', 'nlp'],
  },
  {
    id: 'p1-tuples-sets-dicts',
    phaseId: 'phase-1',
    moduleId: 'p1-m3',
    order: 7,
    title: 'Tuples, Sets & Dictionaries',
    description: 'Choose the right data container for immutable records (tuples), unique memberships (sets), and fast key-value lookups (dictionaries).',
    difficulty: 'Beginner',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Tuples', 'Sets', 'Dictionaries', 'Safe .get() lookups'],
    objectives: [
      'Use tuples for fixed multi-value records and unpacking',
      'Use sets to deduplicate items and check membership in O(1) time',
      'Store structured JSON-like records in dictionaries using .get() and .items()',
    ],
    prerequisites: ['Strings & Lists'],
    simpleExplanation:
      'Beyond lists, Python gives you three specialized containers: a `tuple` is a locked list that cannot change (great for coordinates or image dimensions `(224, 224, 3)`). A `set` is an unordered bag of unique items (automatically removes duplicates). A `dict` is a key-value lookup table (like a word dictionary or JSON object).',
    realLifeAnalogy:
      'A `tuple` is like GPS coordinates carved in stone. A `set` is like a guest check-in bag where duplicate badges are discarded. A `dict` is like a phone contacts app: you look up a name (key) and instantly get the phone number (value).',
    technicalExplanation:
      'Sets and dictionary keys use hash tables, giving average O(1) constant-time lookups regardless of size—whereas searching a list takes O(n). Keys in a dict and elements in a set must be hashable (immutable types like `str`, `int`, `tuple`). Use `d.get(key, default)` to avoid `KeyError`.',
    vocabulary: [
      { term: 'Tuple', definition: 'Ordered, immutable sequence written with parentheses: (height, width).' },
      { term: 'Set', definition: 'Unordered collection of unique, hashable items written with braces: {"a", "b"}.' },
      { term: 'Dictionary (dict)', definition: 'Key-value mapping written as {"model": "gpt", "layers": 12}.' },
      { term: 'Unpacking', definition: 'Assigning tuple/list elements to separate variables in one line: h, w = shape.' },
    ],
    examples: [
      {
        title: 'Deduplicating vocabulary with a set',
        explanation: 'Extract unique tokens in one line.',
        code: `tokens = ["ai", "ml", "ai", "dl", "ml"]\nunique = set(tokens)\nprint(len(unique))  # 3`,
      },
      {
        title: 'Representing an LLM API payload with a dict',
        explanation: 'Access nested fields safely with .get().',
        code: `config = {"model": "gemini-4-hydrogen", "max_tokens": 1024}\nprint(config.get("temperature", 0.7))`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `image_shape = (224, 224, 3)
height, width, channels = image_shape

vocab = {"<pad>": 0, "<unk>": 1, "hello": 2}
word = "world"
token_id = vocab.get(word, vocab["<unk>"])

seen_tags = set(["python", "ml", "python"])
print(f"Shape: {height}x{width}, Token ID: {token_id}, Tags: {len(seen_tags)}")`,
      lineByLine: [
        { lines: 'Lines 1-2', explanation: 'Create an immutable 3-tuple and unpack it into 3 variables.' },
        { lines: 'Lines 4-6', explanation: 'Look up "world" safely; since it is missing, fall back to <unk> ID (1).' },
        { lines: 'Line 8', explanation: 'Convert list to set, removing the duplicate "python".' },
        { lines: 'Line 9', explanation: 'Prints Shape: 224x224, Token ID: 1, Tags: 2.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Creating an empty set with `{}`',
        why: '`{}` creates an empty dictionary, NOT a set!',
        fix: 'Always use `set()` for an empty set.',
      },
      {
        mistake: 'Creating a 1-element tuple as `(5)` without a trailing comma',
        why: 'Python treats `(5)` as plain integer 5.',
        fix: 'Write `(5,)` with a comma for single-element tuples.',
      },
    ],
    whyItMattersInAI:
      'Token vocabularies (`word -> id`), JSON API requests/responses, dataset deduplication (`set`), and tensor shapes (`(batch, seq_len, dim)`) are literally dicts, sets, and tuples.',
    summary:
      'Use tuples for fixed records, sets for uniqueness and fast membership checks, and dicts for structured key-value data.',
    importantPoints: [
      'Use set() for an empty set; {} is an empty dict.',
      'Prefer dict.get(key, default) over dict[key] when keys might be missing.',
      'Loop over dicts cleanly with for k, v in d.items():.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Unpack dims = (128, 768) into batch and hidden_size.', hint: 'a, b = dims', solution: 'batch, hidden_size = (128, 768)' },
      { id: 'ex2', prompt: 'Count unique words in ["rag", "llm", "rag", "agent"] using a set.', hint: 'len(set(...))', solution: 'count = len(set(["rag", "llm", "rag", "agent"]))' },
      { id: 'ex3', prompt: 'Create a dict mapping "a"->1, "b"->2 and safely look up "c" defaulting to 0.', hint: 'Use .get("c", 0).', solution: 'd = {"a": 1, "b": 2}\nval = d.get("c", 0)' },
      { id: 'ex4', prompt: 'Loop over scores = {"Alex": 90, "Maya": 95} and print "Alex: 90" etc.', hint: 'Use .items().', solution: 'for name, score in scores.items():\n    print(f"{name}: {score}")' },
      { id: 'ex5', prompt: 'Find common skills between set_a = {"python", "sql"} and set_b = {"sql", "ml"}.', hint: 'Use & intersection operator.', solution: 'common = set_a & set_b' },
    ],
    challenge: {
      id: 'ch-p1-dicts',
      title: 'Word Frequency Counter',
      difficulty: 'Beginner',
      prompt: 'Write `word_counts(words: list[str]) -> dict[str, int]` returning a dictionary mapping each unique word to how many times it appears.',
      starterCode: `def word_counts(words: list[str]) -> dict[str, int]:
    counts = {}
    # Count occurrences using counts.get(w, 0) + 1
    return counts
`,
      expectedBehavior: 'Accurately counts every word in the list.',
      testCases: [{ input: '["ai", "ml", "ai"]', expected: "{'ai': 2, 'ml': 1}" }],
      hints: ['for w in words:', 'counts[w] = counts.get(w, 0) + 1'],
      lessonId: 'p1-tuples-sets-dicts',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-tsd-1',
        lessonId: 'p1-tuples-sets-dicts',
        phaseId: 'phase-1',
        topic: 'Empty Set vs Dict',
        type: 'mcq',
        question: 'What does `type({})` return in Python?',
        options: ["<class 'set'>", "<class 'dict'>", "<class 'tuple'>", "<class 'list'>"],
        correctIndex: 1,
        explanation: 'Empty curly braces `{}` create an empty dictionary; use `set()` for an empty set.',
        wrongOptionExplanations: ['Requires set().', 'Correct.', 'Tuples use ().', 'Lists use [].'],
        difficulty: 2,
      },
      {
        id: 'q1-tsd-2',
        lessonId: 'p1-tuples-sets-dicts',
        phaseId: 'phase-1',
        topic: 'Dict Safety',
        type: 'mcq',
        question: 'Which safely returns None instead of crashing if key "role" is absent from dict `user`?',
        options: ['user["role"]', 'user.get("role")', 'user.find("role")', 'user.pop("role")'],
        correctIndex: 1,
        explanation: '.get("role") returns None (or a custom fallback) if the key does not exist.',
        wrongOptionExplanations: ['Raises KeyError.', 'Correct.', 'dict has no .find().', 'pop without default also raises KeyError.'],
        difficulty: 1,
      },
      {
        id: 'q1-tsd-3',
        lessonId: 'p1-tuples-sets-dicts',
        phaseId: 'phase-1',
        topic: 'Tuples',
        type: 'true_false',
        question: 'True or False: Tuples are immutable, meaning you cannot append items to an existing tuple.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Once created, a tuple’s size and element references cannot be altered.',
        wrongOptionExplanations: ['Correct.', 'Tuples cannot be modified in place.'],
        difficulty: 1,
      },
      {
        id: 'q1-tsd-4',
        lessonId: 'p1-tuples-sets-dicts',
        phaseId: 'phase-1',
        topic: 'Sets',
        type: 'scenario',
        question: 'You have 1,000,000 user IDs and need to check thousands of times whether an ID exists. Which container gives the fastest lookup?',
        options: ['list', 'tuple', 'set', 'str'],
        correctIndex: 2,
        explanation: 'Sets use hash tables for O(1) instant membership checks, whereas lists/tuples scan linearly.',
        wrongOptionExplanations: ['O(n) scan is slow on 1M items.', 'O(n) scan.', 'Correct.', 'Not suitable for ID collections.'],
        difficulty: 3,
      },
      {
        id: 'q1-tsd-5',
        lessonId: 'p1-tuples-sets-dicts',
        phaseId: 'phase-1',
        topic: 'Tuple Syntax',
        type: 'code_completion',
        question: 'How do you create a tuple containing a single integer 42?',
        options: ['(42)', '(42,)', '[42]', '{42}'],
        correctIndex: 1,
        explanation: 'The trailing comma tells Python it is a tuple rather than parentheses around an integer.',
        wrongOptionExplanations: ['Evaluates to int 42.', 'Correct.', 'Creates a list.', 'Creates a set.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Powers JSON expense records and operator lookup tables in Phase 1 projects.',
    youtubeResources: [
      ytSearch('yt-p1-tsd', 'Python Dictionaries Tutorial', 'Corey Schafer', 'Corey Schafer Python dictionaries working with key value pairs', 'Master Python dicts, keys, values, and .get().', 'Beginner', '15m', 'Dictionaries and hashing'),
    ],
    documentationResources: [
      docLink('doc-p1-tsd', 'Data Structures — Python Docs', 'Python.org', 'https://docs.python.org/3/tutorial/datastructures.html', 'documentation', 'Comprehensive official guide to lists, tuples, sets, and dicts.'),
    ],
    relatedLessonIds: ['p1-strings-lists', 'p1-functions'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-functions',
    phaseId: 'phase-1',
    moduleId: 'p1-m4',
    order: 8,
    title: 'Functions, Arguments & Return Values',
    description: 'Package reusable logic into functions with positional, keyword, default, *args/**kwargs parameters and explicit return values.',
    difficulty: 'Beginner',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Functions', 'Arguments', 'Return values', 'Default & keyword arguments', '*args and **kwargs'],
    objectives: [
      'Define reusable functions with def, parameters, and return statements',
      'Distinguish printing inside a function from returning a value',
      'Use default arguments, keyword arguments, *args, and **kwargs safely',
    ],
    prerequisites: ['Tuples, Sets & Dictionaries'],
    simpleExplanation:
      'A function is a named, reusable mini-machine. You feed inputs (arguments) into it, it performs a job, and it hands back an output using `return`. Instead of copy-pasting the same 10 lines five times, you write one function and call it anywhere.',
    realLifeAnalogy:
      'A coffee machine is a function: you pass in `beans="arabica"` and `size="large"` (arguments, with defaults if you omit them), and it returns a cup of coffee (`return`). Printing is like announcing "coffee is ready" without actually handing over the cup.',
    technicalExplanation:
      'Functions create a local scope—variables defined inside disappear once the function returns unless returned explicitly. Beware the classic Python pitfall of mutable default arguments (`def f(items=[])`), which shares one list across calls; always default to `None` and initialize inside the function.',
    vocabulary: [
      { term: 'Parameter vs Argument', definition: 'Parameter is the variable name in def; argument is the actual value passed when calling.' },
      { term: 'return', definition: 'Exits the function immediately and hands a value back to the caller.' },
      { term: '*args / **kwargs', definition: 'Collect arbitrary positional arguments into a tuple and keyword arguments into a dict.' },
    ],
    examples: [
      {
        title: 'Default parameters in AI prompt helpers',
        explanation: 'Provide sensible defaults callers can override.',
        code: `def format_prompt(question: str, tone: str = "concise") -> str:\n    return f"[{tone.upper()}] {question}"\n\nprint(format_prompt("What is LoRA?"))`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `def evaluate_score(correct: int, total: int, pass_mark: float = 0.7) -> tuple[float, bool]:
    if total <= 0:
        return 0.0, False
    ratio = correct / total
    return round(ratio, 2), ratio >= pass_mark

pct, passed = evaluate_score(18, 20, pass_mark=0.8)
print(f"Score: {pct}, Passed: {passed}")`,
      lineByLine: [
        { lines: 'Line 1', explanation: 'Defines function with two required params and one default param (0.7).' },
        { lines: 'Lines 2-3', explanation: 'Guard clause prevents ZeroDivisionError and returns early.' },
        { lines: 'Lines 4-5', explanation: 'Computes ratio and returns two values packed as a tuple.' },
        { lines: 'Line 7', explanation: 'Calls function with positional and keyword args, unpacking the returned tuple.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Using print() instead of return inside computation functions',
        why: 'If you forget return, the function returns None and cannot be chained into later math.',
        fix: 'Always `return` computed results; let the caller decide whether to print them.',
      },
      {
        mistake: 'Writing `def add_item(x, items=[]):`',
        why: 'The default list `[]` is created once at function definition time and mutated across all future calls.',
        fix: 'Use `items=None` and `if items is None: items = []`.',
      },
    ],
    whyItMattersInAI:
      'Tool calling in AI agents literally exposes Python functions with typed arguments and docstrings so LLMs know how to invoke your code!',
    summary:
      'Functions encapsulate reusable logic with clear inputs and `return` outputs. Use defaults (`None` for mutables) and keyword arguments for clarity.',
    importantPoints: [
      'return exits a function immediately and passes back a value (default is None).',
      'Never use [] or {} as a default parameter value.',
      'Keyword arguments make calls self-documenting: train(epochs=10, lr=1e-3).',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Write a function `square(n)` that returns n * n.', hint: 'Use return n * n.', solution: 'def square(n):\n    return n * n' },
      { id: 'ex2', prompt: 'Write `greet(name, prefix="Hello")` returning `f"{prefix}, {name}!"`.', hint: 'Put default parameter second.', solution: 'def greet(name, prefix="Hello"):\n    return f"{prefix}, {name}!"' },
      { id: 'ex3', prompt: 'Write `sum_all(*nums)` that sums any number of numeric arguments.', hint: 'Use *nums and sum(nums).', solution: 'def sum_all(*nums):\n    return sum(nums)' },
      { id: 'ex4', prompt: 'Fix the mutable default bug in `def log_tag(tag, tags=[]): tags.append(tag); return tags`.', hint: 'Default to None.', solution: 'def log_tag(tag, tags=None):\n    if tags is None:\n        tags = []\n    tags.append(tag)\n    return tags' },
      { id: 'ex5', prompt: 'Return both min and max of a list as a tuple.', hint: 'return min(nums), max(nums)', solution: 'def min_max(nums):\n    return min(nums), max(nums)' },
    ],
    challenge: {
      id: 'ch-p1-func',
      title: 'Configurable Chunk Calculator',
      difficulty: 'Beginner',
      prompt: 'Write `compute_chunks(total_chars: int, chunk_size: int = 500, overlap: int = 50) -> int` returning how many chunks are needed (minimum 1 if total_chars > 0, else 0).',
      starterCode: `def compute_chunks(total_chars: int, chunk_size: int = 500, overlap: int = 50) -> int:
    # Return total chunk count safely
    pass
`,
      expectedBehavior: 'Computes step = max(1, chunk_size - overlap) and returns accurate chunk count.',
      testCases: [
        { input: 'total_chars=0', expected: '0' },
        { input: 'total_chars=1000, chunk_size=500, overlap=50', expected: '3' },
      ],
      hints: ['Handle total_chars <= 0 first', 'Simulate stepping with a loop or math.ceil'],
      lessonId: 'p1-functions',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-func-1',
        lessonId: 'p1-functions',
        phaseId: 'phase-1',
        topic: 'Return Values',
        type: 'mcq',
        question: 'What does a Python function return if it has no `return` statement?',
        options: ['0', 'False', 'None', 'Raises an error'],
        correctIndex: 2,
        explanation: 'Functions without an explicit return statement implicitly return None.',
        wrongOptionExplanations: ['Does not return 0.', 'Does not return False.', 'Correct.', 'Valid Python.'],
        difficulty: 1,
      },
      {
        id: 'q1-func-2',
        lessonId: 'p1-functions',
        phaseId: 'phase-1',
        topic: 'Default Arguments',
        type: 'debugging',
        question: 'Why is `def f(x, cache={}):` dangerous in Python?',
        options: ['SyntaxError', 'The same dictionary is shared across every call to f()', 'Dictionaries cannot be defaults', 'It makes code slower'],
        correctIndex: 1,
        explanation: 'Mutable defaults are evaluated once when def runs, causing state to leak between calls.',
        wrongOptionExplanations: ['Valid syntax, subtle bug.', 'Correct.', 'Allowed, just dangerous.', 'Not a speed issue.'],
        difficulty: 3,
      },
      {
        id: 'q1-func-3',
        lessonId: 'p1-functions',
        phaseId: 'phase-1',
        topic: 'Keyword Arguments',
        type: 'true_false',
        question: 'True or False: Positional arguments must always come BEFORE keyword arguments in a function call.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Writing `fn(a=1, 2)` raises a SyntaxError.',
        wrongOptionExplanations: ['Correct.', 'Python forbids positional args after keyword args.'],
        difficulty: 2,
      },
      {
        id: 'q1-func-4',
        lessonId: 'p1-functions',
        phaseId: 'phase-1',
        topic: '*args',
        type: 'mcq',
        question: 'Inside `def collect(*args):`, what type is `args`?',
        options: ['list', 'tuple', 'dict', 'set'],
        correctIndex: 1,
        explanation: '*args collects extra positional arguments into a tuple.',
        wrongOptionExplanations: ['Not a list.', 'Correct.', '**kwargs is a dict.', 'Not a set.'],
        difficulty: 2,
      },
      {
        id: 'q1-func-5',
        lessonId: 'p1-functions',
        phaseId: 'phase-1',
        topic: 'Scope',
        type: 'code_completion',
        question: 'If `def calc(x): y = x + 1; return y`, what happens if you print(y) outside calc()?',
        options: ['Prints the computed value', 'Raises NameError', 'Prints None', 'Prints 0'],
        correctIndex: 1,
        explanation: 'y exists only inside calc()’s local scope; referencing it outside raises NameError.',
        wrongOptionExplanations: ['Local variables are destroyed after return.', 'Correct.', 'Not defined outside.', 'Not defined outside.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Structures modular calculation functions in Smart Calculator and Student Score Analyzer.',
    youtubeResources: [
      ytSearch('yt-p1-func', 'Python Functions Tutorial', 'Corey Schafer', 'Corey Schafer Python functions args kwargs', 'Clear explanation of def, return, *args, and **kwargs.', 'Beginner', '21m', 'Functions and scope'),
    ],
    documentationResources: [
      docLink('doc-p1-func', 'Defining Functions — Python Docs', 'Python.org', 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions', 'documentation', 'Official Python documentation on functions and default arguments.'),
    ],
    relatedLessonIds: ['p1-tuples-sets-dicts', 'p1-lambda-recursion'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-lambda-recursion',
    phaseId: 'phase-1',
    moduleId: 'p1-m4',
    order: 9,
    title: 'Lambda Functions & Recursion',
    description: 'Write concise inline lambda expressions for sorting/mapping and understand recursive problem solving with base cases.',
    difficulty: 'Intermediate',
    durationMinutes: 30,
    contentStatus: 'complete',
    subtopics: ['Lambda', 'sorted(..., key=...)', 'Recursion', 'Base case & stack depth'],
    objectives: [
      'Use lambda expressions as inline key functions in sorted(), min(), and max()',
      'Explain how recursion solves self-similar problems using a base case + recursive step',
      'Prevent infinite recursion with clear termination conditions',
    ],
    prerequisites: ['Functions, Arguments & Return Values'],
    simpleExplanation:
      'A `lambda` is a tiny, one-line anonymous function used when you only need a short rule once—like telling `sorted()` which dictionary field to sort by. `Recursion` is when a function calls itself on a smaller piece of the same problem until it hits a simple stopping rule (the base case).',
    realLifeAnalogy:
      'A lambda is a sticky-note instruction ("sort by price") you hand to an assistant once rather than writing a formal manual. Recursion is like opening nested Russian dolls: keep opening smaller dolls until you reach the tiny solid doll (base case) that does not open.',
    technicalExplanation:
      'Python lambdas are restricted to a single expression (`lambda args: expr`) whose result is implicitly returned. Recursive calls push frames onto Python’s call stack (default limit ~1000 frames via `sys.getrecursionlimit()`). Every valid recursive function needs: (1) a base case that returns directly, and (2) a recursive step that strictly shrinks toward that base case.',
    vocabulary: [
      { term: 'Lambda', definition: 'Single-expression anonymous function: lambda x: x * 2.' },
      { term: 'Higher-Order Function', definition: 'A function that accepts another function as an argument, like sorted(items, key=...).' },
      { term: 'Base Case', definition: 'The condition where recursion stops and returns without calling itself again.' },
    ],
    examples: [
      {
        title: 'Sorting retrieved RAG documents by similarity score',
        explanation: 'Rank chunks highest-score first using a lambda key.',
        code: `chunks = [{"id": "c1", "score": 0.72}, {"id": "c2", "score": 0.94}]\nranked = sorted(chunks, key=lambda c: c["score"], reverse=True)\nprint(ranked[0]["id"])  # c2`,
      },
      {
        title: 'Recursive factorial',
        explanation: 'Classic base case n <= 1.',
        code: `def factorial(n: int) -> int:\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `def count_nested_items(node) -> int:
    if not isinstance(node, list):
        return 1
    total = 0
    for child in node:
        total += count_nested_items(child)
    return total

tree = [1, [2, [3, 4]], 5]
print("Total leaf items:", count_nested_items(tree))`,
      lineByLine: [
        { lines: 'Lines 2-3', explanation: 'Base case: if node is not a list, it is a single leaf item (count = 1).' },
        { lines: 'Lines 4-7', explanation: 'Recursive step: sum counts from every child element inside the nested list.' },
        { lines: 'Lines 9-10', explanation: 'Traverses arbitrary nesting depth and prints Total leaf items: 5.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Omitting or never reaching the base case in recursion',
        why: 'Python hits maximum recursion depth and crashes with RecursionError.',
        fix: 'Verify the argument moves closer to the base case on every recursive call.',
      },
      {
        mistake: 'Assigning complex multi-step logic to a named lambda (`f = lambda ...`)',
        why: 'Hurts readability and tracebacks show `<lambda>` instead of a meaningful name.',
        fix: 'Use `def` whenever you want a named reusable function.',
      },
    ],
    whyItMattersInAI:
      'Sorting vector search results by cosine score (`key=lambda x: x.score`) happens in almost every RAG pipeline, while recursion powers tree search (MCTS), JSON schema traversal, and AST parsing in AI coding agents.',
    summary:
      'Use `lambda` for short inline callbacks like sorting keys; use recursion with an explicit base case for hierarchical or nested structures.',
    importantPoints: [
      'A lambda body is a single expression—no return keyword or statements.',
      'Every recursive function requires a reachable base case.',
      'Prefer loops over deep recursion in Python when nesting exceeds ~500 levels.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Sort [("gpt", 4), ("bert", 1), ("llama", 3)] by the number ascending using lambda.', hint: 'key=lambda pair: pair[1]', solution: 'sorted(models, key=lambda pair: pair[1])' },
      { id: 'ex2', prompt: 'Write a lambda that doubles a number and adds 1.', hint: 'lambda x: 2 * x + 1', solution: 'fn = lambda x: 2 * x + 1' },
      { id: 'ex3', prompt: 'Write recursive `sum_to(n)` returning 1 + 2 + ... + n (for n >= 0).', hint: 'Base case: if n <= 0: return 0.', solution: 'def sum_to(n):\n    if n <= 0:\n        return 0\n    return n + sum_to(n - 1)' },
      { id: 'ex4', prompt: 'Find the highest-scoring dict in [{"name":"A","s":70},{"name":"B","s":92}] using max(..., key=...).', hint: 'key=lambda d: d["s"]', solution: 'top = max(items, key=lambda d: d["s"])' },
      { id: 'ex5', prompt: 'Explain what error occurs if `def f(n): return f(n)` is called.', hint: 'Think about the call stack.', solution: 'RecursionError: maximum recursion depth exceeded.' },
    ],
    challenge: {
      id: 'ch-p1-lambda',
      title: 'Top-K Document Ranker & Recursive Sum',
      difficulty: 'Intermediate',
      prompt: 'Write `top_docs(docs: list[dict], k: int) -> list[str]` that sorts docs descending by `"score"` using a lambda and returns the top `k` `"title"` strings.',
      starterCode: `def top_docs(docs: list[dict], k: int) -> list[str]:
    # Sort by score descending and return top k titles
    pass
`,
      expectedBehavior: 'Returns titles ordered from highest score to lowest, sliced to k.',
      testCases: [{ input: '[{"title":"A","score":0.4},{"title":"B","score":0.9}], k=1', expected: "['B']" }],
      hints: ['sorted(docs, key=lambda d: d["score"], reverse=True)', '[d["title"] for d in ranked[:k]]'],
      lessonId: 'p1-lambda-recursion',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-lr-1',
        lessonId: 'p1-lambda-recursion',
        phaseId: 'phase-1',
        topic: 'Lambda',
        type: 'mcq',
        question: 'Which is a valid Python lambda expression?',
        options: ['lambda x: return x + 1', 'lambda x, y: x + y', 'lambda (x): x * 2', 'def lambda x: x'],
        correctIndex: 1,
        explanation: 'Lambda implicitly returns a single expression and never uses the return keyword.',
        wrongOptionExplanations: ['Cannot use return inside lambda.', 'Correct.', 'Parentheses around single param are invalid in Python 3.', 'def and lambda are separate.'],
        difficulty: 2,
      },
      {
        id: 'q1-lr-2',
        lessonId: 'p1-lambda-recursion',
        phaseId: 'phase-1',
        topic: 'Recursion',
        type: 'mcq',
        question: 'What happens if a recursive function lacks a reachable base case?',
        options: ['It returns None', 'It raises RecursionError', 'It automatically turns into a for loop', 'It returns 0'],
        correctIndex: 1,
        explanation: 'Each call consumes stack memory until Python stops it with RecursionError.',
        wrongOptionExplanations: ['Never finishes cleanly.', 'Correct.', 'Python does not rewrite recursion to loops.', 'Does not return 0.'],
        difficulty: 1,
      },
      {
        id: 'q1-lr-3',
        lessonId: 'p1-lambda-recursion',
        phaseId: 'phase-1',
        topic: 'Sorting',
        type: 'code_completion',
        question: 'How do you sort `words = ["neural", "ai", "transformer"]` from shortest to longest?',
        options: ['sorted(words, key=lambda w: len(w))', 'sorted(words, reverse=True)', 'words.sort("length")', 'sorted(words, key=0)'],
        correctIndex: 0,
        explanation: 'key=lambda w: len(w) tells sorted() to compare word lengths.',
        wrongOptionExplanations: ['Correct.', 'Sorts alphabetically reversed.', 'Invalid argument.', '0 is not callable.'],
        difficulty: 2,
      },
      {
        id: 'q1-lr-4',
        lessonId: 'p1-lambda-recursion',
        phaseId: 'phase-1',
        topic: 'Recursion',
        type: 'true_false',
        question: 'True or False: Any problem solvable with recursion can also be rewritten using an explicit loop and stack.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Recursion simply uses the language’s call stack implicitly.',
        wrongOptionExplanations: ['Correct.', 'Iteration with a stack is always equivalent.'],
        difficulty: 3,
      },
      {
        id: 'q1-lr-5',
        lessonId: 'p1-lambda-recursion',
        phaseId: 'phase-1',
        topic: 'Lambda Scope',
        type: 'mcq',
        question: 'What does `(lambda a, b=10: a * b)(3)` evaluate to?',
        options: ['13', '30', 'TypeError', '3'],
        correctIndex: 1,
        explanation: 'Lambdas support default arguments just like def functions: 3 * 10 = 30.',
        wrongOptionExplanations: ['Multiplies, does not add.', 'Correct.', 'Valid call.', 'Uses default b=10.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Used in Recommendation System and RAG chunk ranking to sort similarity matches.',
    youtubeResources: [
      ytSearch('yt-p1-lr', 'Python Lambda Functions and Recursion', 'freeCodeCamp', 'Python lambda functions recursion tutorial', 'Covers anonymous functions, sorting keys, and recursive call stacks.', 'Intermediate', '20m', 'Lambda and recursion'),
    ],
    documentationResources: [
      docLink('doc-p1-lr', 'Sorting HOW TO — Key Functions', 'Python.org', 'https://docs.python.org/3/howto/sorting.html', 'documentation', 'Official Python sorting and lambda key guide.'),
    ],
    relatedLessonIds: ['p1-functions', 'p1-exceptions-files'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-exceptions-files',
    phaseId: 'phase-1',
    moduleId: 'p1-m5',
    order: 10,
    title: 'Exception Handling & File Handling',
    description: 'Handle runtime errors gracefully with try/except/finally and read/write text, CSV, and JSON files safely using context managers.',
    difficulty: 'Beginner',
    durationMinutes: 35,
    contentStatus: 'complete',
    subtopics: ['Exception handling', 'try / except / finally', 'File handling', 'with open() & JSON'],
    objectives: [
      'Catch specific exceptions (ValueError, FileNotFoundError, ZeroDivisionError) without swallowing bugs',
      'Use `with open(...)` context managers so files always close automatically',
      'Read and write structured JSON configuration and dataset files',
    ],
    prerequisites: ['Lambda Functions & Recursion'],
    simpleExplanation:
      'Real-world AI apps talk to files, users, and APIs—things will sometimes be missing or malformed. Exception handling (`try`/`except`) lets your program recover smoothly instead of crashing. File handling with `with open(...)` safely reads datasets and saves results to disk.',
    realLifeAnalogy:
      'A `try/except` block is like wearing a seatbelt and airbag: you expect a smooth drive (`try`), but if a sudden pothole appears (`except ValueError`), the car absorbs the impact safely instead of totaling the journey. `with open()` is like an automatic door closer.',
    technicalExplanation:
      'Always catch the narrowest exception class possible (never bare `except:`). Context managers (`with open(path, "r", encoding="utf-8") as f:`) guarantee `f.close()` runs via `__exit__` even if an exception occurs mid-read. The `json` standard library serializes Python dicts/lists directly to `.json` files via `json.dump()` and `json.load()`.',
    vocabulary: [
      { term: 'Exception', definition: 'A runtime error object raised when an operation fails (e.g., FileNotFoundError).' },
      { term: 'Context Manager (`with`)', definition: 'Ensures resources like files or network connections are cleanly closed automatically.' },
      { term: 'Serialization', definition: 'Converting in-memory Python objects (dicts/lists) into storable formats like JSON.' },
    ],
    examples: [
      {
        title: 'Safe JSON loading with fallback',
        explanation: 'Return an empty list if the file does not exist yet.',
        code: `import json\ntry:\n    with open("records.json", "r", encoding="utf-8") as f:\n        data = json.load(f)\nexcept FileNotFoundError:\n    data = []`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import json
from pathlib import Path

def load_config(path: str) -> dict:
    try:
        text = Path(path).read_text(encoding="utf-8")
        return json.loads(text)
    except FileNotFoundError:
        print("Config missing; using defaults.")
        return {"temperature": 0.7}
    except json.JSONDecodeError as err:
        print(f"Corrupt JSON: {err}")
        return {"temperature": 0.7}`,
      lineByLine: [
        { lines: 'Lines 1-2', explanation: 'Import standard-library json and modern pathlib.Path.' },
        { lines: 'Lines 5-7', explanation: 'Attempt to read UTF-8 text and parse it into a Python dictionary.' },
        { lines: 'Lines 8-10', explanation: 'Handle missing file cleanly by returning safe default settings.' },
        { lines: 'Lines 11-13', explanation: 'Handle invalid JSON formatting specifically without hiding unrelated bugs.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Writing bare `except:` that silently ignores everything',
        why: 'Swallows KeyboardInterrupt, typos (NameError), and real bugs, making debugging impossible.',
        fix: 'Catch explicit types like `except (ValueError, KeyError) as e:`.',
      },
      {
        mistake: 'Opening a file with `f = open(...)` and forgetting `f.close()`',
        why: 'Leaks OS file handles and can leave written bytes buffered/unsaved.',
        fix: 'Always use `with open(...) as f:`.',
      },
    ],
    whyItMattersInAI:
      'Loading training datasets (JSONL/CSV), persisting agent checkpoints, and recovering from transient API network errors all depend on clean exception and file handling.',
    summary:
      'Catch specific exceptions with `try`/`except`, use `finally` for cleanup if needed, and always wrap file I/O in `with open(..., encoding="utf-8")`.',
    importantPoints: [
      'Never use bare except:; always name the exception class.',
      'Use "r" to read, "w" to overwrite, and "a" to append.',
      'Specify encoding="utf-8" for cross-platform text safety.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Write safe_divide(a, b) that catches ZeroDivisionError and returns None.', hint: 'Wrap a / b in try/except ZeroDivisionError.', solution: 'def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None' },
      { id: 'ex2', prompt: 'Write a list of 3 lines to "notes.txt" using with open().', hint: 'Use mode "w".', solution: 'with open("notes.txt", "w", encoding="utf-8") as f:\n    f.write("Line 1\\nLine 2\\n")' },
      { id: 'ex3', prompt: 'Parse integer input safely inside try/except ValueError.', hint: 'int(user_text)', solution: 'try:\n    val = int("abc")\nexcept ValueError:\n    val = 0' },
      { id: 'ex4', prompt: 'Raise a ValueError manually if learning_rate <= 0.', hint: 'Use raise ValueError("...").', solution: 'if learning_rate <= 0:\n    raise ValueError("Learning rate must be positive")' },
      { id: 'ex5', prompt: 'Serialize {"epochs": 5} into a JSON string using json.dumps().', hint: 'import json', solution: 'import json\ns = json.dumps({"epochs": 5})' },
    ],
    challenge: {
      id: 'ch-p1-files',
      title: 'Resilient JSONL Parser',
      difficulty: 'Beginner',
      prompt: 'Write `parse_jsonl_lines(lines: list[str]) -> list[dict]` that parses each JSON line with `json.loads` inside `try/except json.JSONDecodeError`, skipping corrupt lines safely.',
      starterCode: `import json

def parse_jsonl_lines(lines: list[str]) -> list[dict]:
    valid = []
    # Parse valid JSON objects and skip bad lines
    return valid
`,
      expectedBehavior: 'Returns parsed dicts for valid lines and ignores malformed JSON lines without crashing.',
      testCases: [{ input: '[\'{"a":1}\', \'bad-json\', \'{"b":2}\']', expected: "[{'a': 1}, {'b': 2}]" }],
      hints: ['try: obj = json.loads(line)', 'except json.JSONDecodeError: continue'],
      lessonId: 'p1-exceptions-files',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-ef-1',
        lessonId: 'p1-exceptions-files',
        phaseId: 'phase-1',
        topic: 'Context Managers',
        type: 'mcq',
        question: 'What is the primary benefit of `with open("data.txt") as f:`?',
        options: ['Makes the file read-only', 'Automatically closes the file even if an error occurs', 'Encrypts the file', 'Compresses the text'],
        correctIndex: 1,
        explanation: 'The `with` statement guarantees cleanup (`f.close()`) when leaving the block.',
        wrongOptionExplanations: ['Mode determines read/write.', 'Correct.', 'Does not encrypt.', 'Does not compress.'],
        difficulty: 1,
      },
      {
        id: 'q1-ef-2',
        lessonId: 'p1-exceptions-files',
        phaseId: 'phase-1',
        topic: 'Exceptions',
        type: 'mcq',
        question: 'Which exception is raised when calling `int("hello")`?',
        options: ['TypeError', 'ValueError', 'KeyError', 'IndexError'],
        correctIndex: 1,
        explanation: 'The type (str) is acceptable for int(), but the value ("hello") cannot be parsed as a base-10 integer.',
        wrongOptionExplanations: ['str is a valid input type to int().', 'Correct.', 'For missing dict keys.', 'For out-of-bounds sequence index.'],
        difficulty: 2,
      },
      {
        id: 'q1-ef-3',
        lessonId: 'p1-exceptions-files',
        phaseId: 'phase-1',
        topic: 'finally',
        type: 'true_false',
        question: 'True or False: Code inside a `finally:` block runs whether an exception occurred or not.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. `finally:` always executes for cleanup tasks.',
        wrongOptionExplanations: ['Correct.', 'finally always executes.'],
        difficulty: 2,
      },
      {
        id: 'q1-ef-4',
        lessonId: 'p1-exceptions-files',
        phaseId: 'phase-1',
        topic: 'File Modes',
        type: 'mcq',
        question: 'Which file mode overwrites an existing file from scratch if it already exists?',
        options: ['"r"', '"a"', '"w"', '"x"'],
        correctIndex: 2,
        explanation: '"w" truncates existing files to zero length before writing; "a" appends to the end.',
        wrongOptionExplanations: ['Read-only.', 'Appends without wiping.', 'Correct.', 'Fails if file exists.'],
        difficulty: 2,
      },
      {
        id: 'q1-ef-5',
        lessonId: 'p1-exceptions-files',
        phaseId: 'phase-1',
        topic: 'JSON',
        type: 'code_completion',
        question: 'Which function converts a JSON-formatted string into a Python dict?',
        options: ['json.dumps()', 'json.loads()', 'json.write()', 'json.parse()'],
        correctIndex: 1,
        explanation: 'json.loads() ("load string") parses a JSON string into Python objects.',
        wrongOptionExplanations: ['dumps serializes Python -> string.', 'Correct.', 'Does not exist.', 'JavaScript uses JSON.parse, Python uses json.loads.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Used in Expense Tracker to persist transactions safely across runs.',
    youtubeResources: [
      ytSearch('yt-p1-ef', 'Python Try/Except and File Objects', 'Corey Schafer', 'Corey Schafer Python try except file objects', 'Comprehensive tutorials on exception handling and context managers.', 'Beginner', '24m', 'Exceptions and file I/O'),
    ],
    documentationResources: [
      docLink('doc-p1-ef', 'Errors and Exceptions — Python Docs', 'Python.org', 'https://docs.python.org/3/tutorial/errors.html', 'documentation', 'Official guide to try/except/finally and raising exceptions.'),
    ],
    relatedLessonIds: ['p1-lambda-recursion', 'p1-oop-classes'],
    skillTags: ['python', 'programming_logic'],
  },
];
