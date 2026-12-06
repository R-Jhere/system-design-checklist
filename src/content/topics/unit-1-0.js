const unit10 = {
  id: "unit-1-0",
  unitId: "unit-1",
  title: "Four OOP pillars with examples",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["oop", "encapsulation", "abstraction", "inheritance", "polymorphism", "object oriented"],
  syllabusAlignment: [
    "Object-oriented programming",
    "Encapsulation",
    "Abstraction",
    "Polymorphism",
    "Inheritance overview"
  ],

  sections: {
    introduction: {
      summary:
        "Procedural programs organize code around functions and loose global data, which becomes hard to control once dozens of developers modify shared variables. **Object-Oriented Programming (OOP)** models software around **objects**—self-contained bundles combining data (attributes) and valid actions (methods).\n\nFour foundational pillars govern how those objects stay safe, clean, reusable, and extensible: **Encapsulation**, **Abstraction**, **Inheritance**, and **Polymorphism**.",
      learningObjectives: [
        "Explain why OOP groups state and behavior together instead of exposing raw global structs.",
        "Distinguish Encapsulation (data protection) from Abstraction (hiding complexity behind a simple interface).",
        "Understand how Inheritance shares structure and where Polymorphism enables runtime flexibility.",
        "Write C++, Python, and C-style examples demonstrating all four OOP pillars."
      ]
    },

    prerequisites: [
      {
        topic: "Variables, Functions & Structs",
        reason: "OOP extends basic structs/records by attaching methods and access boundaries."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose you write a banking app using raw global structs where any function anywhere can run `account.balance = -50000;`, and checkout requires a 200-line `switch` statement checking `if (type == CARD) ... else if (type == UPI) ...` across five files. One careless line corrupts account balances, and adding a new payment mode breaks multiple files.",
      solution:
        "OOP locks sensitive data behind validated methods (**Encapsulation**), exposes only simple operations like `pay()` (**Abstraction**), shares common fields without rewriting them (**Inheritance**), and lets one `processPayment(method)` call behave differently for Cards, UPI, or Wallets (**Polymorphism**)."
    },

    analogy: {
      title: "Driving a Modern Car",
      story:
        "Think about driving a car:\n\n- **Encapsulation:** The fuel tank and engine pistons are sealed safely under the hood; you cannot accidentally pour water into the fuel injector while driving—you interact through a capped fuel port and controls.\n- **Abstraction:** You press one brake pedal or turn one steering wheel without understanding hydraulic pressure equations or spark-plug timing.\n- **Inheritance:** An Electric Sedan and a Sports Sedan share a base `Car` chassis (4 wheels, headlights, steering) while adding specialized traits (battery pack vs turbo engine).\n- **Polymorphism:** Pressing the `accelerate()` pedal works uniformly for the driver whether the engine underneath runs on petrol, diesel, or electricity.",
      mapping:
        "**Sealed hood** = private fields + public validation methods. **Dashboard & pedals** = abstract interface. **Shared chassis** = base class. **Same pedal, different engine response** = polymorphic method overriding."
    },

    simpleExplanation:
      "Each of the four OOP pillars solves a distinct software problem:\n\n1. **Encapsulation (Protect Data + Bundle Methods):**\nKeep internal state (`balance`, `pin`) **private** so outside code cannot assign illegal values directly. Expose controlled public methods (`deposit(amount)`, `withdraw(amount)`) that check rules like `amount > 0` and `amount <= balance` before changing data.\n\n2. **Abstraction (Hide Complex Details, Show Essential Controls):**\nShow callers *what* an object can do (`sendEmail(to, body)`) while hiding *how* it works internally (SMTP sockets, TLS handshakes, retries). Even if you rewrite the internals later, callers using the public interface do not break.\n\n3. **Inheritance (Reuse & Specialize via IS-A):**\nPlace shared attributes and behavior in a parent/base class (`Account` or `Vehicle`) and let child classes (`SavingsAccount`, `CheckingAccount`) inherit them while adding specialized rules (interest calculation or overdraft limits).\n\n4. **Polymorphism ('Many Forms' — Same Call, Different Behavior):**\nWrite one piece of code that speaks to a common parent or interface (`Notification.send()`), and let each concrete subclass (`EmailNotification`, `SmsNotification`) execute its own version at runtime—eliminating giant `if/else` chains.",

    formalDefinition:
      "**Object-Oriented Programming (OOP)** is a programming paradigm based on objects containing encapsulated state (fields) and behavior (methods), structured around four pillars:\n- **Encapsulation:** Bundling data and operations within a class while restricting direct access to internal representation (information hiding).\n- **Abstraction:** Exposing only essential features and contracts of an entity while concealing implementation details.\n- **Inheritance:** Mechanism allowing a derived class (subclass) to acquire properties and behaviors from a base class (superclass).\n- **Polymorphism:** Ability of different types to respond to the same method/interface call in type-specific ways (compile-time overloading or runtime dynamic dispatch).",

    howItWorks: [
      {
        step: "1. Encapsulation Enforces Invariants",
        detail: "Marking fields `private` (or `_protected`) forces every state transition through public methods that enforce business constraints (such as rejecting negative deposits)."
      },
      {
        step: "2. Abstraction Defines Stable Contracts",
        detail: "Callers invoke pure abstract methods (`pay(amount)`) without importing low-level network or driver details."
      },
      {
        step: "3. Inheritance Builds Type Hierarchies",
        detail: "Child classes inherit base fields/methods and either add new methods or override existing ones."
      },
      {
        step: "4. Runtime Polymorphism Uses Dynamic Dispatch",
        detail: "In C++ (`virtual` + vtable) and Python (dynamic method lookup), calling `method->pay()` through a base reference inspects the actual runtime object and invokes the matching subclass implementation."
      }
    ],

    diagrams: [
      {
        title: "All Four OOP Pillars in a Payment & Account Design",
        caption: "Private balance (Encapsulation), abstract PaymentMethod (Abstraction), base-to-derived specialization (Inheritance), and runtime pay() dispatch (Polymorphism).",
        walkthrough: "PaymentMethod hides internal gateway details (Abstraction) and defines pay(). CardPayment and UpiPayment inherit from PaymentMethod (Inheritance) and override pay() (Polymorphism), while BankAccount locks -balance behind deposit/withdraw checks (Encapsulation).",
        chart: `classDiagram
    class BankAccount {
      -double balance
      +deposit(double amt)
      +withdraw(double amt) bool
      +getBalance() double
    }
    class PaymentMethod {
      <<abstract>>
      #string owner
      +pay(double amt)* bool
    }
    class CardPayment {
      -string last4Digits
      +pay(double amt) bool
    }
    class UpiPayment {
      -string upiId
      +pay(double amt) bool
    }
    PaymentMethod <|-- CardPayment : inherits & overrides
    PaymentMethod <|-- UpiPayment : inherits & overrides
    BankAccount ..> PaymentMethod : funds validated via`
      }
    ],

    practicalExample: {
      scenario:
        "A mini payment & bank account system demonstrating **Encapsulation** (validating withdrawals so balance never turns negative), **Abstraction** + **Inheritance** + **Polymorphism** (processing `CardPayment` and `UpiPayment` uniformly via one `checkout()` function).",
      walkthrough:
        "Compare how **C++** (virtual methods & `private` members), **Python** (`@property` / `__balance`, `ABC`, dynamic polymorphism), and **C** (opaque pointers + function pointer tables) express OOP ideas.",
      multiLangExamples: [
        {
          title: "Four OOP Pillars Example (C++ / Python / C Equivalent)",
          description: "Notice how C++ and Python provide built-in OOP syntax, while C simulates encapsulation and polymorphism manually via opaque structs and function pointers.",
          languageNote:
            "C is a procedural language without `class`, `private`, or inheritance keywords. Below, C demonstrates **encapsulation** (via struct + accessor functions) and **runtime polymorphism** (via function pointer vtable structs), while C++ and Python demonstrate all 4 pillars natively.",
          languages: {
            cpp: {
              title: "oop_pillars.cpp — Encapsulation, Abstraction, Inheritance & Polymorphism",
              code: `#include <iostream>
#include <string>

// 1. Encapsulation: balance is private; mutated only via validated methods
class BankAccount {
  double balance;
public:
  explicit BankAccount(double initial) : balance(initial > 0 ? initial : 0.0) {}
  bool withdraw(double amount) {
    if (amount <= 0 || amount > balance) return false;
    balance -= amount;
    return true;
  }
  double getBalance() const { return balance; }
};

// 2. Abstraction: simple interface hiding gateway details
class PaymentMethod {
protected:
  std::string owner;
public:
  explicit PaymentMethod(std::string ownerName) : owner(std::move(ownerName)) {}
  virtual ~PaymentMethod() = default;
  virtual void pay(double amount) const = 0; // Pure virtual contract
};

// 3. Inheritance + 4. Polymorphism: subclasses specialize pay()
class CardPayment : public PaymentMethod {
public:
  using PaymentMethod::PaymentMethod;
  void pay(double amount) const override {
    std::cout << owner << " paid " << amount << " via Card\\n";
  }
};

class UpiPayment : public PaymentMethod {
public:
  using PaymentMethod::PaymentMethod;
  void pay(double amount) const override {
    std::cout << owner << " paid " << amount << " via UPI\\n";
  }
};

void checkout(const PaymentMethod& method, double amount) {
  method.pay(amount); // Runtime polymorphic dispatch!
}`,
              explanation: "C++ enforces encapsulation via `private`, abstraction via pure virtual functions (`= 0`), and runtime polymorphism via `virtual` + `override`.",
              keyLines: [
                "`private` `balance` prevents external code from setting `account.balance = -500`.",
                "`checkout(const PaymentMethod&)` works identically for `CardPayment`, `UpiPayment`, or future methods."
              ]
            },
            python: {
              title: "oop_pillars.py — All Four Pillars in Clean Python",
              code: `from abc import ABC, abstractmethod


# 1. Encapsulation: private _balance protected by validation methods
class BankAccount:
    def __init__(self, initial: float):
        self.__balance = initial if initial > 0 else 0.0

    def withdraw(self, amount: float) -> bool:
        if amount <= 0 or amount > self.__balance:
            return False
        self.__balance -= amount
        return True

    def get_balance(self) -> float:
        return self.__balance


# 2. Abstraction: defines what a payment method does without exposing internals
class PaymentMethod(ABC):
    def __init__(self, owner: str):
        self.owner = owner

    @abstractmethod
    def pay(self, amount: float) -> None:
        pass


# 3. Inheritance + 4. Polymorphism
class CardPayment(PaymentMethod):
    def pay(self, amount: float) -> None:
        print(f"{self.owner} paid {amount} via Card")


class UpiPayment(PaymentMethod):
    def pay(self, amount: float) -> None:
        print(f"{self.owner} paid {amount} via UPI")


def checkout(method: PaymentMethod, amount: float) -> None:
    method.pay(amount)  # Same call, different behavior per subclass`,
              explanation: "Python uses name-mangled `__balance` for strict encapsulation, `ABC` for abstraction, and subclass overriding for runtime polymorphism.",
              keyLines: [
                "`self.__balance` cannot be accidentally overwritten directly by callers.",
                "`checkout` accepts any `PaymentMethod` subtype polymorphically."
              ]
            },
            c: {
              title: "oop_style.c — Manual Encapsulation & Polymorphism via Function Pointers",
              code: `#include <stdio.h>

typedef struct {
  double balance; // Treated as private via helper APIs
} BankAccount;

int withdraw(BankAccount *acc, double amount) {
  if (!acc || amount <= 0 || amount > acc->balance) return 0;
  acc->balance -= amount;
  return 1;
}

// Simulated Polymorphism & Abstraction using function pointer table
typedef struct {
  const char *owner;
  void (*pay)(const char *owner, double amount);
} PaymentMethod;

void pay_card(const char *owner, double amt) { printf("%s paid %.2f via Card\\n", owner, amt); }
void pay_upi(const char *owner, double amt)  { printf("%s paid %.2f via UPI\\n", owner, amt); }

void checkout(PaymentMethod method, double amount) {
  method.pay(method.owner, amount); // Calls whichever function was wired
}`,
              explanation: "In C, structs plus function pointers imitate abstraction and polymorphism, though C lacks compiler-enforced `private` access or inheritance.",
              keyLines: [
                "`withdraw()` enforces non-negative balances as a discipline.",
                "`void (*pay)(...)` lets `checkout()` dispatch dynamically without `if/else`."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Encapsulation & Polymorphism vs Public Data + Type Switch",
        problem: "Allowing direct mutation of account balance and using `if/else` over string payment types everywhere.",
        languages: {
          cpp: {
            badTitle: "Violates Encapsulation & Polymorphism",
            badCode: `struct BankAccount { double balance; }; // Public raw field!

void process(const std::string& type, BankAccount& acc, double amt) {
  acc.balance -= amt; // No validation: balance can go negative!
  if (type == "CARD") { /* card logic */ }
  else if (type == "UPI") { /* upi logic */ }
}`,
            whyBad:
              "Any caller can corrupt `acc.balance` to `-9999`, and adding `WALLET` requires editing every `if/else` block.",
            goodTitle: "Encapsulated Validation + Polymorphic Dispatch",
            goodCode: `void process(const PaymentMethod& method, BankAccount& acc, double amt) {
  if (!acc.withdraw(amt)) return; // Balance invariant protected!
  method.pay(amt);                // Extensible polymorphic call
}`,
            whyGood:
              "`BankAccount` guarantees valid state, and `PaymentMethod` handles new payment gateways without modifying `process()`.",
            keyLines: [
              "Business invariants live inside the object owning the state.",
              "Polymorphism removes brittle type-checking conditionals."
            ]
          },
          python: {
            badTitle: "Unvalidated Public Field + Branching Type Checks",
            badCode: `def process(pay_type, account, amt):
    account["balance"] -= amt  # Can become negative!
    if pay_type == "CARD":
        print("Card")
    elif pay_type == "UPI":
        print("UPI")`,
            whyBad:
              "Raw dictionary mutation skips validation and forces central `if/elif` edits on every new method.",
            goodTitle: "Protected State + Polymorphic Method Call",
            goodCode: `def process(method: PaymentMethod, account: BankAccount, amt: float) -> None:
    if not account.withdraw(amt):
        raise ValueError("Insufficient funds")
    method.pay(amt)`,
            whyGood:
              "State invariants stay protected inside `BankAccount` and `process()` stays open to new payment types.",
            keyLines: [
              "`account.withdraw(amt)` acts as a single gatekeeper.",
              "`method.pay(amt)` delegates dynamically to the right class."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "GUI Frameworks & Game Engines",
        description: "Base `Widget` / `GameObject` classes define `render()` and `update()`, while buttons, text inputs, enemies, and projectiles inherit shared coordinates and override rendering polymorphically."
      },
      {
        context: "Database Drivers & Storage SDKs",
        description: "Application code talks to an abstract `Connection` interface (`query()`, `close()`), hiding complex TCP sockets, wire protocols, and buffer management inside concrete PostgreSQL or SQLite driver classes."
      }
    ],

    advantages: [
      "Encapsulation prevents accidental data corruption by enforcing invariants at class boundaries.",
      "Abstraction lowers cognitive load and isolates callers from implementation rewrites.",
      "Inheritance eliminates duplicating common attributes and shared parent behaviors.",
      "Polymorphism eliminates sprawling `switch/if-else` chains when adding new types."
    ],

    limitations: [
      "Overusing deep inheritance hierarchies creates fragile coupling between subclasses and parent changes.",
      "Excessive getters/setters (`getX()`/`setX()` for every field) break real encapsulation by exposing internals blindly.",
      "OOP adds slight memory/indirection overhead compared to tight flat C arrays in high-frequency numeric loops."
    ],

    tradeOffs: [
      "**Compile-Time vs Runtime Polymorphism:** Method overloading (same name, different parameter types) resolves at compile time with zero vtable cost; method overriding resolves dynamically at runtime for plug-and-play extensibility."
    ],

    comparisons: [
      {
        title: "Encapsulation vs Abstraction",
        headers: ["Dimension", "Encapsulation", "Abstraction"],
        rows: [
          ["Core Goal", "Protect data & bundle state with methods.", "Hide implementation complexity; expose essential contract."],
          ["Focus", "*How* data safety & visibility are enforced.", "*What* an object offers to callers."],
          ["Mechanism", "`private`/`protected` fields, validation methods.", "Abstract classes, interfaces, clean public APIs."],
          ["Analogy", "Locked vault around bank cash.", "ATM keypad hiding bank network servers."]
        ]
      },
      {
        title: "Compile-Time vs Runtime Polymorphism",
        headers: ["Aspect", "Compile-Time (Static)", "Runtime (Dynamic)"],
        rows: [
          ["Technique", "Method/Operator Overloading, Templates", "Method Overriding via Virtual Dispatch"],
          ["Binding Time", "Resolved by compiler before running", "Resolved at runtime from object's actual type"],
          ["Use Case", "`print(int)` vs `print(string)`", "`PaymentMethod.pay()` -> `UpiPayment` or `CardPayment`"]
        ]
      }
    ],

    commonMistakes: [
      "Confusing Encapsulation with Abstraction: hiding a field as `private` and blindly writing dumb `getField()` / `setField()` without validation gives zero real encapsulation.",
      "Thinking Inheritance is the primary way to reuse code—Composition (`HAS-A`) is often safer than Inheritance (`IS-A`).",
      "Explaining Polymorphism without showing why a parent reference holding different child instances removes `if/else` branching."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate briefly between Encapsulation and Abstraction.",
        hint: "Encapsulation bundles and protects internal state via access control; Abstraction hides complex internals behind a minimal public contract."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain compile-time and runtime polymorphism with clear examples.",
        hint: "Contrast method overloading (same class, different signatures) with method overriding (subclass specializes parent virtual method)."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain all four pillars of Object-Oriented Programming (Encapsulation, Abstraction, Inheritance, Polymorphism) with a cohesive real-world design example and class diagram.",
        hint: "Use BankAccount + PaymentMethod (or Vehicle/Notification) to show private state, abstract contract, derived classes, and polymorphic method calls."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "What is Encapsulation?",
          answer:
            "**Encapsulation** is the OOP principle of bundling data (attributes) and the methods operating on that data inside a single class while restricting direct external access (`private`) to preserve valid state."
        },
        {
          question: "What is Runtime Polymorphism?",
          answer:
            "**Runtime polymorphism** allows a base class or interface reference to invoke overridden methods of concrete derived classes dynamically at execution time (method overriding)."
        }
      ],
      fiveMark: `**Four Pillars of Object-Oriented Programming:**
1. **Encapsulation:** Wrapping data and methods into one unit (class) and hiding fields with \`private\` access so invalid edits are blocked. *Example:* \`BankAccount\` allows changes only via \`deposit()\` and \`withdraw()\` checks.
2. **Abstraction:** Showing only essential operations while hiding internal implementation details. *Example:* Calling \`payment.pay(500)\` hides gateway network protocols.
3. **Inheritance:** Deriving a specialized class from an existing base class to reuse common structure (\`IS-A\` relationship). *Example:* \`CardPayment\` and \`UpiPayment\` inherit common owner metadata from \`PaymentMethod\`.
4. **Polymorphism:** Allowing one interface call to behave differently depending on the runtime object (\`pay()\` executes card logic on \`CardPayment\` and UPI logic on \`UpiPayment\`).`,
      tenMark: `**1. Introduction:**
Object-Oriented Programming (OOP) structures software around interacting objects containing data and behavior rather than loose global variables and procedural functions. Its four pillars—**Encapsulation**, **Abstraction**, **Inheritance**, and **Polymorphism**—work together to ensure safety, modularity, and extensibility.

**2. Detailed Pillars With Banking Example:**
- **Encapsulation:** Protects internal state (\`-balance\`) inside \`BankAccount\`. External callers cannot set \`balance = -100\`; they must pass through \`withdraw(amount)\` validation.
- **Abstraction:** Defines an abstract \`PaymentMethod\` class exposing only \`pay(amount)\`, hiding card tokenization or UPI gateway calls.
- **Inheritance:** \`CardPayment\` and \`UpiPayment\` extend \`PaymentMethod\`, inheriting shared fields like \`ownerName\` while adding their own fields (\`last4Digits\`, \`upiId\`).
- **Polymorphism:** A \`checkout(PaymentMethod m, double amt)\` function calls \`m.pay(amt)\` uniformly; dynamic dispatch executes the exact subclass behavior at runtime.

**3. Class Diagram:**
\`PaymentMethod (abstract: +pay()) <|-- CardPayment (+pay())\` and \`<|-- UpiPayment (+pay())\`; \`BankAccount (-balance, +withdraw())\`.

**4. Conclusion:**
Encapsulation protects invariants, Abstraction decouples callers from internals, Inheritance shares structure, and Polymorphism enables open extension without brittle \`if/else\` chains.`
    },

    quickRevision: {
      oneMinuteSummary:
        "OOP organizes code into objects around 4 pillars: **Encapsulation** protects private data behind validated methods; **Abstraction** hides complexity behind simple interfaces; **Inheritance** reuses base traits (`IS-A`); **Polymorphism** lets one interface call run type-specific behavior at runtime.",
      keyDefinitions: [
        { term: "Encapsulation", definition: "Bundling state and behavior together while restricting direct access to internals." },
        { term: "Abstraction", definition: "Exposing what an entity does while hiding how it implements it." },
        { term: "Inheritance", definition: "Creating derived classes that acquire attributes/methods from a base class." },
        { term: "Polymorphism", definition: "Same interface/method call producing type-specific behavior (overloading / overriding)." }
      ],
      keyPoints: [
        "Encapsulation protects *how* data changes; Abstraction hides *implementation complexity*.",
        "Always validate state transitions inside mutating methods instead of exposing raw setters.",
        "Runtime polymorphism uses dynamic dispatch to remove type-based `if/else` ladders."
      ],
      keyDifferences: [
        "Encapsulation vs Abstraction: Encapsulation = data protection/hiding; Abstraction = complexity hiding via contracts.",
        "Overloading vs Overriding: Same name/different params at compile time vs subclass redefining parent method at runtime."
      ]
    },

    references: [
      {
        title: "Object-Oriented Analysis and Design with Applications",
        publisher: "Grady Booch et al. (Addison-Wesley)",
        note: "Classic textbook defining abstraction, encapsulation, modularity, and hierarchy."
      },
      {
        title: "C++ Core Guidelines — Classes and Class Hierarchies",
        publisher: "Standard C++ Foundation",
        note: "Practical rules on encapsulation, invariants, and virtual interfaces."
      }
    ]
  },

  relatedTopics: ["unit-1-1", "unit-1-2", "unit-1-3", "unit-2-0"]
};

export default unit10;
