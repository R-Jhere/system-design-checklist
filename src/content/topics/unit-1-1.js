const unit11 = {
  id: "unit-1-1",
  unitId: "unit-1",
  title: "Inheritance vs Composition",
  difficulty: "Beginner",
  estimatedMinutes: 25,
  keywords: ["inheritance", "composition", "is-a", "has-a", "fragile base class", "delegation"],
  syllabusAlignment: [
    "Inheritance versus composition",
    "Code reuse and coupling trade-offs"
  ],

  sections: {
    introduction: {
      summary:
        "When beginners learn OOP, their first instinct for reusing code is **Inheritance** (`class Car extends Engine` or `class AdminUser extends User`). While inheritance works well for true specializations, overusing it creates rigid class trees that crack whenever a parent class changes.\n\n**Composition** offers a cleaner alternative: instead of *inheriting* capabilities from a parent, a class *holds* small helper objects as fields and delegates work to them.",
      learningObjectives: [
        "Distinguish `IS-A` (Inheritance) from `HAS-A` (Composition) clearly.",
        "Understand the **Fragile Base Class** and **Combinatorial Explosion** problems caused by overusing inheritance.",
        "Refactor rigid inheritance hierarchies into flexible composition in C++, Python, and C.",
        "Decide confidently when to use inheritance vs composition in LLD interviews and exams."
      ]
    },

    prerequisites: [
      {
        topic: "Four OOP Pillars (unit-1-0)",
        reason: "Requires basic understanding of classes, methods, and subclass inheritance."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose you design a game with `Robot`, `Dog`, `CleaningRobot`, and `GuardDog`. If you use inheritance for sharing abilities (`Barking`, `Cleaning`, `Moving`), what happens when marketing asks for a `RobotDog` that *moves, barks, AND cleans*—or wants a `Dog` to swap its `BarkStyle` at runtime? Single inheritance cannot inherit from both `Robot` and `Dog`, and adding boolean combinations creates dozens of subclasses (`FlyingRobot`, `SwimmingRobot`, `FlyingSwimmingRobot`).",
      solution:
        "**Composition** solves this by assembling objects from swappable parts: a `RobotDog` simply *has* a `MotorEngine`, a `BarkSpeaker`, and a `VacuumModule`. You can swap parts at runtime, reuse modules across unrelated classes, and avoid inheriting unwanted parent methods."
    },

    analogy: {
      title: "Customizing a PC vs Welding Components Together",
      story:
        "**Inheritance** is like buying a factory-welded laptop where the keyboard, battery, and graphics chip are permanently fused onto one motherboard. To upgrade just the battery or swap the graphics chip later, you practically need a new machine—and any flaw in the base motherboard affects every model built on it.\n\n**Composition** is like building a desktop PC from modular parts: a case *has a* CPU, *has a* GPU, and *has a* power supply connected through standard slots. Want a stronger GPU? Unplug the old one and plug in a new one without touching the CPU or case.",
      mapping:
        "**Fused motherboard** = rigid parent-child coupling in inheritance. **Modular PC slots** = composed component fields (`engine`, `logger`, `paymentGateway`) delegated through clean interfaces."
    },

    simpleExplanation:
      "Compare the two relationships in plain English:\n\n1. **Inheritance (`IS-A` Relationship — Static Reuse):**\nSubclass `SavingsAccount` **IS A** `BankAccount`. It automatically inherits every field and method of `BankAccount` at compile/definition time.\n- *Strength:* Concise when a child genuinely *is* a specialized version of the parent and satisfies Liskov Substitution (LSP).\n- *Danger:* Tight white-box coupling! Changing a method inside `BankAccount` can silently break subclasses, subclasses inherit methods they may not even want (like a `Stack` inheriting `insertAtMiddle()` from `Vector`), and you cannot swap a parent class while the program is running.\n\n2. **Composition (`HAS-A` Relationship — Flexible Delegation):**\nClass `OrderProcessor` **HAS A** `Logger` and **HAS A** `DiscountPolicy`. Rather than inheriting from `Logger`, it stores a `logger` object and calls `this->logger.log(...)`.\n- *Strength:* Loose black-box coupling! Only relies on the component's public interface, avoids inheriting unwanted baggage, supports runtime swapping (e.g., switching `EmailNotifier` to `SmsNotifier`), and keeps unit testing trivial via mock objects.",

    formalDefinition:
      "**Inheritance** is a compile-time/static OOP mechanism in which a derived class acquires the implementation and interface of a base class (`IS-A` relationship), exposing base internals to subclasses (**white-box reuse**).\n\n**Composition** is an object-oriented design technique where a complex object builds its behavior by holding references to smaller component objects and delegating tasks to them (`HAS-A` relationship), interacting strictly through public interfaces (**black-box reuse**).",

    howItWorks: [
      {
        step: "Inheritance — Subclass Merges With Base Class",
        detail: "When a derived object is created, memory contains both base attributes and child attributes. Method calls look up overrides first, then fall back to the parent class."
      },
      {
        step: "Composition — Container Delegates to Component Fields",
        detail: "The outer object receives or creates helper objects (`Notifier`, `Engine`) as private fields. When `outer.execute()` runs, it calls methods on those internal helpers."
      },
      {
        step: "Runtime Swapping With Composition",
        detail: "Because components sit behind fields/interfaces, replacing `this.notifier = new SmsNotifier()` changes behavior dynamically without creating a whole new subclass."
      }
    ],

    diagrams: [
      {
        title: "Inheritance (IS-A Hierarchy) vs Composition (HAS-A Assembly)",
        caption: "Inheritance fuses subclasses rigidly to one base class, whereas composition assembles reusable capabilities cleanly.",
        walkthrough: "Top diagram shows rigid inheritance where RobotDog cannot easily inherit from both Dog and CleaningBot without conflicts. Bottom diagram shows Composition where RobotDog holds independent Mover, Barker, and Cleaner components.",
        chart: `classDiagram
    class Vehicle_Inheritance {
      +startEngine()
    }
    class ElectricCar {
      +chargeBattery()
    }
    Vehicle_Inheritance <|-- ElectricCar : IS-A (Static)

    class RobotDog_Composed {
      -MovementModule mover
      -SoundModule speaker
      +performPatrol()
    }
    class MovementModule {
      <<interface>>
      +move()
    }
    class SoundModule {
      <<interface>>
      +speak()
    }
    RobotDog_Composed *-- MovementModule : HAS-A (Swappable)
    RobotDog_Composed *-- SoundModule : HAS-A (Swappable)`
      }
    ],

    practicalExample: {
      scenario:
        "You are building a notification & delivery tracker. Initially you need `OrderTracker` to log events to a file. Later, some trackers should log to Console, some to Cloud JSON, and some should switch dynamically.",
      walkthrough:
        "Notice how **Inheritance** (`FileLoggedOrderTracker extends FileLogger`) mixes business order tracking with file I/O internals and prevents switching to `CloudLogger` at runtime. **Composition** passes any `Logger` component into `OrderTracker`, working naturally across C++, Python, and C.",
      multiLangExamples: [
        {
          title: "Composition Over Inheritance (C++ / Python / C)",
          description: "See how injecting a `Logger` component lets `OrderTracker` reuse logging cleanly without inheriting `FileLogger`.",
          languages: {
            cpp: {
              title: "composition.cpp — OrderTracker HAS-A Logger",
              code: `#include <iostream>
#include <string>

class Logger {
public:
  virtual ~Logger() = default;
  virtual void log(const std::string& msg) = 0;
};

class ConsoleLogger : public Logger {
public:
  void log(const std::string& msg) override { std::cout << "[CONSOLE] " << msg << "\\n"; }
};

class FileLogger : public Logger {
public:
  void log(const std::string& msg) override { /* write msg to disk */ }
};

// Composition: OrderTracker HAS-A Logger (does NOT inherit Logger!)
class OrderTracker {
  Logger& logger;
public:
  explicit OrderTracker(Logger& logImpl) : logger(logImpl) {}
  void markShipped(int orderId) {
    logger.log("Order " + std::to_string(orderId) + " shipped");
  }
};`,
              explanation: "`OrderTracker` is not a type of `Logger`—it *uses* a `Logger` via composition (`Logger& logger`).",
              keyLines: [
                "Switching from `ConsoleLogger` to `FileLogger` changes zero lines in `OrderTracker`.",
                "`OrderTracker` does not expose `Logger`'s private file handles."
              ]
            },
            python: {
              title: "composition.py — Swappable Component Injection",
              code: `class ConsoleLogger:
    def log(self, message: str) -> None:
        print(f"[CONSOLE] {message}")


class JsonLogger:
    def log(self, message: str) -> None:
        print(f'{{"event": "{message}"}}')


# Composition: OrderTracker HAS-A logger and delegates to it
class OrderTracker:
    def __init__(self, logger):
        self._logger = logger

    def set_logger(self, logger) -> None:
        self._logger = logger  # Can even swap at runtime!

    def mark_shipped(self, order_id: int) -> None:
        self._logger.log(f"Order {order_id} shipped")`,
              explanation: "Python composes `self._logger` cleanly and even allows replacing `logger` dynamically via `set_logger()`.",
              keyLines: [
                "No brittle inheritance like `class OrderTracker(ConsoleLogger)`.",
                "Easy to pass a fake logger during automated tests."
              ]
            },
            c: {
              title: "composition.c — Struct Embedding / Composition in C",
              code: `#include <stdio.h>

typedef struct {
  void (*log)(const char *message);
} Logger;

void console_log(const char *msg) { printf("[CONSOLE] %s\\n", msg); }

typedef struct {
  int tracker_id;
  Logger logger; // Composition: OrderTracker embeds Logger component
} OrderTracker;

void mark_shipped(const OrderTracker *tracker, int order_id) {
  char buf[64];
  snprintf(buf, sizeof(buf), "Order %d shipped", order_id);
  tracker->logger.log(buf);
}`,
              explanation: "Composition is completely natural in C because structs natively embed other structs (`HAS-A`), whereas C has no class inheritance.",
              keyLines: [
                "`OrderTracker` holds a `Logger` struct directly.",
                "Delegation happens cleanly through `tracker->logger.log(buf)`."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Stack Built With Inheritance vs Composition",
        problem: "Implementing a `Stack` (LIFO: push/pop at top only) by inheriting directly from a general `ArrayList` / `list`.",
        languages: {
          cpp: {
            badTitle: "Bad Inheritance (Stack Inherits Random Insert/Erase!)",
            badCode: `class BadStack : public std::vector<int> {
public:
  void push(int x) { push_back(x); }
};
// Caller bug: s.insert(s.begin(), 99); -> Breaks LIFO invariant!`,
            whyBad:
              "Callers can invoke `clear()`, `insert()`, or `erase()` directly on `BadStack`, violating stack rules!",
            goodTitle: "Good Composition (Stack Wraps Internal Vector Privately)",
            goodCode: `class Stack {
  std::vector<int> items; // Composed privately
public:
  void push(int x) { items.push_back(x); }
  int pop() {
    int top = items.back();
    items.pop_back();
    return top;
  }
  bool empty() const { return items.empty(); }
};`,
            whyGood:
              "`Stack` exposes *only* `push`, `pop`, and `empty`, guaranteeing LIFO behavior and letting you swap `std::vector` for `std::deque` later without breaking callers.",
            keyLines: [
              "Private composition hides internal storage methods.",
              "LIFO invariants remain unbreakable."
            ]
          },
          python: {
            badTitle: "Bad Inheritance (Stack Subclasses Built-In list)",
            badCode: `class BadStack(list):
    def push(self, x):
        self.append(x)

# Caller can do s.insert(0, 99) or s.sort(), corrupting stack order!`,
            whyBad:
              "Inheriting `list` exposes `.sort()`, `.insert()`, and `.remove()`, breaking the Stack abstraction.",
            goodTitle: "Good Composition (Private Internal List)",
            goodCode: `class Stack:
    def __init__(self):
        self._items = []

    def push(self, x) -> None:
        self._items.append(x)

    def pop(self):
        if not self._items:
            raise IndexError("Empty stack")
        return self._items.pop()`,
            whyGood:
              "Hiding `_items` inside `Stack` exposes a clean, safe API while reusing `list` internally.",
            keyLines: [
              "Callers cannot misuse `list` methods like `sort()`.",
              "Internal storage can switch to `collections.deque` anytime."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Game Engine Entity-Component Systems (ECS)",
        description: "Modern game engines avoid deep `Actor -> Enemy -> FlyingEnemy -> BossFlyingEnemy` inheritance trees; instead, entities compose `Transform`, `Health`, `Renderer`, and `AIComponent` modules."
      },
      {
        context: "Spring / Backend Service Layers",
        description: "Controllers compose Services, and Services compose Repositories and Gateways via constructor injection rather than extending base database classes."
      }
    ],

    advantages: [
      "Inheritance: Minimal boilerplate when modeling genuine taxonomic `IS-A` specializations that satisfy LSP.",
      "Composition: Loose black-box coupling—changing component internals never breaks the container.",
      "Composition: Supports combining multiple independent behaviors without multiple-inheritance diamond conflicts.",
      "Composition: Enables runtime behavior swapping and effortless mock testing."
    ],

    limitations: [
      "Inheritance: Fragile Base Class problem—parent changes ripple unexpectedly into subclasses.",
      "Inheritance: Exposes unwanted parent methods unless carefully restricted.",
      "Composition: Requires writing short forwarding/delegation methods (slightly more boilerplate when wrapping large APIs)."
    ],

    tradeOffs: [
      "**GoF Rule — 'Favor object composition over class inheritance':** Use **Inheritance** only when a true, permanent `IS-A` behavioral relationship exists (and you want polymorphic substitution under a shared interface). Use **Composition** whenever you want to reuse utilities, combine multiple capabilities, or swap behavior at runtime."
    ],

    comparisons: [
      {
        title: "Inheritance vs Composition",
        headers: ["Dimension", "Inheritance (IS-A)", "Composition (HAS-A)"],
        rows: [
          ["Relationship", "`Dog IS-A Animal`", "`Car HAS-A Engine`"],
          ["Coupling", "Tight (white-box reuse; sees protected internals)", "Loose (black-box reuse; uses public interface only)"],
          ["Flexibility", "Static — fixed at compile/class-definition time", "Dynamic — components can swap at runtime"],
          ["Multiple Behaviors", "Single inheritance limits; multiple inheritance causes diamond issues", "Combine arbitrarily many small components cleanly"],
          ["Unwanted Methods", "Subclasses inherit all public/protected parent methods", "Container exposes only intentional methods"],
          ["Testing", "Harder when parent ties to concrete setup", "Trivial — pass mock components into constructor"]
        ]
      }
    ],

    commonMistakes: [
      "Using inheritance purely to borrow helper methods (e.g., `UserService extends DatabaseHelper`)—that breaks `IS-A` semantics and creates tight coupling.",
      "Building 4–5 level inheritance hierarchies (`LivingThing -> Mammal -> Pet -> Dog -> GuardDog`) that become impossible to refactor safely.",
      "Claiming 'never use inheritance'—inheritance of **pure abstract interfaces** (polymorphism) combined with **composition of concrete helpers** is the sweet spot of clean OOP!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why is Inheritance called 'white-box reuse' and Composition called 'black-box reuse'?",
        hint: "Inheritance exposes parent internals (`protected` members) to subclasses, whereas Composition interacts strictly through the component's public interface."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Compare Inheritance and Composition across relationship type, coupling, runtime flexibility, and testability.",
        hint: "Use IS-A vs HAS-A, white-box vs black-box coupling, static vs dynamic swapping, and mock injection."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the statement 'Favor object composition over class inheritance.' Demonstrate the Fragile Base Class / unwanted method leakage problem with an example and refactor it using composition.",
        hint: "Show Stack extending Vector/list (leaking `insert`/`sort`) or OrderTracker extending FileLogger, refactor via private composed field, and draw a class diagram."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Distinguish between IS-A and HAS-A relationships.",
          answer:
            "**IS-A** represents **Inheritance** where a subclass specializes a base class (`Car IS-A Vehicle`). **HAS-A** represents **Composition** where one class holds another object as a member field (`Car HAS-A Engine`)."
        },
        {
          question: "What is the Fragile Base Class problem?",
          answer:
            "It occurs when seemingly safe edits to a parent class break derived subclasses because inheritance tightly couples child behavior to parent implementation details."
        }
      ],
      fiveMark: `**Inheritance (IS-A):**
- A subclass extends a parent class and inherits its fields and methods statically.
- **Pros:** Concise syntax for true subtype hierarchies; enables polymorphism.
- **Cons:** Tight white-box coupling, fragile base class risk, cannot change parent at runtime, and may inherit unwanted methods.

**Composition (HAS-A):**
- A class holds instances of smaller helper classes and delegates tasks to them via clean interfaces.
- **Pros:** Loose black-box coupling, runtime flexibility, combines multiple capabilities without multiple-inheritance conflicts, and easy unit testing.
- **Cons:** Slightly more boilerplate delegation methods.

**Rule of Thumb:**
Use inheritance for true behavioral subtyping (implementing interfaces/LSP); use composition for reusing implementations and assembling capabilities.`,
      tenMark: `**1. Introduction:**
Object-oriented software offers two primary mechanisms for reusing code: **Inheritance** (\`IS-A\`) and **Composition** (\`HAS-A\`). Choosing the wrong mechanism leads to rigid, fragile architectures.

**2. Inheritance Explained:**
Inheritance derives a child class from a parent class at definition time (\`class BadStack : public std::vector<int>\`). Because the child exposes the parent's API and relies on internal details (**white-box reuse**), callers can invoke \`insert(0, x)\` and break LIFO stack rules, and changes in the parent risk breaking subclasses (**Fragile Base Class**).

**3. Composition Explained:**
Composition wraps component objects inside private fields (\`class Stack { std::vector<int> items; }\`) and delegates explicitly (**black-box reuse**). Callers see only \`push()\` and \`pop()\`, internal storage can swap from \`vector\` to \`deque\` safely, and different loggers/gateways can be injected dynamically at runtime.

**4. Comparison Table:**
- **Relationship:** \`IS-A\` (Inheritance) vs \`HAS-A\` (Composition)
- **Coupling:** Tight (white-box) vs Loose (black-box)
- **Runtime Flexibility:** Static vs Swappable at runtime
- **Testing:** Harder parent dependencies vs Easy mock injection

**5. Conclusion:**
Follow the Gang of Four guideline: **favor object composition over class inheritance** for code reuse, reserving inheritance primarily for clean interface polymorphism.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Inheritance (`IS-A`) reuses code statically by extending a parent class—tight coupling, fragile to parent edits. Composition (`HAS-A`) builds objects from modular component fields—loose coupling, runtime swappable, and easy to test. Favor composition for reuse; use inheritance for true subtype polymorphism.",
      keyDefinitions: [
        { term: "Inheritance (IS-A)", definition: "Static subclass derivation from a base class (white-box reuse)." },
        { term: "Composition (HAS-A)", definition: "Assembling an object from private component fields and delegating work (black-box reuse)." },
        { term: "Fragile Base Class", definition: "Risk that changes in a parent class unintentionally break dependent subclasses." }
      ],
      keyPoints: [
        "Never inherit just to reuse utility functions—compose a helper instead.",
        "Inheritance exposes unwanted parent methods (e.g., `Stack` extending `list`).",
        "Composition lets you inject mock dependencies and swap algorithms at runtime."
      ],
      keyDifferences: [
        "White-box vs Black-box Reuse: Inheritance sees parent internals; Composition uses only public interfaces.",
        "Static vs Dynamic: Inheritance fixes relationships before running; Composition swaps fields dynamically."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides (Addison-Wesley)",
        note: "Chapter 1 introduces 'Favor object composition over class inheritance' and compares white-box vs black-box reuse."
      },
      {
        title: "Effective Java (3rd Edition) — Item 18: Favor composition over inheritance",
        publisher: "Joshua Bloch (Addison-Wesley)",
        note: "Detailed analysis of fragile base class hazards with wrapper/composition solutions."
      }
    ]
  },

  relatedTopics: ["unit-1-0", "unit-1-3", "unit-2-0", "unit-2-3"]
};

export default unit11;
