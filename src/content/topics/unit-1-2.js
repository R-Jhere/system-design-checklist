const unit12 = {
  id: "unit-1-2",
  unitId: "unit-1",
  title: "Clean Coding and Code Smells",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["clean code", "code smells", "naming conventions", "refactoring", "modularity", "dry", "kiss"],
  syllabusAlignment: [
    "Clean coding mindset",
    "Readable, modular and maintainable code",
    "Naming conventions",
    "Avoiding code smells",
    "Scalable code structure"
  ],

  sections: {
    introduction: {
      summary:
        "Almost anyone can write a program that compiles and passes one happy-path test today. The real test of software engineering happens weeks or months later when a rule changes, a bug appears in production, or a teammate opens your file for the first time.\n\n**Clean coding** is the habit of writing code for **human understanding first and machines second**. Learning to recognize **code smells** gives you an early warning system so you can clean up fragile structure before a project grinds to a halt.",
      learningObjectives: [
        "Adopt the clean coding mindset: optimize for human cognitive load, not clever shortcuts.",
        "Apply clear naming conventions across C, C++, and Python for variables, booleans, functions, structs/classes, and constants.",
        "Spot and fix major code smells: cryptic names, magic numbers, deep nesting, duplicate logic, long functions, and god classes.",
        "Structure growing programs into clean, independent modules (validation, business logic, storage) that scale safely."
      ]
    },

    prerequisites: [
      {
        topic: "Basic Programming Constructs",
        reason: "Familiarity with variables, conditionals (`if/else`), loops, functions, and structs or classes."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose you write a 400-line student grading program in a single `main` function with variables called `x`, `t`, `flag2`, and raw numbers like `0.18` and `75` scattered everywhere. Because your brain can only hold roughly 4–7 facts in working memory at once, tracing three nested `if` levels and mystery numbers quickly overwhelms you. Worse, when the university changes the attendance rule from `75` to `80`, you miss one copy-pasted check on line 290 and introduce a silent grading bug.",
      solution:
        "Clean coding keeps every function small, flat, and self-explanatory. Descriptive names remove guesswork, named constants centralize rules, guard clauses flatten decision trees, and modular files isolate changes so updating grading logic never breaks file saving or UI output."
    },

    analogy: {
      title: "An Unlabeled Storage Room vs A Labeled Restaurant Kitchen",
      story:
        "Imagine walking into a busy restaurant kitchen where salt, sugar, and baking soda sit in identical unmarked jars, all utensils are dumped in one drawer, and chopping, grilling, and dishwashing all happen on one tiny table. Even a skilled chef slows down, checks every jar by tasting it, and eventually puts salt into dessert.\n\nNow compare that with a well-organized kitchen: every container is clearly labeled (`SEA SALT`, `CASTER SUGAR`), stations are separated (Prep, Grill, Plating), and each tool serves one clear purpose. A new chef can step in mid-shift and immediately cook safely without breaking someone else's dish.",
      mapping:
        "**Labeled jars** = meaningful variable and constant names. **Separate stations** = modular functions and layered folders (validation, business rules, storage). **Cluttered table and unmarked jars** = code smells. Unlike a physical kitchen, software grows new features every sprint—so messy structure compounds exponentially faster."
    },

    simpleExplanation:
      "Clean coding rests on five practical pillars that work together:\n\n1. **Optimize for the Reader (Clean Coding Mindset):**\nCode is read roughly ten times more often than it is written. Before finishing a function, ask: *If someone sees this file six months from now with zero context, how fast can they tell what it does?* Clear, explicit 6-line code always beats a clever, unreadable 1-liner.\n\n2. **Self-Documenting Naming Conventions:**\nChoose names that reveal *why* a value exists and *what unit* it holds:\n- Variables store domain nouns: `tuitionFee`, `elapsedSeconds`, `studentCount` (never `val`, `tmp`, `d`).\n- Booleans ask true/false questions: `isActive`, `hasPaidFee`, `canGraduate` (never `flag` or `check`).\n- Functions describe actions: `calculateNetFee()`, `validateOrderInput()` (never `process()` or `doWork()`).\n- Constants explain fixed numbers: `GST_TAX_RATE = 0.18` instead of bare `0.18`.\n\n3. **Readable, Flat, Modular Functions:**\nA function should stay at one level of responsibility. If a 120-line function parses user input, computes tax, inserts into SQL, AND prints receipts, split it into four short helpers. Use **early-return guard clauses** at the top of functions to reject invalid inputs immediately so the core logic stays unindented.\n\n4. **Spot Code Smells Early:**\nA **code smell** is *not* a compiler error—your program may compile and pass basic tests. It is a structural symptom warning you that future changes will be risky and painful (e.g., copy-pasted blocks, giant functions, magic numbers, deep `if` ladders, unused dead code).\n\n5. **Scalable Code Structure:**\nAs a codebase grows from 1 file to 50 files, organize code into distinct layers—**Input/Validation**, **Core Business Rules**, and **Data Storage/Output**—so swapping a database or changing a receipt format never forces edits to core business calculations.",

    formalDefinition:
      "**Clean Code** is source code engineered for high readability, low cognitive complexity, cohesive modularity, and safe extensibility without hidden side effects.\n\nA **Code Smell** (coined by Kent Beck and cataloged by Martin Fowler) is an observable surface indicator in source code—such as duplicated logic, oversized functions/classes, or unclear coupling—that signals deeper architectural or maintainability debt and calls for behavior-preserving **refactoring**.",

    howItWorks: [
      {
        step: "Step 1 — Write Clear First-Pass Logic",
        detail: "Name inputs, intermediate totals, and helpers after real domain concepts rather than single letters (`s`, `p`) or vague names (`data`, `info`)."
      },
      {
        step: "Step 2 — Scan for Structural Code Smells",
        detail: "Look for warning signs: repeated formulas across functions, unexplained literal numbers, functions spanning >30 lines with mixed tasks, `if` blocks nested 3+ levels deep, or classes mixing UI, SQL, and math."
      },
      {
        step: "Step 3 — Refactor in Small, Safe Steps",
        detail: "Apply one cleanup at a time: **Rename** ambiguous symbols, **Extract Constant** for magic numbers, **Replace Nested Conditional with Guard Clause**, and **Extract Function/Module** to separate unrelated responsibilities."
      },
      {
        step: "Step 4 — Re-Run Tests After Every Refactor",
        detail: "Refactoring must preserve identical outputs for all inputs while making the internal structure simpler to extend tomorrow."
      }
    ],

    diagrams: [
      {
        title: "Refactored Modular Architecture (Before vs After)",
        caption: "Splitting one overloaded function into focused modules isolates changes across validation, pricing, storage, and notifications.",
        walkthrough: "Top pink box shows four mixed responsibilities causing ripple-effect bugs. Refactoring splits them into a flat, testable pipeline (Validation -> Pricing -> Storage -> Receipt) where each module has one clear job.",
        chart: `flowchart LR
    BAD["Before: God Function\nprocessOrder(d, f)\n• Cryptic names & magic numbers\n• Deep nested if/else\n• SQL + Email mixed together"]

    subgraph GOOD["After: Scalable Modular Pipeline"]
      direction TB
      R1["1. validateOrder()\nGuard clauses"] --> R2["2. calculateTotal()\nNamed constants"]
      R2 --> R3["3. saveOrder()\nIsolated DB layer"]
      R3 --> R4["4. sendReceipt()\nSeparate notifier"]
    end

    BAD -->|"Refactor Smells"| GOOD

    classDef badNode fill:#ffd6e0,stroke:#171717,stroke-width:2px,color:#171717;
    classDef stepNode fill:#d9f8c4,stroke:#171717,stroke-width:2px,color:#171717;
    class BAD badNode;
    class R1,R2,R3,R4 stepNode;`
      },
      {
        title: "Flattening Deep Nesting With Guard Clauses",
        caption: "Guard clauses exit invalid paths immediately instead of trapping the main logic inside nested pyramids.",
        walkthrough: "Left branch forces the reader to remember three nested conditions before seeing the formula. Right branch checks edge cases top-to-bottom and leaves the main calculation at indentation level 1.",
        chart: `flowchart TD
    subgraph NESTED["Deep Nesting (High Cognitive Load)"]
      direction TB
      N1{"student != null?"} -->|Yes| N2{"marks >= 85?"}
      N2 -->|Yes| N3{"attendance >= 75?"}
      N3 -->|Yes| N4["Apply 25% Discount"]
    end

    subgraph FLAT["Guard Clauses (Flat & Readable)"]
      direction TB
      G1{"!student?"} -->|Yes| G1E["Return 0 immediately"]
      G1 -->|No| G2{"marks < 85 OR\nattendance < 75?"}
      G2 -->|Yes| G2E["Return baseFee immediately"]
      G2 -->|No| G3["Apply 25% Discount"]
    end

    classDef warnNode fill:#ffe45c,stroke:#171717,stroke-width:2px,color:#171717;
    classDef okNode fill:#ccf5ac,stroke:#171717,stroke-width:2px,color:#171717;
    classDef exitNode fill:#ffd6e0,stroke:#171717,stroke-width:2px,color:#171717;
    class N1,N2,N3,G1,G2 warnNode;
    class N4,G3 okNode;
    class G1E,G2E exitNode;`
      }
    ],

    practicalExample: {
      scenario:
        "You are building a campus bookstore billing engine. Orders receive an 18% GST tax, and orders with a subtotal of at least 500 qualify for free shipping (otherwise a 40 shipping fee applies).",
      walkthrough:
        "Instead of embedding `0.18`, `500`, and `40` inside a printing loop, define named constants (`GST_TAX_RATE`, `FREE_SHIPPING_THRESHOLD`, `STANDARD_SHIPPING_FEE`) and isolate subtotal, shipping, and total calculation into pure, testable functions. That way, if shipping fees become weight-based later, only `calculateShippingFee()` changes.",
      multiLangExamples: [
        {
          title: "Modular Bookstore Billing Helper (C / C++ / Python)",
          description: "Switch between C, C++, and Python to see clean naming conventions, constants, and single-purpose functions in each language.",
          languages: {
            c: {
              title: "billing.c — Constants & Focused C Helpers",
              code: `#include <stdio.h>

#define GST_TAX_RATE 0.18
#define FREE_SHIPPING_THRESHOLD 500.0
#define STANDARD_SHIPPING_FEE 40.0

typedef struct {
  double price;
  int quantity;
} OrderItem;

double calculate_subtotal(const OrderItem items[], int count) {
  double subtotal = 0.0;
  for (int i = 0; i < count; i++) {
    subtotal += items[i].price * items[i].quantity;
  }
  return subtotal;
}

double calculate_shipping_fee(double subtotal) {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0.0;
  return STANDARD_SHIPPING_FEE;
}

double calculate_order_total(const OrderItem items[], int count) {
  double subtotal = calculate_subtotal(items, count);
  double tax = subtotal * GST_TAX_RATE;
  double shipping = calculate_shipping_fee(subtotal);
  return subtotal + tax + shipping;
}`,
              explanation: "C uses `snake_case` functions, `#define` or `const` uppercase constants, and a `struct OrderItem` so pricing math stays completely separate from `printf` UI logic.",
              keyLines: [
                "`FREE_SHIPPING_THRESHOLD` and `GST_TAX_RATE` eliminate magic numbers.",
                "`calculate_shipping_fee()` has one responsibility and uses an early return.",
                "`const OrderItem items[]` signals that calculating the bill will never mutate input items."
              ]
            },
            cpp: {
              title: "billing.cpp — Namespaced Constants & Clean Helpers",
              code: `#include <vector>

constexpr double GST_TAX_RATE = 0.18;
constexpr double FREE_SHIPPING_THRESHOLD = 500.0;
constexpr double STANDARD_SHIPPING_FEE = 40.0;

struct OrderItem {
  double price;
  int quantity;
};

double calculateSubtotal(const std::vector<OrderItem>& items) {
  double subtotal = 0.0;
  for (const auto& item : items) {
    subtotal += item.price * item.quantity;
  }
  return subtotal;
}

double calculateShippingFee(double subtotal) {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0.0;
  return STANDARD_SHIPPING_FEE;
}

double calculateOrderTotal(const std::vector<OrderItem>& items) {
  double subtotal = calculateSubtotal(items);
  double tax = subtotal * GST_TAX_RATE;
  double shipping = calculateShippingFee(subtotal);
  return subtotal + tax + shipping;
}`,
              explanation: "Modern C++ uses `constexpr` compile-time constants and `const std::vector<OrderItem>&` references to avoid copying while preserving safety.",
              keyLines: [
                "`constexpr` gives type-safe constants instead of raw macros.",
                "Range-based `for (const auto& item : items)` removes manual index boilerplate.",
                "Each function stays under 10 lines with shallow indentation."
              ]
            },
            python: {
              title: "billing.py — Clean Modular Python Functions",
              code: `from dataclasses import dataclass

GST_TAX_RATE = 0.18
FREE_SHIPPING_THRESHOLD = 500.0
STANDARD_SHIPPING_FEE = 40.0


@dataclass(frozen=True)
class OrderItem:
    price: float
    quantity: int


def calculate_subtotal(items: list[OrderItem]) -> float:
    return sum(item.price * item.quantity for item in items)


def calculate_shipping_fee(subtotal: float) -> float:
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0.0
    return STANDARD_SHIPPING_FEE


def calculate_order_total(items: list[OrderItem]) -> float:
    subtotal = calculate_subtotal(items)
    tax = subtotal * GST_TAX_RATE
    shipping = calculate_shipping_fee(subtotal)
    return subtotal + tax + shipping`,
              explanation: "Python uses `snake_case`, immutable `OrderItem` dataclasses, type hints, and clear helper functions with zero mixed I/O.",
              keyLines: [
                "`@dataclass(frozen=True)` prevents accidental item mutation inside billing.",
                "`calculate_subtotal` and `calculate_shipping_fee` can be unit tested independently.",
                "All policy constants live together at the top of the module."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Naming Conventions, Magic Numbers & Guard Clauses",
        problem: "Calculating a student's net tuition fee after checking eligibility (`marks >= 85` and `attendance >= 75` gives a 25% scholarship discount).",
        languages: {
          c: {
            badTitle: "Smelly C Code (Cryptic Names, Magic Numbers, Arrow Nesting)",
            badCode: `double calc(const Student *s) {
  if (s != NULL) {
    if (s->m >= 85) {
      if (s->a >= 75) {
        return s->f - (s->f * 0.25);
      } else {
        return s->f;
      }
    } else {
      return s->f;
    }
  }
  return 0.0;
}`,
            whyBad:
              "1. `s`, `m`, `a`, `f` force every reader to open the struct header to understand what they mean.\n2. `85`, `75`, and `0.25` are magic numbers—if another file checks scholarship eligibility, changing `85` to `90` in one file causes inconsistency.\n3. Three nested `if` levels hide the actual discount formula.",
            goodTitle: "Clean C Code (Named Constants, Guard Clauses, Clear Names)",
            goodCode: `#define MIN_SCHOLARSHIP_MARKS 85
#define MIN_ATTENDANCE_PERCENT 75
#define SCHOLARSHIP_DISCOUNT_RATE 0.25

double calculate_net_tuition_fee(const Student *student) {
  if (student == NULL) return 0.0;

  int has_required_marks = student->marks_percent >= MIN_SCHOLARSHIP_MARKS;
  int has_required_attendance = student->attendance_percent >= MIN_ATTENDANCE_PERCENT;

  if (!has_required_marks || !has_required_attendance) {
    return student->base_fee;
  }

  return student->base_fee * (1.0 - SCHOLARSHIP_DISCOUNT_RATE);
}`,
            whyGood:
              "Guard clauses exit invalid or ineligible cases immediately, leaving the main formula clean and unindented.",
            keyLines: [
              "`if (student == NULL) return 0.0;` prevents null pointer crashes right at the top.",
              "`has_required_marks` turns raw numeric comparison into plain English."
            ]
          },
          cpp: {
            badTitle: "Smelly C++ Code (Cryptic Names, Magic Numbers, Arrow Nesting)",
            badCode: `double calc(const Student* s) {
  if (s != nullptr) {
    if (s->m >= 85) {
      if (s->a >= 75) {
        return s->f - (s->f * 0.25);
      } else {
        return s->f;
      }
    } else {
      return s->f;
    }
  }
  return 0.0;
}`,
            whyBad:
              "Cryptic names (`m`, `a`, `f`), magic numbers (`85`, `75`, `0.25`), and deep nesting bury a simple rule.",
            goodTitle: "Clean C++ Code (constexpr Constants & Guard Clauses)",
            goodCode: `constexpr int MIN_SCHOLARSHIP_MARKS = 85;
constexpr int MIN_ATTENDANCE_PERCENT = 75;
constexpr double SCHOLARSHIP_DISCOUNT_RATE = 0.25;

double calculateNetTuitionFee(const Student* student) {
  if (student == nullptr) return 0.0;

  bool hasRequiredMarks = student->marksPercent >= MIN_SCHOLARSHIP_MARKS;
  bool hasRequiredAttendance = student->attendancePercent >= MIN_ATTENDANCE_PERCENT;

  if (!hasRequiredMarks || !hasRequiredAttendance) {
    return student->baseFee;
  }

  return student->baseFee * (1.0 - SCHOLARSHIP_DISCOUNT_RATE);
}`,
            whyGood:
              "Reading top-to-bottom feels like reading a specification: check null, check eligibility, apply discount.",
            keyLines: [
              "`bool hasRequiredMarks` documents the rule without needing comments.",
              "Policy changes require editing one constant at the top of the file."
            ]
          },
          python: {
            badTitle: "Smelly Python Code (Cryptic Names, Magic Numbers, Deep Nesting)",
            badCode: `def calc(s):
    if s is not None:
        if s.m >= 85:
            if s.a >= 75:
                return s.f - (s.f * 0.25)
            else:
                return s.f
        else:
            return s.f
    return 0.0`,
            whyBad:
              "Readers have to track four indentation branches (`s.m`, `s.a`, `else`, `else`) just to discover that `s.f` is returned by default.",
            goodTitle: "Clean Python Code (Constants, Booleans & Guard Clauses)",
            goodCode: `MIN_SCHOLARSHIP_MARKS = 85
MIN_ATTENDANCE_PERCENT = 75
SCHOLARSHIP_DISCOUNT_RATE = 0.25


def calculate_net_tuition_fee(student) -> float:
    if student is None:
        return 0.0

    has_required_marks = student.marks_percent >= MIN_SCHOLARSHIP_MARKS
    has_required_attendance = student.attendance_percent >= MIN_ATTENDANCE_PERCENT

    if not has_required_marks or not has_required_attendance:
        return student.base_fee

    discount = student.base_fee * SCHOLARSHIP_DISCOUNT_RATE
    return student.base_fee - discount`,
            whyGood:
              "Indentation stays at 1 level throughout, and every variable explains its exact meaning.",
            keyLines: [
              "Early returns eliminate redundant `else` blocks completely.",
              "`calculate_net_tuition_fee` tells callers both the action and return unit."
            ]
          }
        }
      },
      {
        principle: "Eliminating Duplicate Code & Separating Responsibilities (DRY + Modularity)",
        problem: "Printing receipts for standard orders and express orders without duplicating subtotal and GST tax calculations.",
        languages: {
          c: {
            badTitle: "Smelly C Code (Duplicated Tax Loop Inside Print Functions)",
            badCode: `void print_regular_receipt(const OrderItem items[], int n) {
  double sum = 0.0;
  for (int i = 0; i < n; i++) sum += items[i].price * items[i].quantity;
  double total = sum + sum * 0.18;
  printf("Items: %d | Total: %.2f\\n", n, total);
}

void print_express_receipt(const OrderItem items[], int n) {
  double sum = 0.0;
  for (int i = 0; i < n; i++) sum += items[i].price * items[i].quantity;
  double total = sum + sum * 0.18 + 99.0;
  printf("EXPRESS | Items: %d | Total: %.2f\\n", n, total);
}`,
            whyBad:
              "Tax math is copy-pasted in two functions AND mixed directly with `printf`. Updating GST from 18% to 12% risks missing one copy.",
            goodTitle: "Clean C Code (Shared Calculation Helper + Separated Printing)",
            goodCode: `#define GST_RATE 0.18
#define EXPRESS_FEE 99.0

double compute_taxed_subtotal(const OrderItem items[], int count) {
  double sum = 0.0;
  for (int i = 0; i < count; i++) {
    sum += items[i].price * items[i].quantity;
  }
  return sum * (1.0 + GST_RATE);
}

double compute_final_total(const OrderItem items[], int count, int is_express) {
  double base = compute_taxed_subtotal(items, count);
  return is_express ? base + EXPRESS_FEE : base;
}

void print_receipt(const OrderItem items[], int count, int is_express) {
  double total = compute_final_total(items, count, is_express);
  const char *tag = is_express ? "EXPRESS | " : "";
  printf("%sItems: %d | Total: %.2f\\n", tag, count, total);
}`,
            whyGood:
              "Tax logic lives in one pure function (`compute_taxed_subtotal`), making math testable without console I/O.",
            keyLines: [
              "`compute_final_total` can be unit-tested independently of `printf`.",
              "Tax rate changes require editing a single constant."
            ]
          },
          cpp: {
            badTitle: "Smelly C++ Code (Duplicated Tax Loop + Console Coupling)",
            badCode: `void printRegularReceipt(const std::vector<OrderItem>& items) {
  double sum = 0.0;
  for (const auto& item : items) sum += item.price * item.quantity;
  std::cout << "Items: " << items.size() << " Total: " << sum * 1.18 << "\\n";
}

void printExpressReceipt(const std::vector<OrderItem>& items) {
  double sum = 0.0;
  for (const auto& item : items) sum += item.price * item.quantity;
  std::cout << "EXPRESS Total: " << (sum * 1.18 + 99.0) << "\\n";
}`,
            whyBad:
              "Duplicated pricing loops coupled directly to `std::cout` cannot be reused for PDF invoices or API JSON responses.",
            goodTitle: "Clean C++ Code (Reusable Pure Helpers + Parameterized Formatting)",
            goodCode: `constexpr double GST_RATE = 0.18;
constexpr double EXPRESS_FEE = 99.0;

double computeTaxedSubtotal(const std::vector<OrderItem>& items) {
  double sum = 0.0;
  for (const auto& item : items) sum += item.price * item.quantity;
  return sum * (1.0 + GST_RATE);
}

std::string formatReceipt(const std::vector<OrderItem>& items, bool isExpress) {
  double total = computeTaxedSubtotal(items) + (isExpress ? EXPRESS_FEE : 0.0);
  std::string prefix = isExpress ? "EXPRESS | " : "";
  return prefix + "Items: " + std::to_string(items.size()) +
         " | Total: " + std::to_string(total);
}`,
            whyGood:
              "Returning a `std::string` decouples formatting from `std::cout` so the same function serves CLI, logs, or tests.",
            keyLines: [
              "One source of truth for tax logic.",
              "Boolean parameter `isExpress` eliminates two near-identical functions."
            ]
          },
          python: {
            badTitle: "Smelly Python Code (Copy-Pasted Pricing & Side-Effect Printing)",
            badCode: `def print_regular_receipt(items):
    total = sum(i.price * i.quantity for i in items) * 1.18
    print(f"Items: {len(items)}, Total: {total:.2f}")

def print_express_receipt(items):
    total = sum(i.price * i.quantity for i in items) * 1.18 + 99
    print(f"EXPRESS | Items: {len(items)}, Total: {total:.2f}")`,
            whyBad:
              "Duplicates `1.18` tax calculation and mixes business pricing with `print()` side effects.",
            goodTitle: "Clean Python Code (Single Source of Truth + Pure Return Value)",
            goodCode: `GST_RATE = 0.18
EXPRESS_FEE = 99.0


def compute_taxed_subtotal(items: list[OrderItem]) -> float:
    subtotal = sum(item.price * item.quantity for item in items)
    return subtotal * (1.0 + GST_RATE)


def format_receipt(items: list[OrderItem], is_express: bool = False) -> str:
    total = compute_taxed_subtotal(items)
    if is_express:
        total += EXPRESS_FEE
    prefix = "EXPRESS | " if is_express else ""
    return f"{prefix}Items: {len(items)}, Total: {total:.2f}"`,
            whyGood:
              "`compute_taxed_subtotal` guarantees regular and express orders always share exact tax rules.",
            keyLines: [
              "Default argument `is_express: bool = False` keeps normal calls simple.",
              "Pure string return allows easy assertions in automated tests."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Team Code Reviews & Automated Linters",
        description: "Engineering teams configure tools like `clang-tidy`, `flake8`/`ruff`, or `ESLint` to flag oversized functions, unused dead code, and inconsistent naming automatically before pull requests merge."
      },
      {
        context: "Scalable Layered Project Architecture",
        description: "Production applications organize directories into `validators/`, `services/`, `repositories/`, and `utils/` so adding a new database driver or REST route does not disturb core business logic."
      }
    ],

    advantages: [
      "Lowers cognitive load: developers understand unfamiliar files quickly without tracing hidden side effects.",
      "Isolates change blast radius: editing tax or validation rules stays inside one focused module.",
      "Enables fast unit testing: small pure functions require no database or network mocks.",
      "Speeds up onboarding and code reviews across multi-developer teams."
    ],

    limitations: [
      "Cleaning messy code requires upfront engineering discipline under tight deadlines.",
      "Over-splitting trivial 2-line operations into dozens of micro-files ('over-modularization') scatters flow and slows reading.",
      "Refactoring legacy code without existing test coverage risks silently changing subtle edge behaviors."
    ],

    tradeOffs: [
      "**DRY vs Premature Abstraction:** Two 3-line functions that merely happen to look similar today may evolve differently tomorrow. Wait for genuine shared business rules before forcing them into one parameterized abstraction.",
      "**Small Functions vs Indirection:** Split functions whenever a sub-step has a distinct concept or reuse value—not just to hit an arbitrary 5-line limit."
    ],

    comparisons: [
      {
        title: "Common Code Smells & Clean Refactorings",
        headers: ["Code Smell", "What Breaks in Practice", "Refactoring Solution"],
        rows: [
          ["Long Method / Function", "A 150-line function mixes validation, tax math, DB writes, and emails—impossible to reuse or unit test partially.", "Extract small single-purpose helper functions (Extract Method)."],
          ["Duplicate Code", "Copy-pasted tax or discount logic goes out of sync when one copy gets updated and another is forgotten.", "Consolidate into one shared helper (DRY)."],
          ["Magic Numbers / Strings", "Bare literals like `0.18`, `86400`, or `'P'` puzzle readers and cause subtle bugs when changed across files.", "Replace with descriptive constants or enums (`SECONDS_PER_DAY`)."],
          ["God Class / Module", "One massive file/class owns UI, business rules, and database queries, causing merge conflicts on every team change.", "Separate layers (`validators`, `services`, `repositories`)."],
          ["Deep Nesting", "4–5 nested `if/else` levels force readers to hold many negated conditions in working memory.", "Use early-return guard clauses at the top."],
          ["Dead Code", "Unused parameters, unreachable branches, and commented-out old code mislead readers about active behavior.", "Delete safely (Git version history keeps old code recoverable)."],
          ["Long Parameter List", "Functions taking 7 positional arguments lead to swapped-argument bugs at call sites.", "Bundle related parameters into a `struct` / `dataclass` / request object."]
        ]
      },
      {
        title: "Naming Conventions Across C, C++, and Python",
        headers: ["Element", "C / Python Style", "C++ Style", "Clear Example"],
        rows: [
          ["Variable", "`snake_case`", "`camelCase`", "`student_count` / `studentCount`"],
          ["Boolean", "`is_` / `has_` / `can_`", "`is` / `has` / `can`", "`is_verified` / `isVerified`"],
          ["Function", "Verb + noun (`snake_case`)", "Verb + noun (`camelCase`)", "`calculate_tax()` / `calculateTax()`"],
          ["Struct / Class", "`PascalCase` noun", "`PascalCase` noun", "`OrderItem`, `InvoicePrinter`"],
          ["Constant", "`UPPER_SNAKE_CASE`", "`UPPER_SNAKE_CASE`", "`MAX_RETRY_COUNT`"]
        ]
      }
    ],

    commonMistakes: [
      "Adding comments above bad variable names (`// t is total price`) instead of renaming `t` to `total_price`.",
      "Equating 'clean code' with squeezing logic into dense ternary chains or obscure one-liners.",
      "Leaving huge blocks of commented-out old code inside production files 'just in case'.",
      "Obsessively splitting unrelated logic only to satisfy DRY, creating tightly coupled helper functions with 6 boolean flags."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What is a code smell, and how does it differ from a syntax or runtime bug?",
        hint: "Explain that code smells are maintainability symptoms in compiling/working code, whereas bugs produce crashes or incorrect behavior."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain five common code smells with examples and state the refactoring technique used to fix each.",
        hint: "Cover Long Function, Duplicate Code, Magic Numbers, Deep Nesting, and God Class with concrete before/after fixes."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "How do naming conventions, guard clauses, and layered folder structure help a software codebase scale?",
        hint: "Explain cognitive load reduction, flat error handling, and separating validation, business logic, and storage layers."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Scenario",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the clean coding mindset in detail. Write a realistic messy function exhibiting at least four code smells and refactor it step-by-step into clean, modular, scalable code.",
        hint: "Define clean code, list naming/modularity/smell rules, show messy code with magic numbers/deep nesting/duplication, refactor step-by-step, and explain why each change helps."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Define Clean Code.",
          answer:
            "**Clean Code** is source code structured with clear self-documenting names, small single-purpose functions, shallow control flow, and clean module boundaries so any developer can easily read, test, and modify it safely."
        },
        {
          question: "What is a Magic Number? How do you eliminate it?",
          answer:
            "A **magic number** is an unexplained raw literal embedded directly in logic (e.g., `fee * 0.18`). It is eliminated by extracting a descriptive constant such as `GST_TAX_RATE = 0.18`."
        }
      ],
      fiveMark: `**Definition:**
A **Code Smell** is a surface warning sign in source code indicating deeper structural or readability weaknesses. Unlike bugs, smelly code often compiles and runs today, but makes future updates slow and error-prone.

**Five Common Code Smells and Fixes:**
1. **Long Function:** One 120-line function mixing input checks, tax math, DB writes, and printing.
   - *Fix:* Extract small, single-purpose helper functions.
2. **Duplicate Code:** Copy-pasting the same formula across multiple functions.
   - *Fix:* Consolidate into one reusable helper (DRY principle).
3. **Magic Numbers:** Bare literals like \`0.18\` or \`86400\` inside calculations.
   - *Fix:* Replace with named constants (\`GST_TAX_RATE\`, \`SECONDS_PER_DAY\`).
4. **Deep Nesting:** Three or more nested \`if/else\` levels burying the main logic.
   - *Fix:* Use early-return **guard clauses** to exit invalid cases at the top.
5. **God Class / Module:** A single giant file controlling UI, domain rules, and persistence.
   - *Fix:* Split into clean layers (\`validators\`, \`services\`, \`repositories\`).`,
      tenMark: `**1. Clean Coding Mindset:**
Source code is read far more often than it is written. The clean coding mindset prioritizes human clarity, modularity, and safe change alongside correctness so a growing codebase does not collapse under its own complexity.

**2. Key Practices for Readable, Modular & Scalable Code:**
- **Meaningful Naming Conventions:** Use domain nouns for variables/classes (\`OrderItem\`), action verbs for functions (\`calculate_net_fee()\`), \`is/has/can\` predicates for booleans (\`is_eligible\`), and \`UPPER_SNAKE_CASE\` for constants.
- **Guard Clauses & Shallow Nesting:** Validate edge cases first and return early instead of nesting \`if/else\` ladders.
- **Avoiding Code Smells:** Eliminate duplicated logic, magic numbers, dead code, long parameter lists, and oversized functions.
- **Scalable Structure:** Separate input validation, core business rules, and database/UI code into independent modules so changes remain localized.

**3. Example — Refactoring Messy Code to Clean Code (Python):**
*Before (Smells: cryptic names, magic numbers, deep nesting):*
\`\`\`python
def calc(s):
    if s is not None:
        if s.m >= 85:
            if s.a >= 75:
                return s.f - (s.f * 0.25)
            else:
                return s.f
        else:
            return s.f
    return 0.0
\`\`\`

*After (Clean: constants, meaningful names, guard clauses):*
\`\`\`python
MIN_MARKS = 85
MIN_ATTENDANCE = 75
DISCOUNT_RATE = 0.25

def calculate_net_tuition(student) -> float:
    if student is None:
        return 0.0
    if student.marks < MIN_MARKS or student.attendance < MIN_ATTENDANCE:
        return student.base_fee
    return student.base_fee * (1.0 - DISCOUNT_RATE)
\`\`\`

**4. Conclusion:**
By keeping naming explicit, refactoring code smells early, and separating module layers, teams maintain fast feature delivery and low defect rates as projects scale.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Clean code reduces human cognitive load. Use meaningful names, extract constants for magic numbers, flatten deep nesting with guard clauses, separate validation/business logic/storage into modular files, and refactor code smells before adding new features.",
      keyDefinitions: [
        { term: "Clean Code", definition: "Code that communicates intent clearly, separates concerns cleanly, and can be safely modified and tested." },
        { term: "Code Smell", definition: "A surface symptom in working code warning of deeper structural or maintainability debt." },
        { term: "Refactoring", definition: "Restructuring internal code without changing external behavior." },
        { term: "Guard Clause", definition: "An early return check handling edge/invalid inputs to prevent deep nesting." }
      ],
      keyPoints: [
        "Code is read ~10x more often than it is written—clarity always beats cleverness.",
        "Booleans start with `is/has/can`; functions start with action verbs; constants use `UPPER_SNAKE_CASE`.",
        "Separate input validation, business math, and storage I/O for a scalable folder structure.",
        "Do not write comments to excuse bad names—rename the identifier instead."
      ],
      keyDifferences: [
        "Bug vs Code Smell: Bugs break current program output; code smells make future edits slow and fragile.",
        "Clean DRY vs Premature Abstraction: Consolidate genuine shared rules, not coincidental 2-line similarities."
      ]
    },

    references: [
      {
        title: "Clean Code: A Handbook of Agile Software Craftsmanship",
        publisher: "Robert C. Martin (Prentice Hall)",
        note: "Core guide to meaningful naming, small single-responsibility functions, and clean boundaries."
      },
      {
        title: "Refactoring: Improving the Design of Existing Code (2nd Edition)",
        publisher: "Martin Fowler (Addison-Wesley)",
        note: "Standard catalog of code smells (co-authored with Kent Beck) and safe refactoring mechanics."
      }
    ]
  },

  relatedTopics: ["unit-1-0", "unit-1-1", "unit-1-6", "unit-2-0"]
};

export default unit12;
