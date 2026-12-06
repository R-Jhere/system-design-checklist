const unit12 = {
  id: "unit-1-2",
  unitId: "unit-1",
  title: "Clean Coding and Code Smells",
  difficulty: "Beginner",
  estimatedMinutes: 25,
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
        "Almost any programmer can write code that a computer understands. Clean coding is about writing code that **humans** can easily read, fix, and expand weeks or years later. This lesson teaches you how to write clean, modular code, follow clear naming rules, and spot early warning signs called **code smells** before your project turns into an unmaintainable mess.",
      learningObjectives: [
        "Develop the clean coding mindset: write for future human readers, not just the compiler.",
        "Apply clear naming conventions for variables, booleans, functions, classes, and constants.",
        "Identify common code smells (long functions, magic numbers, duplication, deep nesting, god classes).",
        "Refactor messy code into small, modular functions with a scalable folder and module structure."
      ]
    },

    prerequisites: [
      {
        topic: "Basic Programming Syntax",
        reason: "Comfort reading functions, variables, conditionals (if/else), and loops in a language like JavaScript, Python, or Java."
      }
    ],

    whyNeeded: {
      problem:
        "Imagine you write a 500-line script inside one function with variables named `a`, `temp`, and `x2`. Today it works. Two months later—or when a teammate joins—nobody remembers what `x2` means or what breaks if you edit line 240. Every small bug fix creates two new bugs.",
      solution:
        "Clean coding gives your codebase clear names, short focused functions, and separated responsibilities. Knowing code smells acts like a smoke detector: it alerts you early when code structure is degrading so you can tidy it up before adding new features becomes painful."
    },

    analogy: {
      title: "A Messy Bedroom Kitchen vs A Well-Labeled Restaurant Kitchen",
      story:
        "Imagine cooking dinner in a kitchen where salt, sugar, and baking powder sit in identical unlabeled jars, knives are mixed into a single junk drawer, and dirty pots pile up in the sink. You might still manage to make one meal, but it takes twice as long and it is easy to accidentally put salt into tea.\n\nNow picture a professional kitchen: every jar has a clear label (`SALT`, `SUGAR`), prep stations are separated (chopping station, stove station, plating station), and each tool does one job well. Any new chef can walk in, immediately find ingredients, and cook safely without breaking anything.",
      mapping:
        "**Labeled jars** = meaningful variable and constant names. **Separate prep stations** = modular functions and layered project structure. **Unlabeled jars and clutter** = code smells. Unlike a physical kitchen, software also changes every week as new features are requested, so keeping structure clean directly determines how fast a team can build."
    },

    simpleExplanation:
      "At its heart, clean coding follows four simple habits:\n\n1. **Use names that explain themselves.** Never make the reader guess. Write `studentAttendancePercent` instead of `p`, and `calculateLateFee()` instead of `doStuff()`. For booleans, use questions like `isLoggedIn`, `hasPassed`, or `canSubmit`.\n\n2. **Keep each function focused on one clear job.** If a function validates input, calculates a discount, saves to a database, AND sends an email, split it into four small helpers. A reader should understand what a function does without scrolling through 150 lines.\n\n3. **Keep logic flat instead of deeply nested.** Nested `if` inside `if` inside `if` forces readers to keep many conditions in memory at once. Handle invalid cases first and return early (**guard clauses**) so the main happy path stays clear.\n\n4. **Watch out for Code Smells.** A code smell is NOT necessarily a compiler error or a crash—your program might still pass basic tests. Instead, a code smell is a *symptom* that the code is becoming rigid or hard to understand (for example: copy-pasted blocks, mysterious raw numbers like `0.18` with no explanation, or one giant class controlling everything).\n\n5. **Organize code into scalable modules.** As an app grows from 100 lines to 10,000 lines, group files by clear responsibility—such as separating user input/routes, business rules, and data storage—so changing your database does not require editing UI or business logic.",

    formalDefinition:
      "**Clean Code** is source code structured to maximize readability, clarity of intent, modularity, testability, and ease of change while minimizing accidental complexity.\n\nA **Code Smell** (a term popularized by Kent Beck and Martin Fowler) is a surface indication in source code—such as duplicated logic, oversized functions/classes, or unclear naming—that usually signals a deeper structural weakness and invites safe **refactoring** (improving internal structure without changing external behavior).",

    howItWorks: [
      {
        step: "Step 1 — Write Working Code With Clear Intent",
        detail: "Start by naming variables, functions, and constants after what they represent in the problem domain rather than generic words like `data`, `info`, or `handle`."
      },
      {
        step: "Step 2 — Spot Code Smells Early",
        detail: "Scan for warning signs: duplicated `if/else` blocks, functions longer than ~25–30 lines doing multiple tasks, unexplained magic numbers, long parameter lists, or classes doing unrelated work."
      },
      {
        step: "Step 3 — Apply Targeted Refactoring",
        detail: "Fix one smell at a time: extract helper functions, replace magic numbers with named constants, convert nested conditions to early-return guard clauses, and separate unrelated responsibilities into dedicated modules."
      },
      {
        step: "Step 4 — Verify Behavior Remains Identical",
        detail: "Re-run tests or sample inputs after every cleanup step. Clean refactoring changes *how* code is organized internally without altering *what* outputs it produces."
      }
    ],

    diagrams: [
      {
        title: "From Smelly Monolith to Scalable Modular Structure",
        caption: "Refactoring splits an overloaded function containing mixed smells into small, testable modules.",
        chart: `flowchart TD
    subgraph BAD["Before: Smelly Single Function"]
      B1["processOrder(d, t, f)\n• Cryptic names (d, t, f)\n• Magic numbers (0.18, 500)\n• Deep nested if/else\n• Validation + Tax + DB + Email mixed"]
    end

    subgraph GOOD["After: Clean Modular Structure"]
      G1["validateOrder(order)\nGuard clauses & clear errors"]
      G2["calculateTotal(items, TAX_RATE)\nNamed constants & pure logic"]
      G3["orderRepository.save(order)\nDedicated storage layer"]
      G4["emailService.sendReceipt(order)\nSeparated notification helper"]
      G1 --> G2 --> G3 --> G4
    end

    BAD -->|"Refactor Smells Step-by-Step"| GOOD`
      }
    ],

    practicalExample: {
      scenario:
        "Suppose you are building a college bookstore checkout helper. An order gets an 18% GST tax, plus free shipping when the subtotal is at least 500. Let us see what happens when requirements grow.",
      walkthrough:
        "First, notice how naming conventions alone improve clarity across languages:\n- **Variables & Functions:** `camelCase` in JS/Java (`subtotalAmount`, `calculateFinalTotal`) or `snake_case` in Python (`subtotal_amount`, `calculate_final_total`).\n- **Booleans:** Prefix with `is`, `has`, `can`, or `should` (`isEligibleForFreeShipping`).\n- **Constants:** `UPPER_SNAKE_CASE` (`GST_TAX_RATE = 0.18`, `FREE_SHIPPING_THRESHOLD = 500`).\n- **Classes:** `PascalCase` nouns (`OrderCalculator`, `InvoicePrinter`).\n\nSecond, organizing files into a scalable folder structure keeps growth clean:\n- `validators/` (input checks)\n- `services/` (pricing, tax, business rules)\n- `repositories/` (database read/write)\n- `utils/` (reusable formatting helpers)",
      codeExamples: [
        {
          title: "Scalable Modular Folder & File Example",
          language: "javascript",
          caption: "Each module owns one clear job, making future changes isolated and testable.",
          code: `// constants/pricing.js
export const GST_TAX_RATE = 0.18;
export const FREE_SHIPPING_THRESHOLD = 500;
export const STANDARD_SHIPPING_FEE = 40;

// services/pricingService.js
export function calculateShippingFee(subtotal) {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return STANDARD_SHIPPING_FEE;
}

export function calculateOrderTotal(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = subtotal * GST_TAX_RATE;
  const shipping = calculateShippingFee(subtotal);
  return { subtotal, tax, shipping, total: subtotal + tax + shipping };
}`
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Naming Conventions, Magic Numbers & Deep Nesting",
        language: "javascript",
        problem: "Calculating a student exam scholarship discount when nesting and cryptic names hide the business rules.",
        badTitle: "Smelly Code (Cryptic Names, Magic Numbers, Deep Nesting)",
        badCode: `function calc(s) {
  if (s != null) {
    if (s.m >= 85) {
      if (s.a >= 75) {
        return s.f - (s.f * 0.25);
      } else {
        return s.f;
      }
    } else {
      return s.f;
    }
  }
  return 0;
}`,
        whyBad:
          "1. `s`, `m`, `a`, `f` force the reader to guess what fields mean.\n2. `85`, `75`, and `0.25` are **magic numbers** with no context.\n3. Three levels of nested `if` blocks bury the main formula.",
        goodTitle: "Clean Code (Meaningful Names, Constants & Guard Clauses)",
        goodCode: `const MIN_SCHOLARSHIP_MARKS = 85;
const MIN_ATTENDANCE_PERCENT = 75;
const SCHOLARSHIP_DISCOUNT_RATE = 0.25;

function calculateNetTuitionFee(student) {
  if (!student) return 0;

  const hasRequiredMarks = student.marksPercent >= MIN_SCHOLARSHIP_MARKS;
  const hasRequiredAttendance = student.attendancePercent >= MIN_ATTENDANCE_PERCENT;

  if (!hasRequiredMarks || !hasRequiredAttendance) {
    return student.baseFee;
  }

  const discount = student.baseFee * SCHOLARSHIP_DISCOUNT_RATE;
  return student.baseFee - discount;
}`,
        whyGood:
          "1. Every identifier reads like plain English.\n2. Named constants make policy updates one safe line change.\n3. Guard clauses (`if (!student) return 0;`) eliminate deep nesting."
      },
      {
        principle: "Avoiding Duplicate Code & Long Functions (DRY & Modularity)",
        language: "javascript",
        problem: "Generating summary lines for both regular orders and express orders without copy-pasting formatting and total calculation logic.",
        badTitle: "Smelly Code (Copy-Pasted Logic)",
        badCode: `function printRegularReceipt(items) {
  let sum = 0;
  for (const i of items) sum += i.p * i.q;
  const tax = sum * 0.18;
  console.log("Items:", items.length, "Total:", sum + tax);
}

function printExpressReceipt(items) {
  let sum = 0;
  for (const i of items) sum += i.p * i.q;
  const tax = sum * 0.18;
  console.log("EXPRESS | Items:", items.length, "Total:", sum + tax + 99);
}`,
        whyBad:
          "If the tax rate changes from 18% to 12%, you have to remember to update two places. Updating only one creates an inconsistent billing bug.",
        goodTitle: "Clean Code (Shared Pure Helper + Single Source of Truth)",
        goodCode: `const TAX_RATE = 0.18;
const EXPRESS_FEE = 99;

function computeSubtotalWithTax(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return subtotal * (1 + TAX_RATE);
}

function formatReceipt(items, { isExpress = false } = {}) {
  const baseTotal = computeSubtotalWithTax(items);
  const finalTotal = isExpress ? baseTotal + EXPRESS_FEE : baseTotal;
  const prefix = isExpress ? "EXPRESS | " : "";
  return \`\${prefix}Items: \${items.length}, Total: \${finalTotal.toFixed(2)}\`;
}`,
        whyGood:
          "Tax calculation lives in one reusable function (`computeSubtotalWithTax`). Printing and pricing are clean, predictable, and easy to unit test."
      }
    ],

    realWorldApplications: [
      {
        context: "Team Code Reviews & Pull Requests",
        description: "Engineering teams use style guides and linters (such as ESLint or Pylint) to enforce consistent naming, limit function complexity, and catch dead code before merging."
      },
      {
        context: "Preparing Codebases for New Features",
        description: "Before adding a new payment gateway or notification channel, teams refactor duplicated conditions and god classes so the new feature plugs in cleanly."
      }
    ],

    advantages: [
      "Faster debugging: clear names and small functions narrow down bugs in seconds.",
      "Safer changes: modular code prevents fixing one feature from breaking another.",
      "Easier testing: pure, single-purpose helpers are trivial to unit test.",
      "Smooth onboarding: new team members understand intent without asking the original author."
    ],

    limitations: [
      "Refactoring takes short-term discipline and time when rushing to meet a deadline.",
      "Excessive splitting ('over-modularization') into dozens of 1-line files can scatter simple logic and hurt readability.",
      "Refactoring legacy code without automated tests can accidentally introduce behavioral bugs."
    ],

    tradeOffs: [
      "Balance **DRY (Don't Repeat Yourself)** with **Clarity**: duplicate two trivial lines if forcing them into one over-complicated generic function makes both cases harder to read.",
      "Avoid **premature abstraction**: write clear, straightforward code first, and extract shared abstractions once genuine repetition or complexity appears."
    ],

    comparisons: [
      {
        title: "Common Code Smells & How to Fix Them",
        headers: ["Code Smell", "Warning Sign", "Clean Refactoring Fix"],
        rows: [
          ["Long Method / Function", "A single function spans 50–200+ lines and handles multiple unrelated tasks.", "Extract smaller, well-named helper functions (Extract Method)."],
          ["Duplicate Code", "Same calculation or validation block copy-pasted in multiple files.", "Move shared logic into one reusable helper or utility function."],
          ["Magic Numbers / Strings", "Unexplained literals like `0.18`, `86400`, or status `'X'` embedded in logic.", "Replace with descriptive `UPPER_SNAKE_CASE` constants or enums."],
          ["God Class / Large Class", "One giant class holds all state, UI logic, DB calls, and business rules.", "Split by responsibility into focused classes/modules."],
          ["Deep Nesting", "Multiple nested `if/for` levels creating an arrow-shaped block of code.", "Invert conditions into early-return guard clauses."],
          ["Dead Code", "Unused variables, unreachable branches, or commented-out old blocks.", "Delete safely (version control like Git preserves history)."],
          ["Long Parameter List", "Functions taking 6–10 separate arguments.", "Group related inputs into a clear configuration/request object."]
        ]
      },
      {
        title: "Standard Naming Conventions Reference",
        headers: ["Code Element", "Rule / Pattern", "Good Example vs Poor Example"],
        rows: [
          ["Variable", "Descriptive noun phrase", "`studentScore` instead of `s` or `val`"],
          ["Boolean", "Predicate starting with `is / has / can`", "`isEmailVerified` instead of `flag`"],
          ["Function / Method", "Action verb + target object", "`fetchUserProfile()` instead of `user()`"],
          ["Class / Type", "Singular noun in `PascalCase`", "`InvoiceGenerator` instead of `doInvoice`"],
          ["Constant", "`UPPER_SNAKE_CASE` for fixed configuration", "`MAX_RETRY_COUNT = 3` instead of `3` inline"]
        ]
      }
    ],

    commonMistakes: [
      "Writing noisy comments to explain confusing variable names (`// d is days elapsed`) instead of simply renaming `d` to `daysElapsed`.",
      "Confusing clever, dense one-liners with clean code—readable 4-line code beats a cryptic 1-line expression.",
      "Leaving commented-out dead code 'just in case' instead of relying on Git history.",
      "Thinking clean code means making everything a class or abstraction even when a simple function works better."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What is a code smell, and how is it different from a syntax or runtime bug?",
        hint: "Explain that code smells are structural warning signs in working code, whereas bugs cause incorrect output or crashes."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain five common code smells with brief examples and state how each can be refactored.",
        hint: "Cover Long Function, Duplicate Code, Magic Numbers, Deep Nesting, and God Class with concrete fixes."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why do naming conventions and modular folder structure matter as a software project scales?",
        hint: "Connect self-documenting names, isolated module responsibilities, reduced ripple effects, and easier testing/onboarding."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Scenario",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Discuss the clean coding mindset in detail. Show a realistic messy function exhibiting multiple code smells and refactor it step-by-step into clean, modular, scalable code.",
        hint: "Define clean code, list principles (naming, small functions, guard clauses, DRY, modularity), show bad snippet, refactor step-by-step, and explain structural benefits."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Define Clean Code.",
          answer:
            "**Clean Code** is source code written with clear naming, small focused functions, minimal complexity, and modular organization so any developer can easily read, understand, test, and modify it safely."
        },
        {
          question: "What are Magic Numbers? Give an example.",
          answer:
            "A **magic number** is an unexplained numeric literal used directly inside logic (e.g., `price * 0.18`). Replacing it with a named constant like `GST_TAX_RATE = 0.18` makes the intent self-explanatory and updates easier."
        }
      ],
      fiveMark: `**Definition:**
A **Code Smell** is a surface indicator in source code that points to a deeper design or readability problem. Unlike a bug, code with smells often compiles and runs, but becomes fragile and expensive to change later.

**Five Common Code Smells and Fixes:**
1. **Long Function:** A function doing validation, calculation, and persistence in 100+ lines.
   - *Fix:* Extract focused helper functions, each performing one clear step.
2. **Duplicate Code:** Identical logic copy-pasted across multiple places.
   - *Fix:* Extract one shared helper function (DRY principle) so rules change in one place.
3. **Magic Numbers:** Unexplained constants like \`86400\` or \`0.18\` in formulas.
   - *Fix:* Declare descriptive constants like \`SECONDS_PER_DAY\` or \`TAX_RATE\`.
4. **Deep Nesting:** Nested \`if/else\` ladders hiding the main logic.
   - *Fix:* Use early-return **guard clauses** to handle invalid inputs first.
5. **God Class:** One giant class managing UI, business logic, and database queries.
   - *Fix:* Split into modular classes/layers with distinct responsibilities.`,
      tenMark: `**1. Clean Coding Mindset:**
Software is written once but read and modified dozens of times by teammates and future maintainers. The clean coding mindset treats readability, clarity of intent, and ease of safe modification as primary engineering goals alongside correctness.

**2. Core Pillars of Clean, Maintainable & Scalable Code:**
- **Meaningful Naming Conventions:** Use domain nouns for variables/classes (\`OrderInvoice\`), action verbs for functions (\`calculateDiscount()\`), \`is/has/can\` prefixes for booleans (\`isEligible\`), and \`UPPER_SNAKE_CASE\` for constants.
- **Small, Single-Purpose Functions:** Each function should operate at one clear level of abstraction with shallow nesting via guard clauses.
- **Avoiding Code Smells:** Actively eliminate duplication (DRY), magic numbers, dead code, long parameter lists, and god classes.
- **Scalable Code Structure:** Separate concerns across clear modules/directories (e.g., validation, domain/business logic, data access/repositories, and utilities) so changes in one layer do not cascade across the whole app.

**3. Example — Messy Code vs Clean Refactored Code:**
*Before (Smells: cryptic names, magic numbers, deep nesting, mixed concerns):*
\`\`\`javascript
function p(u, a) {
  if (u != null) {
    if (u.act) {
      if (a > 1000) return a - a * 0.1;
      else return a;
    }
  }
  return 0;
}
\`\`\`

*After (Clean: constants, descriptive names, guard clauses):*
\`\`\`javascript
const MIN_DISCOUNT_ORDER_AMOUNT = 1000;
const ACTIVE_MEMBER_DISCOUNT_RATE = 0.10;

function calculatePayableAmount(user, orderAmount) {
  if (!user || !user.isActive) return 0;
  if (orderAmount <= MIN_DISCOUNT_ORDER_AMOUNT) return orderAmount;
  return orderAmount * (1 - ACTIVE_MEMBER_DISCOUNT_RATE);
}
\`\`\`

**4. Conclusion:**
Following clean coding practices and catching code smells early keeps velocity high as projects scale, lowers defect rates, and makes automated testing straightforward.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Clean code optimizes for human readability and safe change. Name things clearly, keep functions short and flat with guard clauses, separate business logic from storage/UI for scalability, and refactor code smells (long methods, duplication, magic numbers, god classes) early.",
      keyDefinitions: [
        {
          term: "Clean Code",
          definition: "Code that clearly communicates intent, stays modular and testable, and can be safely modified by others."
        },
        {
          term: "Code Smell",
          definition: "A surface symptom in working code indicating deeper structural/maintainability issues."
        },
        {
          term: "Refactoring",
          definition: "Improving internal code structure without changing external observable behavior."
        },
        {
          term: "Guard Clause",
          definition: "An early return check for edge/invalid cases that prevents deep `if/else` nesting."
        }
      ],
      keyPoints: [
        "Use verbs for functions, singular nouns for classes, `is/has/can` for booleans, and `UPPER_SNAKE_CASE` for constants.",
        "Code smells are not syntax errors—they warn that future edits will be slow and error-prone.",
        "Separate validation, business logic, and data persistence for a scalable folder structure.",
        "Never replace meaningful names with explanatory comments; fix the name instead."
      ],
      keyDifferences: [
        "Bug vs Code Smell: Bugs break current functionality; code smells hinder future maintainability and scalability.",
        "Refactoring vs Rewriting: Refactoring improves structure in small safe steps preserving behavior; rewriting starts over from scratch."
      ]
    },

    references: [
      {
        title: "Clean Code: A Handbook of Agile Software Craftsmanship",
        publisher: "Robert C. Martin (Prentice Hall)",
        note: "Foundational book covering meaningful naming, small functions, formatting, and code smells."
      },
      {
        title: "Refactoring: Improving the Design of Existing Code (2nd Edition)",
        publisher: "Martin Fowler (Addison-Wesley)",
        note: "Authoritative catalog of code smells (with Kent Beck) and safe refactoring techniques."
      }
    ]
  },

  relatedTopics: ["unit-1-0", "unit-1-1", "unit-1-6", "unit-2-0"]
};

export default unit12;
