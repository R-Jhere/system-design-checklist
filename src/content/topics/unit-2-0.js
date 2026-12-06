const unit20 = {
  id: "unit-2-0",
  unitId: "unit-2",
  title: "All five SOLID principles (SRP, OCP, LSP, ISP, DIP)",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["solid", "srp", "ocp", "lsp", "isp", "dip", "object oriented design", "clean architecture"],
  syllabusAlignment: [
    "Single Responsibility Principle (SRP)",
    "Open/Closed Principle (OCP)",
    "Liskov Substitution Principle (LSP)",
    "Interface Segregation Principle (ISP)",
    "Dependency Inversion Principle (DIP)"
  ],

  sections: {
    introduction: {
      summary:
        "When you build a small student project with 2 classes, almost any design works. When a system grows to 50 classes and requirements change every week, poorly structured classes become fragile—changing one feature breaks three unrelated features. **SOLID** is a set of five object-oriented design principles that keep code modular, easy to extend, and safe to change.",
      learningObjectives: [
        "Explain what each letter of SOLID stands for in simple everyday words.",
        "Spot SOLID violations in real code (fragile if/else chains, bloated interfaces, tight coupling).",
        "Refactor bad object-oriented designs into clean, maintainable implementations for all 5 principles.",
        "Write structured 2-mark, 5-mark, and 10-mark university exam answers with code and diagrams."
      ]
    },

    prerequisites: [
      {
        topic: "Four OOP Pillars (unit-1-0)",
        reason: "SOLID builds directly on encapsulation, abstraction, inheritance, and polymorphism."
      },
      {
        topic: "Clean Coding & Code Smells (unit-1-2)",
        reason: "Recognizing smells like God Classes and long conditionals helps you see why SOLID is needed."
      }
    ],

    whyNeeded: {
      problem:
        "Imagine building an e-commerce app where one `Order` class calculates prices, writes SQL queries, formats PDF invoices, AND hardcodes Stripe payments. When the business adds UPI payments or changes database tables, you must edit the core `Order` class again and again—risking bugs in working pricing logic.",
      solution:
        "The five SOLID principles separate responsibilities (**SRP**), let you add new behaviors without rewriting tested code (**OCP**), ensure subclasses never surprise callers (**LSP**), keep interfaces lean (**ISP**), and connect components through abstractions instead of rigid concrete classes (**DIP**)."
    },

    analogy: {
      title: "A Modern Home With Standardized Electrical Wall Sockets",
      story:
        "Think about the electrical sockets in your home:\n\n- **SRP:** The toaster only toasts bread, the fridge only cools food, and the breaker box only protects circuits—none of them tries to do all three jobs.\n- **OCP:** When you buy a new laptop charger, you plug it into the existing wall socket without breaking open the wall to rewire your house.\n- **LSP:** Any certified 3-pin appliance (lamp, fan, charger) safely fits the socket and works without blowing a fuse.\n- **ISP:** A desk lamp only uses a simple 2-pin power plug—it is not forced to wire up an industrial 3-phase factory connector it does not need.\n- **DIP:** Your house wiring connects to a standard socket interface, not permanently soldered inside a single brand of lamp.",
      mapping:
        "In software, **wall sockets** are interfaces/abstractions, **appliances** are concrete implementations, and **rewiring the wall** is modifying tested core code every time a requirement changes."
    },

    simpleExplanation:
      "Here is all of **SOLID** in plain English before looking at the formal rules:\n\n1. **S — Single Responsibility Principle (SRP):** Give each class or module *one clear reason to change*. If billing rules change, only the billing class should change—not the email sender or database logger.\n\n2. **O — Open/Closed Principle (OCP):** When adding a new payment mode or discount rule, you should *plug in a new class* instead of editing a giant `if / else` ladder inside existing tested code.\n\n3. **L — Liskov Substitution Principle (LSP):** If your code expects a parent type (like `Bird` or `Notification`), every child class (`Sparrow`, `EmailNotification`) must behave safely as a true drop-in replacement—never breaking expectations or throwing surprise errors.\n\n4. **I — Interface Segregation Principle (ISP):** Never force a class to implement huge interfaces packed with methods it does not use. Split one fat interface into small, focused ones.\n\n5. **D — Dependency Inversion Principle (DIP):** High-level business logic (like `CheckoutService`) should depend on an abstraction (like `PaymentGateway`), not directly on a low-level concrete tool (like `MySQLDatabase` or `StripeSDK`). That way you can swap tools cleanly.",

    formalDefinition:
      "**SOLID** is an acronym coined from Robert C. Martin's object-oriented design principles (naming credited to Michael Feathers):\n\n- **SRP:** A class should have one, and only one, reason to change (one cohesive responsibility/actor).\n- **OCP:** Software entities (classes, modules, functions) should be *open for extension*, but *closed for modification*.\n- **LSP (Barbara Liskov):** Objects of a superclass shall be replaceable with objects of its subclasses without breaking the correctness of the program.\n- **ISP:** Clients should not be forced to depend upon interfaces they do not use.\n- **DIP:** High-level modules should not depend on low-level modules; both should depend on abstractions. Abstractions should not depend on details; details should depend on abstractions.",

    howItWorks: [
      {
        step: "1. Isolate Responsibilities (SRP)",
        detail: "Identify different stakeholders or reasons a class changes (e.g., finance team rules vs database schema vs UI formatting) and split them into separate classes."
      },
      {
        step: "2. Introduce Polymorphic Extension Points (OCP)",
        detail: "Replace growing `if/else` or `switch` chains over types with a shared interface/base contract so new variants live in new classes."
      },
      {
        step: "3. Honor Behavioral Contracts (LSP)",
        detail: "Verify that every subclass keeps the preconditions, postconditions, and expected behavior of its parent—never throwing unsupported exceptions for inherited methods."
      },
      {
        step: "4. Split Fat Contracts by Client Need (ISP)",
        detail: "Break large multi-role interfaces (e.g., `Machine` with print/scan/fax) into small capability interfaces (`Printer`, `Scanner`) so simple classes only implement what applies."
      },
      {
        step: "5. Inject Abstractions Rather Than Concrete Tools (DIP)",
        detail: "Pass dependencies (database repositories, payment clients) into high-level services via constructors/parameters matching an interface rather than instantiating concrete classes with `new` inside business logic."
      }
    ],

    diagrams: [
      {
        title: "Dependency Inversion & Open/Closed Architecture (Class View)",
        caption: "CheckoutService depends on the PaymentProcessor abstraction rather than concrete Stripe or UPI classes, allowing new payment methods without touching CheckoutService.",
        chart: `classDiagram
    class CheckoutService {
      -PaymentProcessor processor
      +processOrder(amount)
    }
    class PaymentProcessor {
      <<interface>>
      +pay(amount)
    }
    class UpiProcessor {
      +pay(amount)
    }
    class CardProcessor {
      +pay(amount)
    }
    CheckoutService --> PaymentProcessor : depends on abstraction (DIP)
    PaymentProcessor <|.. UpiProcessor : extends behavior (OCP)
    PaymentProcessor <|.. CardProcessor : extends behavior (OCP)`
      },
      {
        title: "How All Five SOLID Principles Fit Together",
        caption: "Each principle addresses a distinct structural failure mode in growing software systems.",
        chart: `flowchart LR
    S["SRP\nOne reason to change\nSplit bloated classes"] --> O["OCP\nAdd via extension\nAvoid editing tested code"]
    O --> L["LSP\nSafe substitution\nSubclasses honor contracts"]
    L --> I["ISP\nLean interfaces\nNo forced unused methods"]
    I --> D["DIP\nDepend on abstractions\nPlug-and-play dependencies"]`
      }
    ],

    practicalExample: {
      scenario:
        "Below are five focused **Bad Design vs Improved Design** refactoring examples—one for each SOLID principle—so you can see exactly what breaks in practice and how each principle fixes it.",
      walkthrough:
        "Read each of the five examples in the section below carefully. Notice a common theme: none of the bad designs cause syntax errors! They fail only when requirements evolve—when you add a new discount type, add a new bird or document type, or switch databases during testing."
    },

    badVsGoodExamples: [
      {
        principle: "1. Single Responsibility Principle (SRP)",
        language: "javascript",
        problem: "A `StudentReport` class both computes final grades AND saves files to disk AND formats HTML emails.",
        badTitle: "Violates SRP (Three Unrelated Responsibilities)",
        badCode: `class StudentReport {
  calculateGrade(marks) {
    return marks >= 40 ? "PASS" : "FAIL";
  }

  formatHtml(student, grade) {
    return \`<h1>\${student.name}: \${grade}</h1>\`;
  }

  saveToDatabase(student, grade) {
    // SQL INSERT query directly inside report class
  }
}`,
        whyBad:
          "If grading policy changes, email styling changes, OR the database changes, developers must edit the exact same `StudentReport` file—causing merge conflicts and accidental regressions.",
        goodTitle: "Follows SRP (Separated Cohesive Classes)",
        goodCode: `class GradeCalculator {
  calculate(marks) {
    return marks >= 40 ? "PASS" : "FAIL";
  }
}

class ReportHtmlFormatter {
  format(student, grade) {
    return \`<h1>\${student.name}: \${grade}</h1>\`;
  }
}

class StudentRepository {
  saveGrade(studentId, grade) {
    // Persistence logic isolated here
  }
}`,
        whyGood:
          "Each class has **one reason to change**. You can test `GradeCalculator` purely in memory without touching a database or HTML strings."
      },
      {
        principle: "2. Open/Closed Principle (OCP)",
        language: "javascript",
        problem: "An e-commerce checkout calculates discounts for different user tiers (`REGULAR`, `PREMIUM`, and soon `STUDENT`).",
        badTitle: "Violates OCP (Must Modify Existing Function for Every New Tier)",
        badCode: `class DiscountCalculator {
  getDiscount(customerType, amount) {
    if (customerType === "REGULAR") return amount * 0.05;
    if (customerType === "PREMIUM") return amount * 0.20;
    // Adding STUDENT requires editing this tested class!
    return 0;
  }
}`,
        whyBad:
          "Every new discount campaign forces you to reopen and edit `DiscountCalculator`, risking bugs in existing `REGULAR` or `PREMIUM` tiers.",
        goodTitle: "Follows OCP (Extend by Adding New Discount Rules)",
        goodCode: `class RegularDiscount {
  apply(amount) { return amount * 0.05; }
}

class PremiumDiscount {
  apply(amount) { return amount * 0.20; }
}

// New requirement added WITHOUT modifying DiscountCalculator:
class StudentDiscount {
  apply(amount) { return amount * 0.15; }
}

class DiscountCalculator {
  getDiscount(strategy, amount) {
    return strategy.apply(amount);
  }
}`,
        whyGood:
          "`DiscountCalculator` is **closed for modification** (never edited when new tiers arrive) yet **open for extension** by passing a new discount object implementing `apply(amount)`."
      },
      {
        principle: "3. Liskov Substitution Principle (LSP)",
        language: "javascript",
        problem: "Modeling birds or shapes where a subclass breaks an assumption promised by its parent class.",
        badTitle: "Violates LSP (Penguin Throws Surprise Error for Bird.fly())",
        badCode: `class Bird {
  fly() { return "Flying high!"; }
}

class Penguin extends Bird {
  fly() {
    throw new Error("Penguins cannot fly!");
  }
}

function makeBirdFly(bird) {
  return bird.fly(); // Crashes if passed a Penguin!
}`,
        whyBad:
          "`makeBirdFly` trusts any `Bird` can `fly()`. Passing a `Penguin` crashes the program—meaning `Penguin` is NOT a safe substitute for `Bird`.",
        goodTitle: "Follows LSP (Model Shared Capabilities Accurately)",
        goodCode: `class Bird {
  eat() { return "Eating..."; }
}

class FlyingBird extends Bird {
  fly() { return "Flying high!"; }
}

class Sparrow extends FlyingBird {}
class Penguin extends Bird {
  swim() { return "Swimming fast!"; }
}

function makeBirdFly(flyingBird) {
  return flyingBird.fly(); // Only accepts birds that genuinely fly
}`,
        whyGood:
          "Every `FlyingBird` subclass (`Sparrow`, `Eagle`) guarantees `fly()` works without crashing, and `Penguin` is still a valid `Bird` without broken promises."
      },
      {
        principle: "4. Interface Segregation Principle (ISP)",
        language: "javascript",
        problem: "A multi-function office printer interface includes `print()`, `scan()`, and `fax()`, which breaks simple home printers.",
        badTitle: "Violates ISP (Fat Interface Forces Dummy Methods)",
        badCode: `// Conceptual contract: Machine = { print, scan, fax }
class BasicInkjetPrinter {
  print(doc) { return \`Printing \${doc}\`; }
  scan() { throw new Error("Scan not supported"); }
  fax() { throw new Error("Fax not supported"); }
}`,
        whyBad:
          "`BasicInkjetPrinter` is forced to define `scan()` and `fax()` just to satisfy a bloated contract, polluting the codebase with unused/throwing methods.",
        goodTitle: "Follows ISP (Focused Role Interfaces)",
        goodCode: `// Split into small capability contracts:
// Printable = { print }, Scannable = { scan }, Faxable = { fax }

class BasicInkjetPrinter {
  print(doc) { return \`Printing \${doc}\`; }
}

class AllInOneOfficePrinter {
  print(doc) { return \`Printing \${doc}\`; }
  scan(doc) { return \`Scanning \${doc}\`; }
  fax(doc) { return \`Faxing \${doc}\`; }
}`,
        whyGood:
          "Each printer only implements the capabilities it genuinely supports. Clients needing only printing depend only on `Printable`."
      },
      {
        principle: "5. Dependency Inversion Principle (DIP)",
        language: "javascript",
        problem: "A notification service hardcodes `GmailClient` directly inside itself.",
        badTitle: "Violates DIP (High-Level Logic Hardwired to Low-Level Detail)",
        badCode: `class GmailClient {
  sendEmail(to, msg) { /* SMTP call */ }
}

class OrderNotifier {
  constructor() {
    this.mailer = new GmailClient(); // Tight coupling!
  }
  notify(user, message) {
    this.mailer.sendEmail(user.email, message);
  }
}`,
        whyBad:
          "You cannot switch to AWS SES, SMS alerts, or a fake test double in unit tests without rewriting `OrderNotifier`.",
        goodTitle: "Follows DIP (Depend on Abstraction via Dependency Injection)",
        goodCode: `// Abstraction contract: sender must expose send(recipient, message)
class EmailSender {
  send(recipient, message) { /* SMTP / SES call */ }
}

class SmsSender {
  send(recipient, message) { /* SMS API call */ }
}

class OrderNotifier {
  constructor(messageSender) {
    this.messageSender = messageSender; // Injected abstraction
  }
  notify(recipient, message) {
    this.messageSender.send(recipient, message);
  }
}`,
        whyGood:
          "`OrderNotifier` knows nothing about SMTP or SMS internals. Swapping channels or passing a mock sender in tests takes zero edits to `OrderNotifier`."
      }
    ],

    realWorldApplications: [
      {
        context: "Payment & Notification Plugins (OCP + DIP)",
        description: "Checkout engines define a `PaymentGateway` interface so adding Stripe, Razorpay, or PayPal only adds a new adapter module without rewriting order workflows."
      },
      {
        context: "Unit Testing & Mocking (SRP + DIP)",
        description: "Because business services depend on repository abstractions injected at runtime, tests pass fast in-memory mocks instead of requiring a live SQL server."
      }
    ],

    advantages: [
      "Dramatically lowers change risk: adding features rarely requires editing working core code.",
      "Makes code naturally unit-testable through dependency injection and small classes.",
      "Clarifies boundaries between business rules and infrastructure details (DB, email, APIs).",
      "Provides a shared design vocabulary in LLD interviews and team code reviews."
    ],

    limitations: [
      "Over-applying SOLID on tiny scripts creates unnecessary interfaces and boilerplate ('over-engineering').",
      "Adding abstractions too early before understanding real variation points can scatter simple logic across many files."
    ],

    tradeOffs: [
      "**Simplicity vs Extensibility:** If a class truly only ever has one implementation (e.g., an internal math helper), do not create an interface for DIP/OCP prematurely. Apply abstractions where variation or external dependencies exist."
    ],

    comparisons: [
      {
        title: "All Five SOLID Principles at a Glance",
        headers: ["Principle", "Core Idea in One Line", "Warning Sign of Violation", "Typical Fix"],
        rows: [
          ["SRP — Single Responsibility", "One class, one reason to change.", "God class mixing UI, DB, and business math.", "Split into cohesive single-purpose classes."],
          ["OCP — Open/Closed", "Extend via new code, not editing old code.", "Long growing `if/else` or `switch` on type.", "Extract polymorphic interface / Strategy."],
          ["LSP — Liskov Substitution", "Subclasses safely replace parent types.", "Subclass throws `NotSupported` or alters parent promise.", "Fix inheritance hierarchy or prefer composition."],
          ["ISP — Interface Segregation", "Keep interfaces small and role-specific.", "Classes forced to implement empty/throwing methods.", "Split large interface into smaller focused ones."],
          ["DIP — Dependency Inversion", "Depend on abstractions, not concrete tools.", "Business class runs `new MySQLDatabase()` inside.", "Accept abstraction via constructor injection."]
        ]
      }
    ],

    commonMistakes: [
      "Thinking SRP means 'a class should only have one method'—SRP means one cohesive *responsibility/actor*, which may involve several closely related methods.",
      "Thinking OCP means 'you can never fix a bug in existing code'—OCP means designing extension points for *new variants* so normal feature growth does not rewrite core logic.",
      "Confusing DIP (design principle: depend on abstractions) with Dependency Injection (the technique of passing dependencies from outside).",
      "Breaking LSP with classic inheritance traps like `Square extends Rectangle` (mutating width unexpectedly changes height, breaking caller assumptions)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "State the Open/Closed Principle (OCP) and explain what 'open for extension, closed for modification' means.",
        hint: "Explain adding new behavior via new classes/implementations without rewriting existing tested code."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the Liskov Substitution Principle (LSP) with a clear violating example and its refactored fix.",
        hint: "Show `Bird`/`Penguin` or `Rectangle`/`Square` violation and fix by separating capabilities."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "How do the Interface Segregation Principle (ISP) and Single Responsibility Principle (SRP) differ yet complement each other?",
        hint: "SRP focuses on class cohesion (one reason to change); ISP focuses on client-facing interface size (no forced unused methods)."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain all five SOLID principles with suitable real-world examples showing bad design versus improved design for each.",
        hint: "Walk through SRP, OCP, LSP, ISP, DIP systematically with definitions, bad vs good code/structure, and diagram."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What does the Single Responsibility Principle (SRP) state?",
          answer:
            "SRP states that **a class or module should have one, and only one, reason to change**, meaning it should encapsulate a single cohesive responsibility rather than mixing unrelated concerns like business logic, formatting, and database persistence."
        },
        {
          question: "State the Dependency Inversion Principle (DIP).",
          answer:
            "DIP states that **high-level modules should not depend on low-level modules; both should depend on abstractions**, and abstractions should not depend on implementation details."
        }
      ],
      fiveMark: `**Overview of SOLID:**
SOLID is a set of five object-oriented design principles introduced to build maintainable, loosely coupled, and extensible software systems:

1. **S — Single Responsibility Principle (SRP):** A class should have only one reason to change. *Example:* Separate \`InvoiceCalculator\` from \`InvoiceRepository\`.
2. **O — Open/Closed Principle (OCP):** Software entities should be open for extension but closed for modification. *Example:* Add a new \`UpiPayment\` class implementing \`PaymentProcessor\` instead of editing \`if/else\` blocks in \`Checkout\`.
3. **L — Liskov Substitution Principle (LSP):** Subtypes must be safely substitutable for their base types without breaking correctness. *Example:* Do not force \`Penguin\` to inherit \`fly()\` from \`Bird\`.
4. **I — Interface Segregation Principle (ISP):** Clients must not be forced to depend on methods they do not use. *Example:* Split \`Machine\` into \`Printer\` and \`Scanner\`.
5. **D — Dependency Inversion Principle (DIP):** Depend on abstractions rather than concrete classes. *Example:* Pass a \`Database\` interface into \`UserService\` instead of hardcoding \`MySQLDatabase\`.`,
      tenMark: `**1. Introduction:**
As object-oriented applications grow, tightly coupled classes become rigid and fragile. **SOLID** defines five complementary principles that keep modules cohesive, extensible, and safe to refactor.

**2. Detailed Explanation With Bad vs Improved Designs:**

- **S — Single Responsibility Principle (SRP):** A class should own one responsibility (one actor/reason to change).
  - *Bad:* \`Report\` calculates marks, builds HTML, and runs SQL inserts.
  - *Good:* Split into \`GradeCalculator\`, \`ReportFormatter\`, and \`StudentRepository\`.

- **O — Open/Closed Principle (OCP):** Open for extension, closed for modification.
  - *Bad:* \`calculateDiscount(type)\` uses an expanding \`if/else\` chain for \`REGULAR\`, \`PREMIUM\`, \`VIP\`.
  - *Good:* Define \`DiscountRule.apply(amount)\` and pass \`VipDiscount\`, \`StudentDiscount\`, etc., without modifying \`calculateDiscount\`.

- **L — Liskov Substitution Principle (LSP):** Subclasses must preserve parent behavioral contracts.
  - *Bad:* \`Penguin extends Bird\` throws an exception inside \`fly()\`, crashing callers expecting any \`Bird\` to fly.
  - *Good:* Separate \`FlyingBird\` (with \`fly()\`) from base \`Bird\`.

- **I — Interface Segregation Principle (ISP):** Prefer small, focused interfaces over one fat interface.
  - *Bad:* \`SmartDevice\` requires \`print()\`, \`scan()\`, and \`fax()\` even for a basic printer.
  - *Good:* Split into \`Printable\`, \`Scannable\`, and \`Faxable\`.

- **D — Dependency Inversion Principle (DIP):** High-level business logic and low-level details both depend on abstractions.
  - *Bad:* \`OrderService\` creates \`new StripeClient()\` directly inside its method.
  - *Good:* \`OrderService\` accepts a \`PaymentGateway\` abstraction via constructor injection.

**3. Architecture Flow:**
\`CheckoutService (High-Level)\` → \`PaymentGateway (Interface)\` ← \`StripeGateway / UpiGateway (Low-Level Details)\`

**4. Conclusion:**
Applying SOLID together prevents code rot, enables safe feature extension, simplifies unit testing, and forms the foundation for design patterns like Strategy, Factory, Decorator, and Adapter.`
    },

    quickRevision: {
      oneMinuteSummary:
        "**S**RP: one job/actor per class. **O**CP: extend via new classes, don't edit old `if/else` chains. **L**SP: child classes never break parent promises. **I**SP: many small interfaces beat one fat interface. **D**IP: depend on abstractions (interfaces), not concrete tools.",
      keyDefinitions: [
        { term: "SRP", definition: "One class, one cohesive responsibility / reason to change." },
        { term: "OCP", definition: "Open for extension, closed for modification." },
        { term: "LSP", definition: "Subclasses must be safely usable wherever parent types are expected." },
        { term: "ISP", definition: "Do not force classes to depend on methods they do not use." },
        { term: "DIP", definition: "High-level logic and low-level implementations both depend on abstractions." }
      ],
      keyPoints: [
        "SRP isolates change impact; OCP + DIP allow plugging in new implementations safely.",
        "Throwing `NotImplementedError` in a subclass method is a classic LSP or ISP red flag.",
        "DIP is a design rule; Dependency Injection is the wiring mechanism that supplies the dependency."
      ],
      keyDifferences: [
        "SRP vs ISP: SRP applies to class implementation responsibilities; ISP applies to the contract exposed to clients.",
        "OCP vs Strategy Pattern: OCP is the design goal; Strategy/polymorphism is a common way to achieve it."
      ]
    },

    references: [
      {
        title: "Agile Software Development, Principles, Patterns, and Practices",
        publisher: "Robert C. Martin (Prentice Hall)",
        note: "Primary text introducing and compiling the five SOLID principles."
      },
      {
        title: "Clean Architecture: A Craftsman's Guide to Software Structure and Design",
        publisher: "Robert C. Martin (Pearson)",
        note: "Chapter-by-chapter explanation of SRP, OCP, LSP, ISP, and DIP at module/component level."
      },
      {
        title: "A Behavioral Notion of Subtyping (1994)",
        publisher: "Barbara H. Liskov & Jeannette M. Wing (ACM TOPLAS)",
        note: "Foundational computer science paper defining the Liskov Substitution Principle."
      }
    ]
  },

  relatedTopics: ["unit-1-0", "unit-1-1", "unit-1-2", "unit-2-1", "unit-2-4"]
};

export default unit20;
