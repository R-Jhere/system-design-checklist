const unit20 = {
  id: "unit-2-0",
  unitId: "unit-2",
  title: "All five SOLID principles (SRP, OCP, LSP, ISP, DIP)",
  difficulty: "Intermediate",
  estimatedMinutes: 40,
  keywords: ["solid", "srp", "ocp", "lsp", "isp", "dip", "object oriented design", "dependency inversion"],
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
        "When you write a 100-line class project, almost any class design feels fine. Once a real codebase grows to dozens of classes and requirements change every month, rigid code breaks in surprising places—changing how you store orders breaks PDF invoices, and adding UPI payments breaks credit card checkout.\n\n**SOLID** is a set of five practical object-oriented design principles that tell you **where to draw boundaries** between classes and interfaces so new features plug in safely instead of forcing risky edits everywhere.",
      learningObjectives: [
        "Explain the real engineering problem solved by each of SRP, OCP, LSP, ISP, and DIP.",
        "Spot tight coupling, fragile `if/else` chains, broken inheritance, and bloated interfaces in code.",
        "Refactor bad designs into clean, extensible C++, Python, and C implementations.",
        "Draw and explain SOLID class and dependency diagrams for 5-mark and 10-mark exam answers."
      ]
    },

    prerequisites: [
      {
        topic: "Four OOP Pillars (unit-1-0)",
        reason: "SOLID relies on abstraction, encapsulation, inheritance, and polymorphism (virtual dispatch)."
      },
      {
        topic: "Clean Coding & Code Smells (unit-1-2)",
        reason: "Code smells like God Classes and repeated conditionals are often symptoms of SOLID violations."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose you build an `OrderService` that calculates invoice totals, hardcodes `new MySQLDatabase()` inside its methods, checks customer discounts with a growing `if/else` chain, and formats HTML emails. Now three realistic changes arrive:\n1. Management switches the database from MySQL to PostgreSQL.\n2. Marketing adds a new `STUDENT` discount tier.\n3. QA wants fast unit tests without booting a live database server.\n\nBecause every concern is wired directly inside `OrderService`, every change forces you to reopen and edit core business code—creating merge conflicts and regressions.",
      solution:
        "SOLID decouples *what* your core business logic wants to do from *how* external tools or future variants do it. **SRP** keeps each class focused on one actor/reason to change. **OCP** lets new variants plug in via new classes. **LSP** guarantees subclasses honor parent promises. **ISP** keeps interfaces lean. **DIP** points dependencies toward abstractions rather than concrete databases or SDKs."
    },

    analogy: {
      title: "Standardized Electrical Wall Sockets in a Home",
      story:
        "Imagine if your refrigerator, phone charger, and desk lamp were permanently soldered directly into the copper wires inside your living room wall. Buying a new laptop charger would require chiseling open plaster and rewiring the wall—and removing the fridge could short-circuit the lights.\n\nInstead, homes use standardized wall sockets:\n- **SRP:** The fridge cools food, the lamp gives light, and the circuit breaker protects wiring—each device owns one job.\n- **OCP:** Buying a new appliance means plugging it into an existing outlet without breaking open the wall.\n- **LSP:** Any certified 3-pin device works safely when plugged in without tripping or blowing up expectations.\n- **ISP:** A small phone charger uses a compact 2-pin socket rather than an oversized industrial 3-phase factory plug.\n- **DIP:** House wiring terminates at an abstract socket contract rather than hardwiring to one appliance brand.",
      mapping:
        "**Wall socket** = interface / abstract class. **Appliances** = concrete implementations (`MySQLRepository`, `UpiGateway`). **Chiseling open the wall** = modifying tested core business classes whenever a new requirement or vendor arrives."
    },

    simpleExplanation:
      "Let us understand each of the five principles concretely before looking at the formal rules:\n\n1. **S — Single Responsibility Principle (SRP):**\nSuppose one `StudentReport` class calculates pass/fail grades, builds HTML tables, AND executes SQL `INSERT` queries. When the exam board changes passing marks, when UI designers redesign HTML, or when DBAs rename a SQL column, three completely different teams edit the exact same file. **SRP fixes this** by splitting those three responsibilities into `GradeCalculator`, `ReportHtmlFormatter`, and `StudentRepository`, giving each class one cohesive reason to change.\n\n2. **O — Open/Closed Principle (OCP):**\nSuppose `DiscountCalculator` uses `if tier == 'REGULAR': ... elif tier == 'PREMIUM': ...`. Every seasonal promo (`STUDENT`, `FESTIVAL`, `VIP`) forces you to edit `DiscountCalculator` itself, risking bugs in existing tiers. **OCP fixes this** by defining a `DiscountRule` contract (`apply(amount)`) so each new tier is a *new class* rather than a modification to existing code.\n\n3. **L — Liskov Substitution Principle (LSP):**\nIf a function `make_bird_fly(bird)` trusts that every `Bird` subclass can fly, creating `Penguin(Bird)` and throwing `NotImplementedError('Penguins cannot fly!')` inside `fly()` breaks callers at runtime. Inheritance must preserve **behavioral contracts**, not just share nouns. **LSP fixes this** by separating `FlyingBird` from base `Bird` so every `FlyingBird` genuinely supports `fly()`.\n\n4. **I — Interface Segregation Principle (ISP):**\nSuppose a huge `OfficeMachine` interface declares `print()`, `scan()`, and `fax()`. A cheap desk `BasicPrinter` is forced to implement dummy `scan()` and `fax()` methods that crash if called. **ISP fixes this** by splitting the bloated interface into focused capabilities (`Printable`, `Scannable`, `Faxable`).\n\n5. **D — Dependency Inversion Principle (DIP):**\nSuppose `OrderService` directly instantiates `MySQLDatabase` inside `place_order()`. Now `OrderService` (high-level business logic) is trapped by a low-level database detail: you cannot migrate to PostgreSQL or pass a fast in-memory mock in tests without changing `OrderService`. **DIP fixes this** by making `OrderService` depend on an `OrderRepository` abstraction injected through its constructor, while `MySQLRepository` and `PostgresRepository` implement that abstraction.",

    formalDefinition:
      "**SOLID** is an acronym summarizing five foundational principles of object-oriented design compiled by Robert C. Martin (acronym coined by Michael Feathers):\n\n- **SRP (Single Responsibility Principle):** A class or module should have one, and only one, reason to change (cohesion around one actor/concern).\n- **OCP (Open/Closed Principle):** Software entities should be *open for extension*, yet *closed for modification*.\n- **LSP (Liskov Substitution Principle — Barbara Liskov):** Let property `P(x)` hold true for objects `x` of type `T`. Then `P(y)` must also hold true for objects `y` of subtype `S` (subtypes must safely substitute for base types without altering expected correctness).\n- **ISP (Interface Segregation Principle):** Clients should not be forced to depend upon interfaces they do not use.\n- **DIP (Dependency Inversion Principle):** High-level modules should not depend on low-level modules; both should depend on abstractions. Abstractions should not depend on details; details should depend on abstractions.",

    howItWorks: [
      {
        step: "Step 1 — Separate Actors & Responsibilities (SRP)",
        detail: "Ask: *Who requests changes to this class?* Separate business calculations, presentation formatting, and database I/O into distinct cohesive classes."
      },
      {
        step: "Step 2 — Replace Type Conditionals With Polymorphism (OCP)",
        detail: "Identify `if/else` or `switch` chains branching on entity types (`CARD`, `UPI`, `WALLET`). Extract a shared abstract interface and move each branch into its own class."
      },
      {
        step: "Step 3 — Verify Behavioral Substitutability (LSP)",
        detail: "Ensure every subclass keeps the parent's promise—never weaken postconditions, tighten preconditions, or throw `UnsupportedOperation` for inherited methods."
      },
      {
        step: "Step 4 — Split Fat Interfaces Into Role Contracts (ISP)",
        detail: "Group methods by what each caller actually uses (`Printable` vs `Scannable`) so simple classes only depend on relevant contracts."
      },
      {
        step: "Step 5 — Invert Dependencies via Constructor Injection (DIP)",
        detail: "Define repository/gateway abstractions owned by the business layer, accept them via constructor arguments, and wire concrete tools (`MySQLRepository`, `StripeGateway`) at application startup."
      }
    ],

    diagrams: [
      {
        title: "OCP & DIP In Action — Payment Gateway Class Diagram",
        caption: "CheckoutService depends solely on the PaymentProcessor interface; new payment methods extend behavior without modifying CheckoutService.",
        walkthrough: "Notice the arrow directions: CheckoutService points to the PaymentProcessor interface (dependency), while concrete implementations point UPWARD via dashed realization arrows to implement PaymentProcessor—inverting the traditional dependency direction.",
        chart: `classDiagram
    class CheckoutService {
      -PaymentProcessor processor
      +CheckoutService(PaymentProcessor p)
      +processOrder(double amount) bool
    }
    class PaymentProcessor {
      <<interface>>
      +pay(double amount) bool
    }
    class UpiProcessor {
      +pay(double amount) bool
    }
    class CardProcessor {
      +pay(double amount) bool
    }
    class WalletProcessor {
      +pay(double amount) bool
    }
    CheckoutService --> PaymentProcessor : uses abstraction (DIP)
    PaymentProcessor <|.. UpiProcessor : implements (OCP)
    PaymentProcessor <|.. CardProcessor : implements (OCP)
    PaymentProcessor <|.. WalletProcessor : implements (OCP)`
      },
      {
        title: "Before vs After — Tightly Coupled vs Decoupled SOLID Design",
        caption: "Comparing direct low-level coupling (left) with inverted abstraction boundaries (right).",
        walkthrough: "In the pink tight-coupling flow, OrderService directly creates MySQLDatabase and StripeSDK, making database swaps or unit tests impossible without editing OrderService. In the green SOLID flow, OrderService talks only to abstractions (OrderRepository, PaymentGateway) so concrete tools plug in cleanly.",
        chart: `flowchart TD
    subgraph TIGHT["Before: Violates SRP, OCP & DIP"]
      direction TB
      O1["OrderService\n(Business + SQL + Email)"] --> M1["new MySQLDatabase()"]
      O1 --> S1["new StripeSDK()"]
    end

    subgraph CLEAN["After: Decoupled SOLID Architecture"]
      direction TB
      O2["OrderService\n(Pure Order Rules Only)"] --> I1["OrderRepository\n(Abstraction)"]
      O2 --> I2["PaymentGateway\n(Abstraction)"]
      I1 -.->|"Implemented by"| D1["MySQLRepo / PostgresRepo / MockRepo"]
      I2 -.->|"Implemented by"| D2["StripeGateway / UpiGateway"]
    end

    classDef badNode fill:#ffd6e0,stroke:#171717,stroke-width:2px,color:#171717;
    classDef coreNode fill:#ffe45c,stroke:#171717,stroke-width:2px,color:#171717;
    classDef absNode fill:#cfeaff,stroke:#171717,stroke-width:2px,color:#171717;
    classDef implNode fill:#d9f8c4,stroke:#171717,stroke-width:2px,color:#171717;
    class O1,M1,S1 badNode;
    class O2 coreNode;
    class I1,I2 absNode;
    class D1,D2 implNode;`
      }
    ],

    practicalExample: {
      scenario:
        "Below are **five concrete Bad Design vs Improved Design examples**—one for every SOLID principle—implemented in **C++**, **Python**, and **C** (where meaningful) so you see both the structural problem and the clean refactored solution.",
      walkthrough:
        "Pay close attention to why each bad design passes compilation yet fails when requirements evolve, and notice how C achieves SRP, OCP, and DIP using structs and function pointers while C++ and Python use classes and abstract interfaces."
    },

    badVsGoodExamples: [
      {
        principle: "1. Single Responsibility Principle (SRP)",
        problem: "A `StudentReport` module calculates exam pass/fail grades, formats HTML output, AND saves records to a database all inside one place.",
        languages: {
          c: {
            badTitle: "Violates SRP in C (One Function/Module Does Math, HTML & DB)",
            badCode: `void process_student_report(const char *name, int marks) {
  const char *grade = (marks >= 40) ? "PASS" : "FAIL";
  printf("<h1>%s: %s</h1>\\n", name, grade);
  // Also opens SQL connection and runs INSERT INTO reports...
}`,
            whyBad:
              "Grading policy changes, HTML redesigns, and SQL table changes all require editing `process_student_report()`, and you cannot test grading math without triggering I/O.",
            goodTitle: "Follows SRP in C (Focused Single-Purpose Functions)",
            goodCode: `const char* calculate_grade(int marks) {
  return (marks >= 40) ? "PASS" : "FAIL";
}

void format_html_report(char *out, size_t max_len, const char *name, const char *grade) {
  snprintf(out, max_len, "<h1>%s: %s</h1>", name, grade);
}

int save_student_report(const char *name, const char *grade) {
  // Isolated persistence logic only
  return 1;
}`,
            whyGood:
              "Each C function handles one distinct responsibility, making `calculate_grade` completely pure and independently testable.",
            keyLines: [
              "`calculate_grade` knows nothing about HTML or SQL.",
              "Each module changes for only one reason."
            ]
          },
          cpp: {
            badTitle: "Violates SRP in C++ (Three Unrelated Reasons to Change)",
            badCode: `class StudentReport {
public:
  std::string calculateGrade(int marks) {
    return marks >= 40 ? "PASS" : "FAIL";
  }
  std::string formatHtml(const std::string& name, const std::string& grade) {
    return "<h1>" + name + ": " + grade + "</h1>";
  }
  void saveToDatabase(const std::string& name, const std::string& grade) {
    // Direct SQL connection & INSERT query inside report class
  }
};`,
            whyBad:
              "Exam rules, HTML markup, and SQL schema all live in `StudentReport`, causing merge conflicts and brittle coupling.",
            goodTitle: "Follows SRP in C++ (Three Cohesive Classes)",
            goodCode: `class GradeCalculator {
public:
  std::string calculate(int marks) const {
    return marks >= 40 ? "PASS" : "FAIL";
  }
};

class ReportHtmlFormatter {
public:
  std::string format(const std::string& name, const std::string& grade) const {
    return "<h1>" + name + ": " + grade + "</h1>";
  }
};

class StudentRepository {
public:
  void saveGrade(const std::string& name, const std::string& grade) {
    // Only persistence code lives here
  }
};`,
            whyGood:
              "Each class has one clear stakeholder and can evolve or be unit-tested independently.",
            keyLines: [
              "`GradeCalculator::calculate` has zero DB or HTML dependencies.",
              "Swapping HTML for PDF only touches `ReportHtmlFormatter`."
            ]
          },
          python: {
            badTitle: "Violates SRP in Python (God Class Mixing Domain, HTML & SQL)",
            badCode: `class StudentReport:
    def calculate_grade(self, marks: int) -> str:
        return "PASS" if marks >= 40 else "FAIL"

    def format_html(self, name: str, grade: str) -> str:
        return f"<h1>{name}: {grade}</h1>"

    def save_to_database(self, name: str, grade: str) -> None:
        # Directly opens SQLite/MySQL connection and executes INSERT
        pass`,
            whyBad:
              "Any change to pass criteria, template styling, or DB driver edits the same `StudentReport` class.",
            goodTitle: "Follows SRP in Python (Separated Single-Responsibility Classes)",
            goodCode: `class GradeCalculator:
    def calculate(self, marks: int) -> str:
        return "PASS" if marks >= 40 else "FAIL"


class ReportHtmlFormatter:
    def format(self, name: str, grade: str) -> str:
        return f"<h1>{name}: {grade}</h1>"


class StudentRepository:
    def save_grade(self, name: str, grade: str) -> None:
        # Isolated database persistence only
        pass`,
            whyGood:
              "Each class encapsulates one cohesive responsibility and changes for only one reason.",
            keyLines: [
              "`GradeCalculator` can be tested with simple `assert` calls in milliseconds.",
              "Database changes remain isolated inside `StudentRepository`."
            ]
          }
        }
      },
      {
        principle: "2. Open/Closed Principle (OCP)",
        problem: "An e-commerce checkout applies tier-based discounts (`REGULAR`, `PREMIUM`) and must frequently add new campaigns (`STUDENT`, `VIP`) without breaking tested code.",
        languages: {
          c: {
            badTitle: "Violates OCP in C (Growing switch/if-else Chain)",
            badCode: `double calculate_discount(const char *tier, double amount) {
  if (strcmp(tier, "REGULAR") == 0) return amount * 0.05;
  if (strcmp(tier, "PREMIUM") == 0) return amount * 0.20;
  // Adding STUDENT requires modifying this tested function!
  return 0.0;
}`,
            whyBad:
              "Every new campaign modifies `calculate_discount`, risking regressions in existing tiers.",
            goodTitle: "Follows OCP in C (Extend via Function Pointer Rule Struct)",
            goodCode: `typedef double (*DiscountFn)(double amount);

double regular_discount(double amount) { return amount * 0.05; }
double premium_discount(double amount) { return amount * 0.20; }
// Added later without touching calculate_discount:
double student_discount(double amount) { return amount * 0.15; }

double calculate_discount(DiscountFn rule, double amount) {
  return rule(amount);
}`,
            whyGood:
              "C achieves OCP cleanly with function pointers: `calculate_discount` never needs editing when new discount functions are added.",
            keyLines: [
              "`DiscountFn` acts as a polymorphic extension point in plain C.",
              "`student_discount` extends behavior without modifying `calculate_discount`."
            ]
          },
          cpp: {
            badTitle: "Violates OCP in C++ (String Conditionals Inside Calculator)",
            badCode: `class DiscountCalculator {
public:
  double calculate(const std::string& tier, double amount) {
    if (tier == "REGULAR") return amount * 0.05;
    if (tier == "PREMIUM") return amount * 0.20;
    // Must reopen and edit this class for every new tier
    return 0.0;
  }
};`,
            whyBad:
              "Adding a new tier forces editing and retesting `DiscountCalculator` every single time.",
            goodTitle: "Follows OCP in C++ (Abstract Base Class Extension)",
            goodCode: `class DiscountRule {
public:
  virtual ~DiscountRule() = default;
  virtual double apply(double amount) const = 0;
};

class RegularDiscount : public DiscountRule {
public:
  double apply(double amount) const override { return amount * 0.05; }
};

// New tier added as a separate class without touching DiscountCalculator:
class StudentDiscount : public DiscountRule {
public:
  double apply(double amount) const override { return amount * 0.15; }
};

class DiscountCalculator {
public:
  double calculate(const DiscountRule& rule, double amount) const {
    return rule.apply(amount);
  }
};`,
            whyGood:
              "`DiscountCalculator` is closed for modification yet open to unlimited new `DiscountRule` subclasses.",
            keyLines: [
              "Pure virtual `apply()` enforces the contract at compile time.",
              "New discounts live in separate classes, minimizing regression risk."
            ]
          },
          python: {
            badTitle: "Violates OCP in Python (Hardcoded elif Chain)",
            badCode: `class DiscountCalculator:
    def calculate(self, tier: str, amount: float) -> float:
        if tier == "REGULAR":
            return amount * 0.05
        elif tier == "PREMIUM":
            return amount * 0.20
        # Adding STUDENT forces editing this tested method!
        return 0.0`,
            whyBad:
              "Every new campaign adds another branch here, bloating one function and risking typos in old branches.",
            goodTitle: "Follows OCP in Python (ABC Polymorphic Extension)",
            goodCode: `from abc import ABC, abstractmethod


class DiscountRule(ABC):
    @abstractmethod
    def apply(self, amount: float) -> float:
        pass


class RegularDiscount(DiscountRule):
    def apply(self, amount: float) -> float:
        return amount * 0.05


class StudentDiscount(DiscountRule):
    def apply(self, amount: float) -> float:
        return amount * 0.15


class DiscountCalculator:
    def calculate(self, rule: DiscountRule, amount: float) -> float:
        return rule.apply(amount)`,
            whyGood:
              "Passing any `DiscountRule` object lets you extend pricing rules cleanly without editing `DiscountCalculator`.",
            keyLines: [
              "`DiscountCalculator.calculate` stays 2 lines forever.",
              "Each discount rule is tiny, isolated, and easy to verify."
            ]
          }
        }
      },
      {
        principle: "3. Liskov Substitution Principle (LSP)",
        problem: "A simulation expects every `Bird` subtype to work safely when passed to `makeBirdFly(bird)`, until `Penguin` breaks the contract.",
        languageNote:
          "C does not have built-in classes, inheritance hierarchies, or virtual subtype substitution (`Penguin extends Bird`), so LSP is demonstrated in **C++ and Python**. In C, avoid LSP-style bugs by not forcing incompatible structs to share function pointers that crash on unsupported operations.",
        languages: {
          cpp: {
            badTitle: "Violates LSP in C++ (Penguin Throws Exception on Inherited fly())",
            badCode: `class Bird {
public:
  virtual ~Bird() = default;
  virtual std::string fly() { return "Flying high!"; }
};

class Penguin : public Bird {
public:
  std::string fly() override {
    throw std::logic_error("Penguins cannot fly!");
  }
};

void makeBirdFly(Bird& bird) {
  std::cout << bird.fly(); // Crashes if passed a Penguin!
}`,
            whyBad:
              "Even though `Penguin` compiles as a `Bird`, passing it to `makeBirdFly` crashes at runtime—violating the parent's behavioral guarantee.",
            goodTitle: "Follows LSP in C++ (Separate Flying Capability)",
            goodCode: `class Bird {
public:
  virtual ~Bird() = default;
  virtual std::string eat() { return "Eating..."; }
};

class FlyingBird : public Bird {
public:
  virtual std::string fly() { return "Flying high!"; }
};

class Sparrow : public FlyingBird {};
class Penguin : public Bird {
public:
  std::string swim() { return "Swimming fast!"; }
};

void makeBirdFly(FlyingBird& bird) {
  std::cout << bird.fly(); // Only accepts birds that truly fly
}`,
            whyGood:
              "Every `FlyingBird` subtype safely supports `fly()`, while `Penguin` remains a valid `Bird` without broken promises.",
            keyLines: [
              "`makeBirdFly` accepts `FlyingBird&` instead of generic `Bird&`.",
              "Zero runtime exceptions for unsupported inherited behavior."
            ]
          },
          python: {
            badTitle: "Violates LSP in Python (Subclass Breaks Caller Assumption)",
            badCode: `class Bird:
    def fly(self) -> str:
        return "Flying high!"


class Penguin(Bird):
    def fly(self) -> str:
        raise NotImplementedError("Penguins cannot fly!")


def make_bird_fly(bird: Bird) -> str:
    return bird.fly()  # Crashes when given Penguin()`,
            whyBad:
              "Callers written against `Bird` cannot safely substitute `Penguin`, forcing ugly `isinstance(bird, Penguin)` checks everywhere.",
            goodTitle: "Follows LSP in Python (Accurate Capability Hierarchy)",
            goodCode: `class Bird:
    def eat(self) -> str:
        return "Eating..."


class FlyingBird(Bird):
    def fly(self) -> str:
        return "Flying high!"


class Sparrow(FlyingBird):
    pass


class Penguin(Bird):
    def swim(self) -> str:
        return "Swimming fast!"


def make_bird_fly(bird: FlyingBird) -> str:
    return bird.fly()`,
            whyGood:
              "Subclasses strictly uphold their parent class contract—zero surprise `NotImplementedError` failures.",
            keyLines: [
              "`Sparrow` is a valid `FlyingBird`; `Penguin` is a valid `Bird`.",
              "Callers never need defensive `if isinstance(...)` checks."
            ]
          }
        }
      },
      {
        principle: "4. Interface Segregation Principle (ISP)",
        problem: "A bloated `OfficeMachine` interface mixes `print()`, `scan()`, and `fax()`, forcing a basic printer to implement unsupported methods.",
        languageNote:
          "C has no built-in `interface` or pure virtual class contracts, so ISP is shown in **C++ and Python**. In C, the equivalent practice is keeping header files and driver callback structs small (e.g., separate `PrinterOps` and `ScannerOps` structs instead of one giant ops table).",
        languages: {
          cpp: {
            badTitle: "Violates ISP in C++ (Fat Pure-Virtual Interface)",
            badCode: `class OfficeMachine {
public:
  virtual ~OfficeMachine() = default;
  virtual void printDoc(const std::string& doc) = 0;
  virtual void scanDoc(const std::string& doc) = 0;
  virtual void faxDoc(const std::string& doc) = 0;
};

class BasicPrinter : public OfficeMachine {
public:
  void printDoc(const std::string& doc) override { /* prints */ }
  void scanDoc(const std::string&) override { throw std::logic_error("Unsupported"); }
  void faxDoc(const std::string&) override { throw std::logic_error("Unsupported"); }
};`,
            whyBad:
              "`BasicPrinter` is forced to implement `scanDoc` and `faxDoc` just to compile, and changing `faxDoc`'s signature forces recompiling `BasicPrinter`!",
            goodTitle: "Follows ISP in C++ (Small Role-Specific Interfaces)",
            goodCode: `class Printable {
public:
  virtual ~Printable() = default;
  virtual void printDoc(const std::string& doc) = 0;
};

class Scannable {
public:
  virtual ~Scannable() = default;
  virtual void scanDoc(const std::string& doc) = 0;
};

class BasicPrinter : public Printable {
public:
  void printDoc(const std::string& doc) override { /* prints cleanly */ }
};

class AllInOnePrinter : public Printable, public Scannable {
public:
  void printDoc(const std::string& doc) override { /* prints */ }
  void scanDoc(const std::string& doc) override { /* scans */ }
};`,
            whyGood:
              "Each class depends only on the exact capabilities it supports—no dummy stubs or unused dependencies.",
            keyLines: [
              "`BasicPrinter` only inherits `Printable`.",
              "Multiple interface inheritance in C++ lets `AllInOnePrinter` combine roles cleanly."
            ]
          },
          python: {
            badTitle: "Violates ISP in Python (Bloated Abstract Base Class)",
            badCode: `from abc import ABC, abstractmethod


class OfficeMachine(ABC):
    @abstractmethod
    def print_doc(self, doc: str) -> None: pass
    @abstractmethod
    def scan_doc(self, doc: str) -> None: pass
    @abstractmethod
    def fax_doc(self, doc: str) -> None: pass


class BasicPrinter(OfficeMachine):
    def print_doc(self, doc: str) -> None:
        print(f"Printing {doc}")
    def scan_doc(self, doc: str) -> None:
        raise NotImplementedError("Cannot scan")
    def fax_doc(self, doc: str) -> None:
        raise NotImplementedError("Cannot fax")`,
            whyBad:
              "Simple printers carry dead stub methods, breaking both ISP and LSP.",
            goodTitle: "Follows ISP in Python (Focused Capability Interfaces)",
            goodCode: `from abc import ABC, abstractmethod


class Printable(ABC):
    @abstractmethod
    def print_doc(self, doc: str) -> None: pass


class Scannable(ABC):
    @abstractmethod
    def scan_doc(self, doc: str) -> None: pass


class BasicPrinter(Printable):
    def print_doc(self, doc: str) -> None:
        print(f"Printing {doc}")


class AllInOnePrinter(Printable, Scannable):
    def print_doc(self, doc: str) -> None:
        print(f"Printing {doc}")
    def scan_doc(self, doc: str) -> None:
        print(f"Scanning {doc}")`,
            whyGood:
              "Each device implements only what it actually provides, keeping client code clean and predictable.",
            keyLines: [
              "Small role interfaces eliminate dummy `NotImplementedError` overrides.",
              "Functions needing only printing accept `Printable`."
            ]
          }
        }
      },
      {
        principle: "5. Dependency Inversion Principle (DIP)",
        problem: "An `OrderService` directly creates and calls a concrete `MySQLDatabase` inside `placeOrder()`, making database swaps and unit testing impossible without modifying `OrderService`.",
        languages: {
          c: {
            badTitle: "Violates DIP in C (Order Logic Hardwired to MySQL Function)",
            badCode: `void place_order(int order_id, double total) {
  // Business rule directly calls concrete low-level MySQL helper:
  mysql_save_order(order_id, total);
}`,
            whyBad:
              "`place_order` cannot run with PostgreSQL or an in-memory test double unless you rewrite `place_order` itself.",
            goodTitle: "Follows DIP in C (Pass Abstract Repository Port Struct)",
            goodCode: `typedef struct {
  void (*save_order)(int order_id, double total);
} OrderRepository;

void mysql_save_impl(int id, double total) { /* SQL INSERT */ }
void mock_save_impl(int id, double total) { /* store in RAM for tests */ }

void place_order(const OrderRepository *repo, int order_id, double total) {
  if (total <= 0) return;
  repo->save_order(order_id, total); // Depends only on abstraction!
}`,
            whyGood:
              "Passing `OrderRepository*` lets production pass MySQL/Postgres and tests pass `mock_save_impl` with zero changes to `place_order`.",
            keyLines: [
              "`OrderRepository` struct acts as an interface boundary in C.",
              "Business rules stay independent of SQL driver libraries."
            ]
          },
          cpp: {
            badTitle: "Violates DIP in C++ (OrderService Instantiates MySQLDatabase Directly)",
            badCode: `class MySQLDatabase {
public:
  void saveOrder(int orderId, double total) { /* MySQL query */ }
};

class OrderService {
  MySQLDatabase db; // Tightly coupled to low-level MySQL detail!
public:
  void placeOrder(int orderId, double total) {
    db.saveOrder(orderId, total);
  }
};`,
            whyBad:
              "Moving from MySQL to PostgreSQL or running unit tests without a running MySQL server forces changes inside `OrderService`.",
            goodTitle: "Follows DIP in C++ (Inject OrderRepository Abstraction)",
            goodCode: `class OrderRepository {
public:
  virtual ~OrderRepository() = default;
  virtual void saveOrder(int orderId, double total) = 0;
};

class MySQLOrderRepository : public OrderRepository {
public:
  void saveOrder(int orderId, double total) override { /* MySQL query */ }
};

class InMemoryOrderRepository : public OrderRepository {
public:
  void saveOrder(int orderId, double total) override { /* Save in vector for unit tests */ }
};

class OrderService {
  OrderRepository& repo; // High-level depends on abstraction
public:
  explicit OrderService(OrderRepository& repository) : repo(repository) {}
  void placeOrder(int orderId, double total) {
    if (total <= 0) return;
    repo.saveOrder(orderId, total);
  }
};`,
            whyGood:
              "Both `OrderService` and `MySQLOrderRepository` depend on the `OrderRepository` abstraction—dependency direction is inverted!",
            keyLines: [
              "`explicit OrderService(OrderRepository& repository)` uses constructor dependency injection.",
              "Unit tests pass `InMemoryOrderRepository` with zero database setup."
            ]
          },
          python: {
            badTitle: "Violates DIP in Python (OrderService Hardwires MySQLDatabase)",
            badCode: `class MySQLDatabase:
    def save_order(self, order_id: int, total: float) -> None:
        # Connects directly to MySQL
        pass


class OrderService:
    def __init__(self):
        self.db = MySQLDatabase()  # Hardwired concrete dependency!

    def place_order(self, order_id: int, total: float) -> None:
        self.db.save_order(order_id, total)`,
            whyBad:
              "Testing `OrderService` tries to connect to a real MySQL database, and migrating to Postgres breaks `OrderService`.",
            goodTitle: "Follows DIP in Python (Depend on OrderRepository Abstraction)",
            goodCode: `from abc import ABC, abstractmethod


class OrderRepository(ABC):
    @abstractmethod
    def save_order(self, order_id: int, total: float) -> None:
        pass


class MySQLOrderRepository(OrderRepository):
    def save_order(self, order_id: int, total: float) -> None:
        # Execute MySQL INSERT
        pass


class InMemoryOrderRepository(OrderRepository):
    def __init__(self):
        self.saved = []

    def save_order(self, order_id: int, total: float) -> None:
        self.saved.append((order_id, total))


class OrderService:
    def __init__(self, repository: OrderRepository):
        self.repository = repository  # Abstraction injected!

    def place_order(self, order_id: int, total: float) -> None:
        if total <= 0:
            return
        self.repository.save_order(order_id, total)`,
            whyGood:
              "`OrderService` is completely decoupled from MySQL and trivially testable with `InMemoryOrderRepository`.",
            keyLines: [
              "`OrderService` accepts `OrderRepository` in `__init__` rather than instantiating a database.",
              "Low-level storage details depend on the business-defined abstraction."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Pluggable Payment & Cloud Storage Providers (OCP + DIP)",
        description: "E-commerce platforms define a `PaymentGateway` or `StorageProvider` interface so teams can switch from local disk to AWS S3 or add UPI payments by adding one adapter class without rewriting checkout rules."
      },
      {
        context: "Fast Automated Unit Testing (SRP + DIP)",
        description: "Because core services accept `Repository` and `Mailer` abstractions via constructors, CI test suites inject fast in-memory fakes and verify thousands of business edge cases in seconds."
      }
    ],

    advantages: [
      "Dramatically reduces change blast radius: new variants rarely alter tested core logic.",
      "Makes code modular and unit-testable via constructor dependency injection.",
      "Prevents brittle inheritance bugs and oversized god interfaces.",
      "Creates clean architectural boundaries between business rules and frameworks/databases."
    ],

    limitations: [
      "Introducing interfaces and separate classes for trivial scripts adds unnecessary boilerplate ('over-engineering').",
      "Premature OCP abstractions before knowing where requirements actually vary can make simple code harder to trace."
    ],

    tradeOffs: [
      "**Simplicity vs Extensibility:** If a class truly has only one stable implementation (such as an internal math helper), do not wrap it in an abstract interface prematurely. Introduce DIP/OCP abstractions at real variation boundaries (external DBs, payment gateways, notification channels)."
    ],

    comparisons: [
      {
        title: "All Five SOLID Principles at a Glance",
        headers: ["Principle", "Core Question It Answers", "Red Flag When Violated", "Refactoring Fix"],
        rows: [
          ["SRP — Single Responsibility", "Does this class change for only one reason/actor?", "God class mixing business math, HTML, and SQL.", "Split into focused single-purpose classes."],
          ["OCP — Open/Closed", "Can I add a new variant without editing old code?", "Long growing `if/else` or `switch` on type strings.", "Use polymorphism / Strategy interface."],
          ["LSP — Liskov Substitution", "Can every subclass safely replace its parent?", "Subclass throws `NotSupported` on inherited method.", "Separate capability hierarchy or use composition."],
          ["ISP — Interface Segregation", "Does every client use all methods of this interface?", "Classes implement empty/throwing dummy methods.", "Split large interface into small capability contracts."],
          ["DIP — Dependency Inversion", "Do business rules depend on abstractions, not concrete tools?", "Business class runs `new MySQLDatabase()` inside.", "Inject abstraction via constructor (DI)."]
        ]
      }
    ],

    commonMistakes: [
      "Thinking SRP means 'each class can only have one method'—SRP means one cohesive *responsibility/actor*, which often includes several related methods.",
      "Thinking OCP means 'never edit existing files even to fix bugs'—OCP means designing extension points for *new variants* so routine feature growth does not rewrite working logic.",
      "Confusing DIP (the architectural principle: depend on abstractions) with Dependency Injection (the technique of passing dependencies into a constructor).",
      "Assuming `Square extends Rectangle` is good OOP because math says a square is a rectangle—mutating width independently breaks caller expectations on rectangles (classic LSP violation)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "State the Open/Closed Principle (OCP) and explain what 'open for extension, closed for modification' means.",
        hint: "Explain adding new behavior via new classes/implementations without editing already-tested core logic."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the Dependency Inversion Principle (DIP) using an `OrderService` and `MySQLDatabase` example, showing before and after designs.",
        hint: "Show `OrderService` tightly coupled to `MySQLDatabase`, explain test/migration pain, then introduce `OrderRepository` abstraction injected via constructor."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the Liskov Substitution Principle (LSP) with a clear violating example and its refactored fix.",
        hint: "Use `Bird`/`Penguin` or `Rectangle`/`Square`, explain why runtime assumptions break, and fix by separating capabilities."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain all five SOLID principles with suitable real-world examples showing bad design versus improved design for each.",
        hint: "Walk through SRP, OCP, LSP, ISP, and DIP systematically with scenarios, bad vs good code snippets, and a class diagram."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What does the Single Responsibility Principle (SRP) state?",
          answer:
            "SRP states that **a class or module should have one, and only one, reason to change**, meaning it encapsulates one cohesive responsibility rather than mixing business rules, formatting, and database code."
        },
        {
          question: "State the Dependency Inversion Principle (DIP).",
          answer:
            "DIP states that **high-level modules should not depend on low-level modules; both should depend on abstractions**, and abstractions should not depend on implementation details."
        }
      ],
      fiveMark: `**Overview of SOLID:**
SOLID represents five object-oriented design principles that make software modular, loosely coupled, and safe to extend:

1. **S — Single Responsibility Principle (SRP):** A class should have only one reason to change. *Example:* Separate \`GradeCalculator\` from \`StudentRepository\` and \`ReportFormatter\`.
2. **O — Open/Closed Principle (OCP):** Open for extension, closed for modification. *Example:* Add a new \`UpiProcessor\` class implementing \`PaymentProcessor\` instead of editing \`if/else\` chains in \`CheckoutService\`.
3. **L — Liskov Substitution Principle (LSP):** Subtypes must safely substitute for base types without breaking correctness. *Example:* Separate \`FlyingBird\` from \`Bird\` so \`Penguin\` is never forced to inherit \`fly()\`.
4. **I — Interface Segregation Principle (ISP):** Clients must not depend on unused methods. *Example:* Split \`OfficeMachine\` into \`Printable\` and \`Scannable\`.
5. **D — Dependency Inversion Principle (DIP):** Both high-level logic and low-level details depend on abstractions. *Example:* Inject \`OrderRepository\` into \`OrderService\` instead of instantiating \`MySQLDatabase\` directly.`,
      tenMark: `**1. Introduction:**
When object-oriented systems grow, tightly coupled classes make every change risky. **SOLID** provides five design rules that isolate change, allow safe extensibility, and enable independent testing.

**2. Five Principles With Bad vs Improved Designs:**

- **S — Single Responsibility Principle (SRP):** One cohesive reason to change.
  - *Bad:* \`StudentReport\` computes grades, formats HTML, and runs SQL queries.
  - *Good:* Split into \`GradeCalculator\`, \`ReportHtmlFormatter\`, and \`StudentRepository\`.

- **O — Open/Closed Principle (OCP):** Open for extension, closed for modification.
  - *Bad:* \`DiscountCalculator\` uses an expanding \`if/else\` ladder for \`REGULAR\`, \`PREMIUM\`, \`STUDENT\`.
  - *Good:* Define \`DiscountRule\` abstraction and create separate subclasses (\`StudentDiscount\`) without modifying \`DiscountCalculator\`.

- **L — Liskov Substitution Principle (LSP):** Subclasses must uphold parent behavioral contracts.
  - *Bad:* \`Penguin extends Bird\` throws an exception inside \`fly()\`, crashing callers expecting any \`Bird\` to fly.
  - *Good:* Introduce \`FlyingBird\` for flying species while \`Penguin\` extends base \`Bird\`.

- **I — Interface Segregation Principle (ISP):** Prefer small, role-specific interfaces.
  - *Bad:* \`OfficeMachine\` forces \`BasicPrinter\` to implement dummy \`scan()\` and \`fax()\` methods.
  - *Good:* Split into \`Printable\`, \`Scannable\`, and \`Faxable\`.

- **D — Dependency Inversion Principle (DIP):** High-level modules depend on abstractions rather than concrete low-level modules.
  - *Bad:* \`OrderService\` directly instantiates \`new MySQLDatabase()\` inside its methods.
  - *Good:* \`OrderService\` accepts an \`OrderRepository\` interface via its constructor, while \`MySQLOrderRepository\` and \`InMemoryOrderRepository\` implement it.

**3. Dependency Structure (Draw in Exam):**
\`OrderService (High-Level)\` → \`OrderRepository (Interface)\` ← \`MySQLOrderRepository (Low-Level Detail)\`

**4. Conclusion:**
Applying SOLID together prevents rigid code rot, simplifies unit testing, and sets the architectural foundation for GoF design patterns.`
    },

    quickRevision: {
      oneMinuteSummary:
        "**S**RP: one cohesive job/actor per class. **O**CP: extend with new classes, don't edit tested `if/else` chains. **L**SP: subclasses honor parent contracts without surprise errors. **I**SP: split fat interfaces into lean role contracts. **D**IP: inject abstractions into business services instead of hardwiring concrete databases/SDKs.",
      keyDefinitions: [
        { term: "SRP", definition: "A class should have only one cohesive responsibility / reason to change." },
        { term: "OCP", definition: "Software entities should be open for extension but closed for modification." },
        { term: "LSP", definition: "Subtypes must safely substitute for base types without violating expected behavior." },
        { term: "ISP", definition: "Clients should not be forced to depend on interface methods they do not use." },
        { term: "DIP", definition: "High-level and low-level modules should both depend on abstractions." }
      ],
      keyPoints: [
        "SRP shrinks blast radius; OCP + DIP allow plug-and-play extensions and mocking.",
        "Throwing `NotImplementedError` inside an inherited method signals an LSP or ISP violation.",
        "DIP is the design rule (depend on abstractions); Dependency Injection is the wiring pattern."
      ],
      keyDifferences: [
        "SRP vs ISP: SRP organizes class implementation responsibilities; ISP keeps client-facing interface contracts small.",
        "OCP vs Strategy Pattern: OCP is the design goal; Strategy/polymorphism is a common implementation mechanism."
      ]
    },

    references: [
      {
        title: "Agile Software Development, Principles, Patterns, and Practices",
        publisher: "Robert C. Martin (Prentice Hall)",
        note: "Primary reference compiling and explaining all five SOLID principles."
      },
      {
        title: "Clean Architecture: A Craftsman's Guide to Software Structure and Design",
        publisher: "Robert C. Martin (Pearson)",
        note: "Detailed architectural discussion of SRP, OCP, LSP, ISP, and DIP."
      },
      {
        title: "A Behavioral Notion of Subtyping (1994)",
        publisher: "Barbara H. Liskov & Jeannette M. Wing (ACM TOPLAS)",
        note: "Foundational paper defining behavioral subtyping (LSP)."
      }
    ]
  },

  relatedTopics: ["unit-1-0", "unit-1-1", "unit-1-2", "unit-2-1", "unit-2-4"]
};

export default unit20;
