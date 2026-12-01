import { Lesson } from '../types/academy';
import { docLink, ytSearch } from './curriculumHelpers';

export const PHASE1_PART2_LESSONS: Lesson[] = [
  {
    id: 'p1-oop-classes',
    phaseId: 'phase-1',
    moduleId: 'p1-m5',
    order: 11,
    title: 'OOP Foundations: Classes, Objects & Encapsulation',
    description: 'Model real-world entities using classes, __init__ constructors, self, methods, and encapsulation.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: ['Object-oriented programming', 'Classes and objects', 'Encapsulation', '__init__ and self'],
    objectives: [
      'Design a Python class with attributes and methods using __init__ and self',
      'Create multiple independent object instances from one class blueprint',
      'Apply encapsulation to protect internal state with validation and properties',
    ],
    prerequisites: ['Exception Handling & File Handling'],
    simpleExplanation:
      'Object-Oriented Programming (OOP) bundles data (attributes) and behavior (methods) together into clean blueprints called `classes`. Each specific item built from that blueprint is an `object` (instance). Encapsulation means keeping sensitive internal details protected behind clean methods.',
    realLifeAnalogy:
      'A `class` is an architectural blueprint for a house; an `object` is an actual house built from it. You can build 10 houses from the same blueprint, each painted a different color (`self.color`), while wiring stays neatly hidden behind drywall (encapsulation).',
    technicalExplanation:
      'When you call `Agent("Researcher")`, Python allocates an instance and invokes `__init__(self, ...)`, where `self` refers to that specific object. Encapsulation in Python uses single-underscore conventions (`_balance`) or `@property` getters/setters to validate mutations rather than letting external code corrupt state.',
    vocabulary: [
      { term: 'Class', definition: 'A blueprint defining attributes and methods.' },
      { term: 'Instance / Object', definition: 'A concrete entity created from a class.' },
      { term: 'self', definition: 'Explicit first parameter in instance methods referring to the current object.' },
      { term: 'Encapsulation', definition: 'Bundling state and guarding access/validation through controlled methods or properties.' },
    ],
    examples: [
      {
        title: 'Encapsulated Token Wallet Class',
        explanation: 'Prevents negative token balances through controlled spend() method.',
        code: `class TokenBudget:\n    def __init__(self, limit: int):\n        self._remaining = limit\n\n    def consume(self, amount: int) -> bool:\n        if amount > self._remaining:\n            return False\n        self._remaining -= amount\n        return True`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `class NeuralLayer:
    def __init__(self, in_features: int, out_features: int):
        if in_features <= 0 or out_features <= 0:
            raise ValueError("Dimensions must be positive")
        self.in_features = in_features
        self.out_features = out_features
        self._param_count = in_features * out_features + out_features

    def summary(self) -> str:
        return f"Layer({self.in_features} -> {self.out_features}, params={self._param_count})"

dense = NeuralLayer(128, 64)
print(dense.summary())`,
      lineByLine: [
        { lines: 'Line 1', explanation: 'Declares class NeuralLayer using PascalCase.' },
        { lines: 'Lines 2-4', explanation: '__init__ validates dimensions before constructing the object.' },
        { lines: 'Lines 5-7', explanation: 'Stores public attributes and an internal _param_count.' },
        { lines: 'Lines 9-10', explanation: 'Instance method reads self attributes to return a readable summary.' },
        { lines: 'Lines 12-13', explanation: 'Instantiates dense and calls summary().' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting `self` as the first parameter of a method',
        why: 'Calling obj.method() automatically passes obj as the first argument, raising TypeError if self is missing.',
        fix: 'Always write `def method_name(self, ...):`.',
      },
      {
        mistake: 'Using class attributes accidentally for mutable per-object state',
        why: 'Lists defined directly inside `class Foo:` outside `__init__` are shared across every instance.',
        fix: 'Initialize per-object attributes inside `__init__` on `self`.',
      },
    ],
    whyItMattersInAI:
      'Every PyTorch model inherits from `nn.Module` (a class!), every Scikit-learn estimator is a class with `.fit()` and `.predict()`, and every AI agent framework encapsulates memory and tools inside classes.',
    summary:
      'Classes pair data (`self.attr`) with behavior (`def method(self)`). Encapsulation validates changes and hides fragile internals.',
    importantPoints: [
      'Class names use PascalCase (e.g., VectorStore).',
      '__init__ runs automatically when creating an instance.',
      'Use @property or validation methods to enforce invariants.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Create a class `DatasetInfo` with `name` and `rows` attributes and a `describe()` method.', hint: 'Initialize both in __init__.', solution: 'class DatasetInfo:\n    def __init__(self, name, rows):\n        self.name = name\n        self.rows = rows\n    def describe(self):\n        return f"{self.name}: {self.rows} rows"' },
      { id: 'ex2', prompt: 'Add validation in `__init__` raising ValueError if `rows < 0`.', hint: 'Check before assigning self.rows.', solution: 'if rows < 0:\n    raise ValueError("rows cannot be negative")' },
      { id: 'ex3', prompt: 'Instantiate two separate DatasetInfo objects and print both descriptions.', hint: 'd1 = DatasetInfo(...)', solution: 'd1 = DatasetInfo("MNIST", 60000)\nd2 = DatasetInfo("CIFAR", 50000)\nprint(d1.describe(), d2.describe())' },
      { id: 'ex4', prompt: 'Add a `MemoryBuffer` class with `add(msg)` keeping at most `max_len` recent items.', hint: 'Slice self._items = self._items[-self.max_len:]', solution: 'class MemoryBuffer:\n    def __init__(self, max_len=5):\n        self.max_len = max_len\n        self._items = []\n    def add(self, msg):\n        self._items.append(msg)\n        self._items = self._items[-self.max_len:]' },
      { id: 'ex5', prompt: 'Add a `__repr__` method returning `f"DatasetInfo({self.name!r})"` for cleaner debugging.', hint: 'Define def __repr__(self):', solution: 'def __repr__(self):\n    return f"DatasetInfo({self.name!r})"' },
    ],
    challenge: {
      id: 'ch-p1-oop',
      title: 'Encapsulated Study Streak Tracker',
      difficulty: 'Intermediate',
      prompt: 'Implement class `LearnerStreak` with `days: int = 0`, method `log_day()` that increments `days` by 1, and `reset()` that sets `days` back to 0.',
      starterCode: `class LearnerStreak:
    def __init__(self, days: int = 0):
        # Validate days >= 0 and store
        pass
`,
      expectedBehavior: 'Tracks and updates streak days cleanly.',
      testCases: [{ input: 's = LearnerStreak(); s.log_day(); s.log_day()', expected: 's.days == 2' }],
      hints: ['if days < 0: raise ValueError()', 'self.days += 1 inside log_day'],
      lessonId: 'p1-oop-classes',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-oop-1',
        lessonId: 'p1-oop-classes',
        phaseId: 'phase-1',
        topic: 'Constructors',
        type: 'mcq',
        question: 'Which special method runs automatically when you instantiate `Model()`?',
        options: ['__start__', '__init__', '__build__', '__main__'],
        correctIndex: 1,
        explanation: '__init__ initializes the newly created instance.',
        wrongOptionExplanations: ['Not a Python dunder.', 'Correct.', 'Not standard.', 'Used for script entry point.'],
        difficulty: 1,
      },
      {
        id: 'q1-oop-2',
        lessonId: 'p1-oop-classes',
        phaseId: 'phase-1',
        topic: 'self',
        type: 'mcq',
        question: 'What does `self` represent inside an instance method?',
        options: ['The class definition itself', 'The specific object instance calling the method', 'A global dictionary', 'The parent module'],
        correctIndex: 1,
        explanation: 'self points to the individual object instance on which the method was invoked.',
        wrongOptionExplanations: ['cls is used for classmethods.', 'Correct.', 'Not a global dict.', 'Not a module.'],
        difficulty: 1,
      },
      {
        id: 'q1-oop-3',
        lessonId: 'p1-oop-classes',
        phaseId: 'phase-1',
        topic: 'Encapsulation',
        type: 'true_false',
        question: 'True or False: Prefixing an attribute with `_` (like `self._balance`) signals to developers that it is internal, while `@property` can enforce validation.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. Python uses `_` by convention for internal state and `@property` for controlled access.',
        wrongOptionExplanations: ['Correct.', 'Single underscore + property is the Pythonic pattern.'],
        difficulty: 2,
      },
      {
        id: 'q1-oop-4',
        lessonId: 'p1-oop-classes',
        phaseId: 'phase-1',
        topic: 'Shared Class Attributes',
        type: 'debugging',
        question: 'If `tags = []` is placed directly inside `class Note:` instead of `__init__`, what bug happens?',
        options: ['SyntaxError', 'All Note instances share and mutate the exact same tags list', 'tags becomes read-only', 'None of the above'],
        correctIndex: 1,
        explanation: 'Class-level mutable objects are shared by all instances unless initialized per instance in __init__.',
        wrongOptionExplanations: ['Valid syntax, logical bug.', 'Correct.', 'It remains mutable.', 'It causes shared state bugs.'],
        difficulty: 3,
      },
      {
        id: 'q1-oop-5',
        lessonId: 'p1-oop-classes',
        phaseId: 'phase-1',
        topic: 'OOP Design',
        type: 'scenario',
        question: 'You want `account.deposit(-50)` to be rejected. Which OOP principle is this?',
        options: ['Recursion', 'Encapsulation', 'Slicing', 'Vectorization'],
        correctIndex: 1,
        explanation: 'Encapsulation protects object state by gating mutations through validated methods.',
        wrongOptionExplanations: ['Self-calling functions.', 'Correct.', 'Sequence extraction.', 'NumPy array math.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Used in Persistent Expense Tracker to model validated Expense and ExpenseLedger objects.',
    youtubeResources: [
      ytSearch('yt-p1-oop', 'Python OOP Tutorial: Classes and Instances', 'Corey Schafer', 'Corey Schafer Python OOP classes and instances', 'Gold-standard beginner series on Python classes and objects.', 'Intermediate', '16m', 'Classes, objects, encapsulation'),
    ],
    documentationResources: [
      docLink('doc-p1-oop', 'Classes — Python Official Tutorial', 'Python.org', 'https://docs.python.org/3/tutorial/classes.html', 'documentation', 'Official Python OOP reference.'),
    ],
    relatedLessonIds: ['p1-exceptions-files', 'p1-oop-inheritance'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-oop-inheritance',
    phaseId: 'phase-1',
    moduleId: 'p1-m5',
    order: 12,
    title: 'Inheritance & Polymorphism',
    description: 'Extend base classes with inheritance, call parent constructors with super(), and write clean polymorphic interfaces.',
    difficulty: 'Intermediate',
    durationMinutes: 30,
    contentStatus: 'complete',
    subtopics: ['Inheritance', 'Polymorphism', 'super()', 'Method overriding'],
    objectives: [
      'Create specialized child classes that inherit shared logic from a base class',
      'Extend parent initialization cleanly with super().__init__()',
      'Use polymorphism so different models or tools share one consistent `.run()` or `.predict()` interface',
    ],
    prerequisites: ['OOP Foundations: Classes, Objects & Encapsulation'],
    simpleExplanation:
      'Inheritance lets a new class reuse code from an existing parent class instead of rewriting it. Polymorphism means different classes can share the exact same method name (like `.run()` or `.forward()`), so your main program can treat them uniformly.',
    realLifeAnalogy:
      'Every vehicle has `start()` and `stop()`. A `Car` and a `Train` both inherit shared properties from `Vehicle`, yet each implements `move()` differently—the driver simply presses "Go" without worrying about internal engine differences (polymorphism).',
    technicalExplanation:
      'In Python, `class Child(Parent):` establishes an "is-a" relationship. `super()` resolves the parent class via Python’s Method Resolution Order (MRO). Polymorphism relies on duck typing or shared base classes: as long as `ToolA` and `ToolB` both define `execute(input_data)`, an AI agent loop can call `tool.execute(...)` without `if/elif` chains.',
    vocabulary: [
      { term: 'Inheritance', definition: 'Deriving a specialized subclass from a parent base class.' },
      { term: 'super()', definition: 'Calls a method defined on the parent class.' },
      { term: 'Polymorphism', definition: 'Different object types responding to the same method interface in their own way.' },
      { term: 'Method Overriding', definition: 'Redefining a parent method in a child class for specialized behavior.' },
    ],
    examples: [
      {
        title: 'Polymorphic AI Tools',
        explanation: 'Agent loop calls `.run()` on any tool seamlessly.',
        code: `class BaseTool:\n    def run(self, query: str) -> str:\n        raise NotImplementedError\n\nclass CalculatorTool(BaseTool):\n    def run(self, query: str) -> str:\n        return "Calculated result"`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `class BaseModel:
    def __init__(self, name: str):
        self.name = name

    def predict(self, x: float) -> float:
        raise NotImplementedError

class LinearModel(BaseModel):
    def __init__(self, name: str, weight: float):
        super().__init__(name)
        self.weight = weight

    def predict(self, x: float) -> float:
        return x * self.weight

m = LinearModel("lin-1", 2.5)
print(m.name, "->", m.predict(4))`,
      lineByLine: [
        { lines: 'Lines 1-6', explanation: 'Defines abstract BaseModel interface requiring subclasses to implement predict().' },
        { lines: 'Line 8', explanation: 'LinearModel inherits from BaseModel.' },
        { lines: 'Lines 9-11', explanation: 'super().__init__(name) runs parent setup before storing self.weight.' },
        { lines: 'Lines 13-14', explanation: 'Overrides predict() with concrete math.' },
        { lines: 'Lines 16-17', explanation: 'Creates LinearModel and prints lin-1 -> 10.0.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Overriding `__init__` in a subclass and forgetting `super().__init__()`',
        why: 'Parent attributes never get initialized, causing AttributeError later.',
        fix: 'Call `super().__init__(...)` as the first line inside the child `__init__`.',
      },
    ],
    whyItMattersInAI:
      'Every PyTorch network subclasses `nn.Module` (`super().__init__()`) and overrides `forward()`. Every LangChain / Agent tool subclasses `BaseTool` and overrides `_run()`.',
    summary:
      'Inheritance eliminates duplicated base logic, `super()` preserves parent initialization, and polymorphism lets heterogeneous models/tools share one clean interface.',
    importantPoints: [
      'Use inheritance for true "is-a" relationships; use composition ("has-a") otherwise.',
      'Always call super().__init__() when overriding __init__.',
      'Polymorphism removes brittle if/elif type checks.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Create `BaseRetriever` with `retrieve(q)` and subclass `KeywordRetriever`.', hint: 'Override retrieve(self, q).', solution: 'class BaseRetriever:\n    def retrieve(self, q): return []\nclass KeywordRetriever(BaseRetriever):\n    def retrieve(self, q): return [f"match:{q}"]' },
      { id: 'ex2', prompt: 'Call `super().__init__(name)` inside a child class constructor.', hint: 'Pass name up to parent.', solution: 'class Child(Parent):\n    def __init__(self, name, extra):\n        super().__init__(name)\n        self.extra = extra' },
      { id: 'ex3', prompt: 'Write a loop calling `.predict(10)` on a list containing two different model subclasses.', hint: 'Polymorphic iteration.', solution: 'for model in [m1, m2]:\n    print(model.predict(10))' },
      { id: 'ex4', prompt: 'Check `isinstance(m, BaseModel)` in Python.', hint: 'Returns True for subclasses too.', solution: 'print(isinstance(m, BaseModel))' },
      { id: 'ex5', prompt: 'Use `NotImplementedError` in a base class method to force subclasses to override it.', hint: 'raise NotImplementedError', solution: 'def forward(self, x):\n    raise NotImplementedError' },
    ],
    challenge: {
      id: 'ch-p1-inherit',
      title: 'Polymorphic Embedding Providers',
      difficulty: 'Intermediate',
      prompt: 'Create `BaseEmbedder` with `dim` in `__init__` and `MockEmbedder(BaseEmbedder)` calling `super().__init__(dim)` and implementing `embed(text: str) -> list[float]` returning `[float(len(text))] * self.dim`.',
      starterCode: `class BaseEmbedder:
    def __init__(self, dim: int):
        self.dim = dim

class MockEmbedder(BaseEmbedder):
    # Call super().__init__ and implement embed(text)
    pass
`,
      expectedBehavior: 'MockEmbedder produces vectors of length dim.',
      testCases: [{ input: 'MockEmbedder(3).embed("hi")', expected: '[2.0, 2.0, 2.0]' }],
      hints: ['super().__init__(dim)', 'return [float(len(text))] * self.dim'],
      lessonId: 'p1-oop-inheritance',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-inh-1',
        lessonId: 'p1-oop-inheritance',
        phaseId: 'phase-1',
        topic: 'super()',
        type: 'mcq',
        question: 'Why do PyTorch classes write `super().__init__()` inside `__init__`?',
        options: ['To speed up the GPU', 'To run nn.Module’s parent setup before adding layers', 'To delete old weights', 'It is optional decoration'],
        correctIndex: 1,
        explanation: 'Without super().__init__(), nn.Module cannot register parameters or submodules.',
        wrongOptionExplanations: ['Not about GPU speed.', 'Correct.', 'Does not delete weights.', 'Skipping it crashes PyTorch modules.'],
        difficulty: 2,
      },
      {
        id: 'q1-inh-2',
        lessonId: 'p1-oop-inheritance',
        phaseId: 'phase-1',
        topic: 'Polymorphism',
        type: 'mcq',
        question: 'What enables `for tool in tools: tool.run(q)` to work when `tools` contains SearchTool and MathTool?',
        options: ['Recursion', 'Polymorphism', 'Slicing', 'Virtual environments'],
        correctIndex: 1,
        explanation: 'Both classes share the `.run(q)` interface, allowing uniform handling.',
        wrongOptionExplanations: ['Not recursion.', 'Correct.', 'Not slicing.', 'Not venv.'],
        difficulty: 1,
      },
      {
        id: 'q1-inh-3',
        lessonId: 'p1-oop-inheritance',
        phaseId: 'phase-1',
        topic: 'isinstance',
        type: 'true_false',
        question: 'True or False: `isinstance(child_obj, ParentClass)` evaluates to True.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. A subclass instance is also an instance of its ancestor classes.',
        wrongOptionExplanations: ['Correct.', 'isinstance respects inheritance hierarchies.'],
        difficulty: 2,
      },
      {
        id: 'q1-inh-4',
        lessonId: 'p1-oop-inheritance',
        phaseId: 'phase-1',
        topic: 'Overriding',
        type: 'code_completion',
        question: 'What happens when a child class defines a method with the same name as its parent?',
        options: ['SyntaxError', 'The child method overrides the parent method on child instances', 'Both run automatically', 'The parent method wins'],
        correctIndex: 1,
        explanation: 'Python resolves methods from child to parent (MRO), so the child’s override takes precedence.',
        wrongOptionExplanations: ['Completely legal and fundamental to OOP.', 'Correct.', 'Parent only runs if explicitly called via super().', 'Child overrides parent.'],
        difficulty: 2,
      },
      {
        id: 'q1-inh-5',
        lessonId: 'p1-oop-inheritance',
        phaseId: 'phase-1',
        topic: 'Abstract Methods',
        type: 'mcq',
        question: 'Which exception is idiomatic in Python base classes to mark a method that subclasses must implement?',
        options: ['ValueError', 'NotImplementedError', 'KeyError', 'ImportError'],
        correctIndex: 1,
        explanation: 'Raising NotImplementedError signals that subclasses are expected to override the method.',
        wrongOptionExplanations: ['For invalid values.', 'Correct.', 'For missing dict keys.', 'For missing packages.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Prepares you directly for PyTorch `nn.Module` subclasses in Phase 3.',
    youtubeResources: [
      ytSearch('yt-p1-inh', 'Python OOP Inheritance and Subclasses', 'Corey Schafer', 'Corey Schafer Python OOP inheritance subclasses', 'Clear guide to inheritance, super(), and method overriding.', 'Intermediate', '20m', 'Inheritance and polymorphism'),
    ],
    documentationResources: [
      docLink('doc-p1-inh', 'Inheritance — Python Docs', 'Python.org', 'https://docs.python.org/3/tutorial/classes.html#inheritance', 'documentation', 'Official Python documentation on inheritance and super().'),
    ],
    relatedLessonIds: ['p1-oop-classes', 'p1-modules-venv'],
    skillTags: ['python', 'programming_logic'],
  },
  {
    id: 'p1-modules-venv',
    phaseId: 'phase-1',
    moduleId: 'p1-m6',
    order: 13,
    title: 'Modules, Packages, Virtual Environments & pip',
    description: 'Organize multi-file codebases with modules/packages, isolate project dependencies with venv, and manage packages using pip.',
    difficulty: 'Beginner',
    durationMinutes: 30,
    contentStatus: 'complete',
    subtopics: ['Modules', 'Packages', 'Virtual environments', 'pip', 'requirements.txt'],
    objectives: [
      'Import functions across files cleanly using import and from ... import ...',
      'Create and activate an isolated Python virtual environment (venv)',
      'Install and freeze packages with pip and requirements.txt',
    ],
    prerequisites: ['Inheritance & Polymorphism'],
    simpleExplanation:
      'A `module` is simply any `.py` file whose functions you import into another file. A `package` is a folder of modules. A `virtual environment` (`venv`) is an isolated workspace folder so Project A can use NumPy 1.x while Project B uses NumPy 2.x without breaking each other—managed via `pip`.',
    realLifeAnalogy:
      'Think of a virtual environment like separate clean laboratory benches for each experiment. Instead of dumping every chemical onto one shared kitchen counter (global Python), each project gets its own sealed bench (`venv`) with exact ingredient versions (`requirements.txt`).',
    technicalExplanation:
      'Running `python3 -m venv .venv` creates an isolated Python binary and `site-packages` folder. Once activated (`source .venv/bin/activate` on macOS/Linux, `.venv\\Scripts\\activate` on Windows), `pip install <pkg>` installs libraries only into `.venv`. Guard executable blocks in reusable modules with `if __name__ == "__main__":` so importing them does not trigger side effects.',
    vocabulary: [
      { term: 'Module', definition: 'A single .py file that can be imported into other scripts.' },
      { term: 'Package', definition: 'A directory containing Python modules (typically with __init__.py).' },
      { term: 'venv', definition: 'Python’s built-in tool for isolated project environments.' },
      { term: 'pip', definition: 'The standard Python package installer pulling from PyPI.' },
    ],
    examples: [
      {
        title: 'Creating and using a virtual environment',
        explanation: 'Standard terminal workflow for every new AI repo.',
        code: `python3 -m venv .venv\nsource .venv/bin/activate\npip install numpy pandas\npip freeze > requirements.txt`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `# metrics_utils.py
import math

def rmse(errors: list[float]) -> float:
    return math.sqrt(sum(e ** 2 for e in errors) / len(errors))

if __name__ == "__main__":
    print("Self-test RMSE:", rmse([1.0, -1.0]))`,
      lineByLine: [
        { lines: 'Line 2', explanation: 'Imports standard-library math module.' },
        { lines: 'Lines 4-5', explanation: 'Reusable function exported when other files import metrics_utils.' },
        { lines: 'Lines 7-8', explanation: 'Only runs when executed directly, NOT when imported by another file.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Installing all packages globally without a venv',
        why: 'Version conflicts between PyTorch, TensorFlow, or FastAPI projects quickly break your environment.',
        fix: 'Create a dedicated `.venv` for every project.',
      },
      {
        mistake: 'Naming your own file `random.py` or `json.py`',
        why: 'Python imports your local file instead of the standard library, causing mysterious AttributeErrors.',
        fix: 'Never shadow standard library or third-party module names.',
      },
    ],
    whyItMattersInAI:
      'AI projects depend on tightly matched CUDA, PyTorch, Transformers, and Pydantic versions. Clean virtual environments and `requirements.txt` make your AI apps reproducible on any server.',
    summary:
      'Split large code into modules/packages, guard script entry points with `if __name__ == "__main__":`, and isolate every project with `venv` + `pip`.',
    importantPoints: [
      'Always activate .venv before running pip install.',
      'Commit requirements.txt (never commit the .venv folder itself) to Git.',
      'Use if __name__ == "__main__": in reusable modules.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Write the terminal command to create a virtual environment named `.venv`.', hint: 'Use -m venv.', solution: 'python3 -m venv .venv' },
      { id: 'ex2', prompt: 'Import only `sqrt` from the `math` module and compute `sqrt(81)`.', hint: 'from math import sqrt', solution: 'from math import sqrt\nprint(sqrt(81))' },
      { id: 'ex3', prompt: 'Save all installed packages in the active venv into `requirements.txt`.', hint: 'Use pip freeze.', solution: 'pip freeze > requirements.txt' },
      { id: 'ex4', prompt: 'Install all packages listed in `requirements.txt`.', hint: 'Use -r flag.', solution: 'pip install -r requirements.txt' },
      { id: 'ex5', prompt: 'Add an entry-point guard so `main()` only runs when the file is executed directly.', hint: 'Check __name__.', solution: 'if __name__ == "__main__":\n    main()' },
    ],
    challenge: {
      id: 'ch-p1-mod',
      title: 'Safe Module Design',
      difficulty: 'Beginner',
      prompt: 'Write a clean `normalize_text(s: str) -> str` helper that uses `re.sub` (from Python’s `re` module) to collapse multiple spaces into one and strip edges.',
      starterCode: `import re

def normalize_text(s: str) -> str:
    # Collapse whitespace using re.sub(r"\\s+", " ", s).strip()
    pass
`,
      expectedBehavior: 'Imports re cleanly and normalizes irregular whitespace.',
      testCases: [{ input: '"  hello   world \\n ai "', expected: '"hello world ai"' }],
      hints: ['re.sub(r"\\s+", " ", s).strip()'],
      lessonId: 'p1-modules-venv',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-mv-1',
        lessonId: 'p1-modules-venv',
        phaseId: 'phase-1',
        topic: 'Virtual Environments',
        type: 'mcq',
        question: 'Why should you use a virtual environment (`venv`) for each Python AI project?',
        options: ['It doubles CPU speed', 'It isolates project package versions so projects do not conflict', 'It replaces Git', 'It compiles Python to C++'],
        correctIndex: 1,
        explanation: 'Virtual environments keep each project’s dependencies separate and reproducible.',
        wrongOptionExplanations: ['No speed effect.', 'Correct.', 'Git handles version control.', 'Does not compile to C++.'],
        difficulty: 1,
      },
      {
        id: 'q1-mv-2',
        lessonId: 'p1-modules-venv',
        phaseId: 'phase-1',
        topic: 'pip',
        type: 'code_completion',
        question: 'Which command installs dependencies listed in `requirements.txt`?',
        options: ['pip load requirements.txt', 'pip install -r requirements.txt', 'python3 requirements.txt', 'pip freeze requirements.txt'],
        correctIndex: 1,
        explanation: 'pip install -r reads every package requirement line from the specified file.',
        wrongOptionExplanations: ['Invalid subcommand.', 'Correct.', 'Cannot execute txt as Python.', 'freeze outputs installed packages.'],
        difficulty: 1,
      },
      {
        id: 'q1-mv-3',
        lessonId: 'p1-modules-venv',
        phaseId: 'phase-1',
        topic: '__main__',
        type: 'true_false',
        question: 'True or False: Code inside `if __name__ == "__main__":` runs when the file is imported by another module.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. When imported, `__name__` is the module’s name rather than `"__main__"`.',
        wrongOptionExplanations: ['Only runs when executed directly.', 'Correct.'],
        difficulty: 2,
      },
      {
        id: 'q1-mv-4',
        lessonId: 'p1-modules-venv',
        phaseId: 'phase-1',
        topic: 'Shadowing',
        type: 'debugging',
        question: 'You named your test file `json.py` and ran `import json; json.loads("{}")`, getting `AttributeError`. Why?',
        options: ['Python removed json', 'Your file json.py shadowed the built-in json module', 'json.loads is misspelled', 'pip is missing'],
        correctIndex: 1,
        explanation: 'Python checks the current directory first and imported your own json.py instead of the standard library.',
        wrongOptionExplanations: ['json is built-in.', 'Correct.', 'Spelling is valid.', 'json needs no pip install.'],
        difficulty: 3,
      },
      {
        id: 'q1-mv-5',
        lessonId: 'p1-modules-venv',
        phaseId: 'phase-1',
        topic: 'Git Hygiene',
        type: 'mcq',
        question: 'Should you commit the `.venv/` directory to GitHub?',
        options: ['Yes, always', 'No—ignore .venv/ in .gitignore and commit requirements.txt instead', 'Only on Windows', 'Only if under 1GB'],
        correctIndex: 1,
        explanation: '.venv contains thousands of OS-specific binaries; requirements.txt lets teammates rebuild it cleanly.',
        wrongOptionExplanations: ['Bloats repo and breaks across OSes.', 'Correct.', 'Never commit OS-specific venvs.', 'Still bad practice.'],
        difficulty: 2,
      },
    ],
    projectApplication: 'Used in every Phase 2–8 repository to keep dependencies clean and deployable.',
    youtubeResources: [
      ytSearch('yt-p1-mv', 'Python Virtual Environments & pip Tutorial', 'Corey Schafer', 'Corey Schafer Python venv pip tutorial', 'Practical guide to venv, pip, and requirements.txt.', 'Beginner', '18m', 'Environments and packages'),
    ],
    documentationResources: [
      docLink('doc-p1-mv', 'Virtual Environments and Packages', 'Python.org', 'https://docs.python.org/3/tutorial/venv.html', 'documentation', 'Official Python guide to venv and pip.'),
    ],
    relatedLessonIds: ['p1-oop-inheritance', 'p1-numpy-arrays'],
    skillTags: ['python', 'deployment'],
  },
  {
    id: 'p1-numpy-arrays',
    phaseId: 'phase-1',
    moduleId: 'p1-m6',
    order: 14,
    title: 'NumPy: Vectors, Matrices & Vectorization',
    description: 'Perform fast numerical computing with NumPy ndarrays, shapes, broadcasting, dot products, and vectorized math.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: ['NumPy', 'ndarrays & shapes', 'Vectorized operations', 'Broadcasting & dot product'],
    objectives: [
      'Create 1D vectors and 2D matrices with NumPy and inspect .shape and .dtype',
      'Replace slow Python loops with vectorized NumPy operations',
      'Compute dot products and matrix multiplications with @ or np.dot',
    ],
    prerequisites: ['Modules, Packages, Virtual Environments & pip'],
    simpleExplanation:
      'Python lists are flexible, but doing math on 1 million numbers in a Python `for` loop is slow. `NumPy` stores numbers in tight, contiguous memory blocks (`ndarray`) and runs math in compiled C code—often 50x to 100x faster—with clean matrix syntax.',
    realLifeAnalogy:
      'Think of a Python loop like hand-delivering 1,000 letters one house at a time. NumPy vectorization is like loading all 1,000 numbers onto a high-speed bullet train that arrives at once.',
    technicalExplanation:
      'A `numpy.ndarray` holds elements of a single uniform `dtype` (e.g., `float32`, `int64`). Broadcasting lets NumPy pair arrays of compatible shapes (such as adding a `(3,)` bias vector to every row of a `(32, 3)` batch matrix) without copying data. Matrix multiplication `A @ B` requires inner dimensions to match: `(m, k) @ (k, n) -> (m, n)`.',
    vocabulary: [
      { term: 'ndarray', definition: 'NumPy’s N-dimensional homogeneous numerical array.' },
      { term: 'Vectorization', definition: 'Applying operations to entire arrays at once instead of explicit Python loops.' },
      { term: 'Broadcasting', definition: 'Automatic alignment of smaller arrays across larger ones during elementwise math.' },
      { term: 'Dot Product (@)', definition: 'Weighted sum of aligned elements; the core math operation inside every neuron and attention layer.' },
    ],
    examples: [
      {
        title: 'Computing a single neuron layer in NumPy',
        explanation: 'Inputs X @ Weights W + bias b.',
        code: `import numpy as np\nX = np.array([[1.0, 2.0], [3.0, 4.0]])  # (2, 2)\nW = np.array([[0.5], [-0.5]])         # (2, 1)\nb = np.array([0.1])                   # (1,)\noutput = X @ W + b\nprint(output.shape)  # (2, 1)`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import numpy as np

scores = np.array([72, 85, 91, 64, 88], dtype=np.float32)
mean_val = scores.mean()
std_val = scores.std()
z_scores = (scores - mean_val) / std_val

print("Shape:", scores.shape)
print("Mean:", round(float(mean_val), 2))
print("Normalized:", np.round(z_scores, 2))`,
      lineByLine: [
        { lines: 'Line 1', explanation: 'Conventional import alias `np` used across the entire AI ecosystem.' },
        { lines: 'Line 3', explanation: 'Creates a 1D float32 array of 5 exam scores.' },
        { lines: 'Lines 4-6', explanation: 'Vectorized Z-score standardization applied across all elements at once—no loop needed.' },
        { lines: 'Lines 8-10', explanation: 'Prints array shape (5,), mean, and standardized scores.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Confusing `*` (elementwise multiplication) with `@` (matrix multiplication)',
        why: '`A * B` multiplies matching cells individually; `A @ B` performs true linear-algebra dot products.',
        fix: 'Always use `@` or `np.matmul(A, B)` for matrix products.',
      },
      {
        mistake: 'Shape mismatch `(3, 2) @ (3, 2)`',
        why: 'Inner dimensions (2 vs 3) do not match.',
        fix: 'Transpose the second matrix (`B.T`) so `(3, 2) @ (2, 3)` works.',
      },
    ],
    whyItMattersInAI:
      'PyTorch tensors and TensorFlow tensors intentionally mirror NumPy’s API (`shape`, `dtype`, slicing, `@`, broadcasting). If you master NumPy, deep learning code immediately clicks.',
    summary:
      'NumPy delivers fast, vectorized multi-dimensional array math, broadcasting, and matrix multiplication (`@`) that form the backbone of ML and DL.',
    importantPoints: [
      'Inspect array dimensions anytime with arr.shape and arr.dtype.',
      '* is elementwise; @ is matrix multiplication.',
      'Avoid Python loops over NumPy elements whenever vectorized math works.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Create a 2x3 matrix of zeros using `np.zeros`.', hint: 'Pass shape tuple (2, 3).', solution: 'import numpy as np\nz = np.zeros((2, 3))' },
      { id: 'ex2', prompt: 'Compute the dot product of vectors a = [1, 2, 3] and b = [4, 5, 6].', hint: 'a @ b', solution: 'a = np.array([1, 2, 3])\nb = np.array([4, 5, 6])\nprint(a @ b)  # 32' },
      { id: 'ex3', prompt: 'Filter `arr = np.array([10, 55, 80, 30])` to keep only values > 40.', hint: 'Boolean masking: arr[arr > 40]', solution: 'print(arr[arr > 40])' },
      { id: 'ex4', prompt: 'Reshape `np.arange(12)` into a (3, 4) matrix.', hint: '.reshape(3, 4)', solution: 'm = np.arange(12).reshape(3, 4)' },
      { id: 'ex5', prompt: 'Compute column-wise averages of a (4, 3) matrix using `axis=0`.', hint: 'm.mean(axis=0)', solution: 'col_means = m.mean(axis=0)' },
    ],
    challenge: {
      id: 'ch-p1-numpy',
      title: 'Cosine Similarity in Pure NumPy',
      difficulty: 'Intermediate',
      prompt: 'Write `cosine_sim(a: np.ndarray, b: np.ndarray) -> float` computing `(a @ b) / (np.linalg.norm(a) * np.linalg.norm(b))`. Return 0.0 if either norm is 0.',
      starterCode: `import numpy as np

def cosine_sim(a: np.ndarray, b: np.ndarray) -> float:
    # Compute cosine similarity safely
    pass
`,
      expectedBehavior: 'Returns 1.0 for identical direction vectors and 0.0 for orthogonal vectors.',
      testCases: [
        { input: 'a=[1,0], b=[1,0]', expected: '1.0' },
        { input: 'a=[1,0], b=[0,1]', expected: '0.0' },
      ],
      hints: ['denom = np.linalg.norm(a) * np.linalg.norm(b)', 'if denom == 0: return 0.0'],
      lessonId: 'p1-numpy-arrays',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-np-1',
        lessonId: 'p1-numpy-arrays',
        phaseId: 'phase-1',
        topic: 'Matrix Multiplication',
        type: 'mcq',
        question: 'If matrix A has shape (4, 3) and matrix B has shape (3, 5), what is the shape of `A @ B`?',
        options: ['(3, 3)', '(4, 5)', '(5, 4)', 'ShapeError'],
        correctIndex: 1,
        explanation: '(4, 3) @ (3, 5) collapses the matching inner 3s and produces (4, 5).',
        wrongOptionExplanations: ['Outer dimensions determine output.', 'Correct.', 'Order matters: rows from A, cols from B.', 'Inner dimensions match (3 == 3).'],
        difficulty: 2,
      },
      {
        id: 'q1-np-2',
        lessonId: 'p1-numpy-arrays',
        phaseId: 'phase-1',
        topic: 'Operators',
        type: 'mcq',
        question: 'In NumPy, what does `A * B` compute when A and B are both (2, 2) arrays?',
        options: ['Matrix product', 'Elementwise multiplication', 'Cross product', 'Concatenation'],
        correctIndex: 1,
        explanation: '* multiplies matching coordinates element by element; @ computes matrix multiplication.',
        wrongOptionExplanations: ['@ computes matrix product.', 'Correct.', 'np.cross computes cross product.', 'np.concatenate joins arrays.'],
        difficulty: 2,
      },
      {
        id: 'q1-np-3',
        lessonId: 'p1-numpy-arrays',
        phaseId: 'phase-1',
        topic: 'Broadcasting',
        type: 'true_false',
        question: 'True or False: Adding a 1D array of shape (3,) to a 2D array of shape (10, 3) automatically adds the 3 values to every row.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True. NumPy broadcasts the (3,) vector across all 10 rows efficiently.',
        wrongOptionExplanations: ['Correct.', 'Trailing dimensions match (3 == 3), so broadcasting succeeds.'],
        difficulty: 2,
      },
      {
        id: 'q1-np-4',
        lessonId: 'p1-numpy-arrays',
        phaseId: 'phase-1',
        topic: 'Boolean Indexing',
        type: 'code_completion',
        question: 'Given `x = np.array([-2, 3, -1, 5])`, what does `x[x > 0]` return?',
        options: ['[False, True, False, True]', '[3, 5]', '[1, 3]', '2'],
        correctIndex: 1,
        explanation: 'x > 0 creates a boolean mask, and indexing with it extracts [3, 5].',
        wrongOptionExplanations: ['That is x > 0 alone.', 'Correct.', 'Returns values, not indices.', 'Not a count.'],
        difficulty: 2,
      },
      {
        id: 'q1-np-5',
        lessonId: 'p1-numpy-arrays',
        phaseId: 'phase-1',
        topic: 'Axis',
        type: 'mcq',
        question: 'For a 2D table of shape (100, 4) where rows are samples and columns are features, which computes each feature’s mean?',
        options: ['data.mean(axis=0)', 'data.mean(axis=1)', 'data.mean()', 'data.shape[0]'],
        correctIndex: 0,
        explanation: 'axis=0 collapses across the 100 rows, leaving 4 column averages.',
        wrongOptionExplanations: ['Correct.', 'axis=1 averages across columns per row.', 'Returns one scalar for everything.', 'Returns 100.'],
        difficulty: 3,
      },
    ],
    projectApplication: 'Powers vector similarity in Recommendation System and pure-NumPy Neural Network from Scratch.',
    youtubeResources: [
      ytSearch('yt-p1-np', 'Complete Python NumPy Tutorial', 'freeCodeCamp', 'freeCodeCamp NumPy tutorial for beginners', 'Full walkthrough of NumPy arrays, broadcasting, and linear algebra.', 'Intermediate', '58m', 'NumPy arrays and math'),
    ],
    documentationResources: [
      docLink('doc-p1-np', 'NumPy: The Absolute Basics for Beginners', 'NumPy.org', 'https://numpy.org/doc/stable/user/absolute_beginners.html', 'documentation', 'Official NumPy beginner handbook.'),
    ],
    relatedLessonIds: ['p1-modules-venv', 'p1-pandas-matplotlib'],
    skillTags: ['python', 'data_analysis', 'mathematics'],
  },
  {
    id: 'p1-pandas-matplotlib',
    phaseId: 'phase-1',
    moduleId: 'p1-m6',
    order: 15,
    title: 'Pandas, Data Visualization & Matplotlib',
    description: 'Inspect, filter, clean, and aggregate tabular datasets with Pandas DataFrames and plot insights with Matplotlib.',
    difficulty: 'Intermediate',
    durationMinutes: 40,
    contentStatus: 'complete',
    subtopics: ['Pandas', 'DataFrames & Series', 'Data visualization', 'Matplotlib', 'Python mini-projects'],
    objectives: [
      'Load and explore tabular datasets using DataFrame .head(), .info(), and .describe()',
      'Filter rows, handle missing values (.fillna/.dropna), and aggregate groups (.groupby)',
      'Plot line charts, bar charts, and histograms using Matplotlib',
    ],
    prerequisites: ['NumPy: Vectors, Matrices & Vectorization'],
    simpleExplanation:
      '`Pandas` is like programmable Excel inside Python—it stores tables (`DataFrame`) with named columns and lets you clean, filter, and summarize millions of rows in milliseconds. `Matplotlib` turns those numbers into visual plots so patterns and bugs jump right out.',
    realLifeAnalogy:
      'If NumPy is a raw calculator grid, Pandas is a smart spreadsheet with column headers (`"price"`, `"bedrooms"`) and instant pivot tables, while Matplotlib is your presentation chart-maker.',
    technicalExplanation:
      'A Pandas `DataFrame` maps column names to `Series` (1D labeled NumPy-backed arrays). Operations like `df[df["score"] > 80]` filter rows cleanly without loops, while `df.groupby("category")["amount"].sum()` aggregates across categories. Always visualize training loss curves and feature distributions with `matplotlib.pyplot` (`plt.plot`, `plt.hist`, `plt.xlabel`, `plt.savefig`).',
    vocabulary: [
      { term: 'DataFrame', definition: '2D labeled table of rows and named columns in Pandas.' },
      { term: 'Series', definition: 'A single column (1D labeled array) inside a DataFrame.' },
      { term: 'groupby()', definition: 'Splits rows by category, applies an aggregation (mean, sum, count), and combines results.' },
    ],
    examples: [
      {
        title: 'Cleaning and summarizing a DataFrame',
        explanation: 'Fill missing values and group by category.',
        code: `import pandas as pd\ndf = pd.DataFrame({"dept": ["ML", "ML", "Ops"], "hours": [4, None, 3]})\ndf["hours"] = df["hours"].fillna(df["hours"].median())\nprint(df.groupby("dept")["hours"].sum())`,
      },
    ],
    codeExample: {
      language: 'python',
      code: `import pandas as pd
import matplotlib.pyplot as plt

metrics = pd.DataFrame({
    "epoch": [1, 2, 3, 4],
    "loss": [0.85, 0.52, 0.31, 0.19],
})

print(metrics.describe())
plt.plot(metrics["epoch"], metrics["loss"], marker="o")
plt.title("Training Loss Curve")
plt.xlabel("Epoch")
plt.ylabel("Loss")
plt.savefig("loss_curve.png")`,
      lineByLine: [
        { lines: 'Lines 1-2', explanation: 'Standard import aliases pd and plt.' },
        { lines: 'Lines 4-7', explanation: 'Creates a tabular DataFrame of epoch numbers and training loss.' },
        { lines: 'Line 9', explanation: 'Prints count, mean, min, quartiles, and max for numeric columns.' },
        { lines: 'Lines 10-14', explanation: 'Plots epoch vs loss, adds labels, and saves chart to PNG.' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Combining Pandas conditions with `and` instead of `&` with parentheses',
        why: '`df[df["a"] > 1 and df["b"] < 5]` raises ValueError.',
        fix: 'Write `df[(df["a"] > 1) & (df["b"] < 5)]` with parentheses around each condition.',
      },
      {
        mistake: 'Forgetting `inplace=False` default on `.fillna()` / `.dropna()`',
        why: '`df.dropna()` alone returns a cleaned copy and leaves `df` untouched.',
        fix: 'Reassign `df = df.dropna()`.',
      },
    ],
    whyItMattersInAI:
      '80% of real-world ML engineering is inspecting messy CSVs/Parquet files, catching missing values, checking class balance, and plotting loss/accuracy curves.',
    summary:
      'Pandas powers fast tabular data exploration and cleaning (`DataFrame`, `groupby`, `fillna`), while Matplotlib visualizes distributions and model training curves.',
    importantPoints: [
      'Always run df.info() and df.isna().sum() on new datasets.',
      'Use & and | with parentheses when combining DataFrame filters.',
      'Always label chart axes and titles clearly in Matplotlib.',
    ],
    practiceExercises: [
      { id: 'ex1', prompt: 'Load `"students.csv"` into a DataFrame `df` and view the first 5 rows.', hint: 'pd.read_csv & .head()', solution: 'df = pd.read_csv("students.csv")\nprint(df.head())' },
      { id: 'ex2', prompt: 'Filter `df` to keep only rows where `score >= 85` and `attempts <= 2`.', hint: 'Use & and parentheses.', solution: 'top = df[(df["score"] >= 85) & (df["attempts"] <= 2)]' },
      { id: 'ex3', prompt: 'Count missing values per column in `df`.', hint: 'df.isna().sum()', solution: 'print(df.isna().sum())' },
      { id: 'ex4', prompt: 'Compute average `"price"` per `"city"` using groupby.', hint: 'df.groupby("city")["price"].mean()', solution: 'avg_price = df.groupby("city")["price"].mean()' },
      { id: 'ex5', prompt: 'Create a bar chart of categories vs totals with Matplotlib.', hint: 'plt.bar(categories, totals)', solution: 'plt.bar(categories, totals)\nplt.title("Spend")\nplt.show()' },
    ],
    challenge: {
      id: 'ch-p1-pandas',
      title: 'Tabular Dataset Cleaner & Aggregator',
      difficulty: 'Intermediate',
      prompt: 'Write `summarize_scores(rows: list[dict]) -> dict` using Pandas: drop rows where `"score"` is None, and return a dict mapping each `"track"` to its mean `"score"` rounded to 2 decimals.',
      starterCode: `import pandas as pd

def summarize_scores(rows: list[dict]) -> dict:
    df = pd.DataFrame(rows)
    # Drop missing score rows and return track -> mean score dict
    pass
`,
      expectedBehavior: 'Ignores missing scores and computes per-track mean cleanly.',
      testCases: [{ input: '[{"track":"py","score":80},{"track":"py","score":90},{"track":"ml","score":None}]', expected: "{'py': 85.0}" }],
      hints: ['df = df.dropna(subset=["score"])', 'df.groupby("track")["score"].mean().round(2).to_dict()'],
      lessonId: 'p1-pandas-matplotlib',
      phaseId: 'phase-1',
    },
    quiz: [
      {
        id: 'q1-pm-1',
        lessonId: 'p1-pandas-matplotlib',
        phaseId: 'phase-1',
        topic: 'Filtering',
        type: 'debugging',
        question: 'Why does `df[df["age"] > 18 and df["active"] == True]` raise ValueError?',
        options: ['Pandas does not support filtering', 'Must use `&` with parentheses around each Series comparison', 'True must be lowercase', 'age must be a float'],
        correctIndex: 1,
        explanation: 'Python’s `and` expects a single boolean, whereas Pandas Series comparisons produce arrays of booleans needing bitwise `&`.',
        wrongOptionExplanations: ['Pandas supports rich boolean filtering.', 'Correct.', 'Python uses True.', 'Works on ints.'],
        difficulty: 2,
      },
      {
        id: 'q1-pm-2',
        lessonId: 'p1-pandas-matplotlib',
        phaseId: 'phase-1',
        topic: 'DataFrames',
        type: 'mcq',
        question: 'Which method shows column names, non-null counts, and data types of a DataFrame?',
        options: ['df.head()', 'df.info()', 'df.tail()', 'df.plot()'],
        correctIndex: 1,
        explanation: 'df.info() prints schema, non-null counts, dtypes, and memory usage.',
        wrongOptionExplanations: ['Shows first 5 rows.', 'Correct.', 'Shows last 5 rows.', 'Creates a chart.'],
        difficulty: 1,
      },
      {
        id: 'q1-pm-3',
        lessonId: 'p1-pandas-matplotlib',
        phaseId: 'phase-1',
        topic: 'Missing Data',
        type: 'true_false',
        question: 'True or False: Calling `df.dropna()` without reassignment modifies `df` permanently by default.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False. dropna() returns a new DataFrame unless assigned (`df = df.dropna()`).',
        wrongOptionExplanations: ['Returns a copy by default.', 'Correct.'],
        difficulty: 2,
      },
      {
        id: 'q1-pm-4',
        lessonId: 'p1-pandas-matplotlib',
        phaseId: 'phase-1',
        topic: 'Aggregation',
        type: 'code_completion',
        question: 'Which computes the total sales per region in DataFrame `df`?',
        options: ['df.groupby("region")["sales"].sum()', 'df.sum("region")', 'df.filter("region").sales', 'df.sort_values("region")'],
        correctIndex: 0,
        explanation: 'groupby("region") splits rows by region and sums the sales column.',
        wrongOptionExplanations: ['Correct.', 'Invalid usage.', 'Not how groupby works.', 'Only sorts rows.'],
        difficulty: 2,
      },
      {
        id: 'q1-pm-5',
        lessonId: 'p1-pandas-matplotlib',
        phaseId: 'phase-1',
        topic: 'Matplotlib',
        type: 'mcq',
        question: 'Which Matplotlib function creates a histogram to inspect how values are distributed?',
        options: ['plt.plot()', 'plt.hist()', 'plt.bar()', 'plt.xlabel()'],
        correctIndex: 1,
        explanation: 'plt.hist() bins numeric values and displays their frequency distribution.',
        wrongOptionExplanations: ['Creates line charts.', 'Correct.', 'Creates categorical bar charts.', 'Labels the x-axis.'],
        difficulty: 1,
      },
    ],
    projectApplication: 'Powers Student Score Analyzer and House Price EDA in Phase 2.',
    youtubeResources: [
      ytSearch('yt-p1-pm', 'Pandas & Matplotlib Data Analysis Course', 'freeCodeCamp', 'freeCodeCamp Python Pandas Matplotlib data analysis', 'Full hands-on guide to DataFrames and plotting.', 'Intermediate', '1h 10m', 'Pandas and Matplotlib'),
    ],
    documentationResources: [
      docLink('doc-p1-pm', '10 Minutes to Pandas', 'Pandas Docs', 'https://pandas.pydata.org/docs/user_guide/10min.html', 'documentation', 'Official quickstart covering Series, DataFrames, and groupby.'),
    ],
    relatedLessonIds: ['p1-numpy-arrays', 'p2-intro-workflow'],
    skillTags: ['python', 'data_analysis'],
  },
];
