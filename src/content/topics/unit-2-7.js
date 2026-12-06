const unit27 = {
  id: "unit-2-7",
  unitId: "unit-2",
  title: "Strategy vs Observer vs Command",
  difficulty: "Intermediate",
  estimatedMinutes: 25,
  keywords: ["strategy", "observer", "command", "behavioral", "comparison"],
  syllabusAlignment: [
    "Behavioral design patterns comparison",
    "Strategy vs Observer vs Command"
  ],

  sections: {
    introduction: {
      summary:
        "All three syllabus Behavioral patterns—**Strategy**, **Observer**, and **Command**—use interfaces/polymorphism to decouple objects at runtime. In a quick glance at code, all three pass an interface object or callback to another class.\n\nYet each solves an unmistakably different coordination problem: **Strategy swaps HOW a task is computed**, **Observer broadcasts WHAT JUST HAPPENED to listeners**, and **Command turns an ACTION REQUEST into a queueable, undoable object**!",
      learningObjectives: [
        "Separate Strategy, Observer, and Command cleanly by intent, object cardinality (`1:1` vs `1:N` vs `Invoker -> Command -> Receiver`), and statefulness.",
        "Recognize why Checkout Pricing uses Strategy, Order Event Fan-Out uses Observer, and Ctrl+Z / Async Worker Queues use Command.",
        "Combine all three cleanly in a cohesive system without confusing their roles."
      ]
    },

    prerequisites: [
      {
        topic: "Behavioral Design Patterns (unit-2-4)",
        reason: "Understanding individual Strategy, Observer, and Command implementations clarifies how their data flows diverge."
      }
    ],

    whyNeeded: {
      problem:
        "Teams often blur behavioral interfaces together—implementing Undo clumsily via Observer listeners, or storing a single Strategy list and calling it 'Observer'. Understanding their exact boundaries keeps event buses, algorithm hooks, and undo stacks clean.",
      solution:
        "Ask one diagnostic question: **Are you picking *1 algorithm* to compute an answer (`Strategy`), *notifying N listeners* about an event (`Observer`), or *storing an action object* to run later/undo (`Command`)?**"
    },

    analogy: {
      title: "Three Ways to Coordinate a Taxi Dispatch App",
      story:
        "- **Strategy = Fare Pricing Formula (`SurgePricing` vs `FlatAirportRate`):** When calculating trip price, the app picks **one** pricing strategy formula right now and gets back `₹450`.\n- **Observer = 'Driver Arrived!' Broadcast (`Driver -> Passenger + ETA Widget + Safety Monitor`):** Once the trip status updates to `ARRIVED`, the trip object notifies **all subscribed modules** simultaneously.\n- **Command = Queued 'ChargeCardCommand' / 'CancelRideCommand':** Packed into a standalone job object with ride ID + amount + retry metadata so a worker queue can execute it safely later—or reverse it with `undo()` (`RefundRideCommand`)!",
      mapping:
        "**Pick 1 formula** = Strategy. **Broadcast event to N subscribers** = Observer. **Pack an executable/undoable task ticket** = Command."
    },

    simpleExplanation:
      "Compare the three across 3 crisp axes:\n\n1. **Strategy (1-to-1 Swappable Algorithm):**\n- `Context` holds **one** `Strategy` at a time (`pricingStrategy.compute(cart)`).\n- Usually **stateless** logic returning a computed result or performing one step.\n- Focus: *How* should this work happen?\n\n2. **Observer (1-to-Many Broadcast):**\n- `Subject` holds **0 to N** `Observer` subscribers (`observers.forEach(o => o.update(ev))`).\n- One-way notification when Subject changes state.\n- Focus: *Who* needs to react when event X happens?\n\n3. **Command (Action Reified Into an Object):**\n- `Invoker` triggers `command.execute()` -> acts on `Receiver`.\n- Often **stateful** (stores command arguments + prior value so `undo()` can reverse `execute()`).\n- Focus: Decouple *when/who invokes* from *execution*, enabling **Undo/Redo**, **job queues**, **macros**, and **retries**.",

    formalDefinition:
      "Within Behavioral Design Patterns, **Strategy** encapsulates interchangeable algorithms for a Context (1-to-1 delegation), **Observer** defines a publish-subscribe broadcast linking one Subject to N listeners (1-to-many notification), and **Command** encapsulates a request with receiver, arguments, and undo metadata as a standalone executable object.",

    howItWorks: [
      {
        step: "Step 1 — Check Cardinality (One Active Choice vs Fan-Out)",
        detail: "Looping over unknown listeners = Observer; selecting one active calculation/routing algorithm = Strategy."
      },
      {
        step: "Step 2 — Check Lifecycle of the Request (Immediate vs Queued/Undoable)",
        detail: "Need immediate answer (`sort()`, `calculateTax()`) -> Strategy. Need queued execution, logging, or Ctrl+Z `undo()` -> Command."
      },
      {
        step: "Step 3 — Combine Without Mixing Roles",
        detail: "In a rich editor: **Command** runs `InsertText.execute()` + saves `undo()`, while Document emits changes to word-count/autosave via **Observer**."
      }
    ],

    diagrams: [
      {
        title: "Strategy vs Observer vs Command — Flow Topology",
        caption: "Visualizing 1-to-1 algorithm delegation (Strategy), 1-to-many fan-out (Observer), and queued/undoable command invocation (Command).",
        walkthrough: "Notice arrow counts and storage: Strategy selects 1 box; Observer fans out to N boxes; Command stores an action object on an Undo Stack acting on Receiver.",
        chart: `flowchart TD
    S["STRATEGY (1-to-1 Algorithm Swap)\nCheckout ---> PricingStrategy (Upi / Card / Discount)"]
    O["OBSERVER (1-to-Many Broadcast)\nOrderSubject ---> Email + Sms + Analytics"]
    C["COMMAND (Reified Action + History)\nButton ---> CmdObject(execute/undo) ---> Document + UndoStack"]

    classDef s fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef o fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef c fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class S s;
    class O o;
    class C c;`
      }
    ],

    practicalExample: {
      scenario:
        "Contrast how an Order Checkout uses **Strategy** (discount rule), **Observer** (order event listeners), and **Command** (reversible balance debit) cleanly side by side.",
      walkthrough:
        "Notice how none of the three overlaps: `PricingStrategy` computes total, `DebitWalletCommand` mutates balance with rollback support, and `OrderNotifier` broadcasts completion.",
      multiLangExamples: [
        {
          title: "Strategy + Command + Observer in One Workflow (C++ / Python)",
          description: "Shows the exact division of responsibility between algorithm calculation (Strategy), reversible action (Command), and event fan-out (Observer).",
          languageNote:
            "In C, Strategy is a calculation callback pointer, Observer is an array of event callbacks, and Command is a struct carrying `{ exec_fn, undo_fn, payload }`.",
          languages: {
            cpp: {
              title: "compare_behavioral.cpp — Clean Role Separation",
              code: `#include <iostream>
#include <vector>

// 1. STRATEGY: Computes final price (1 active algorithm)
class PricingStrategy {
public:
  virtual ~PricingStrategy() = default;
  virtual double total(double base) = 0;
};
class StudentPricing : public PricingStrategy {
public:
  double total(double base) override { return base * 0.85; }
};

// 2. OBSERVER: Broadcasts to 0..N independent listeners
class OrderListener {
public:
  virtual ~OrderListener() = default;
  virtual void onPaid(double amount) = 0;
};

// 3. COMMAND: Reversible operation with execute + undo
class WalletDebitCommand {
  double& walletBalance;
  double amount;
public:
  WalletDebitCommand(double& bal, double amt) : walletBalance(bal), amount(amt) {}
  void execute() { walletBalance -= amount; }
  void undo()    { walletBalance += amount; }
};

void checkout(double basePrice, PricingStrategy& pricing,
              double& wallet, std::vector<OrderListener*>& listeners) {
  double due = pricing.total(basePrice);       // Strategy (HOW to price)
  WalletDebitCommand debitCmd(wallet, due);    // Command (EXECUTABLE action)
  debitCmd.execute();
  for (auto* l : listeners) l->onPaid(due);    // Observer (WHO to notify)
}`,
              explanation: "Each pattern plays one distinct role in `checkout`: Strategy computes `due`, Command debits `wallet` reversibly, and Observer notifies listeners.",
              keyLines: [
                "`pricing.total(basePrice)` returns a calculated value (Strategy).",
                "`debitCmd.execute()` / `undo()` handles reversible state action (Command).",
                "`for (auto* l : listeners)` notifies all independent observers (Observer)."
              ]
            },
            python: {
              title: "compare_behavioral.py — Role Separation in Python",
              code: `class StudentPricing:  # Strategy: compute final price
    def total(self, base: float) -> float:
        return round(base * 0.85, 2)


class DebitCommand:  # Command: reversible debit action
    def __init__(self, account: dict, amount: float):
        self.account = account
        self.amount = amount

    def execute(self) -> None:
        self.account["balance"] -= self.amount

    def undo(self) -> None:
        self.account["balance"] += self.amount


def checkout(base_price: float, pricing_strategy, account: dict, observers: list) -> None:
    due = pricing_strategy.total(base_price)    # Strategy
    cmd = DebitCommand(account, due)          # Command
    cmd.execute()
    for obs in observers:                     # Observer
        obs(due)`,
              explanation: "Three lines in `checkout` clearly distinguish computing an algorithm, running a reversible action, and broadcasting to subscribers.",
              keyLines: [
                "No overlap: you would never ask an Observer to compute prices or Strategy to manage an Undo stack."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Do Not Misuse Observer for Strategy or Undo",
        problem: "Trying to collect return values from an Observer list (`for obs in listeners: price = obs.compute()`) creates race conditions and fragile order dependencies.",
        languageNote: "Never make Subject rely on return values from Observers—use Strategy when you need an algorithm output.",
        languages: {
          cpp: {
            badTitle: "Misusing Observer List to Pick Return Values",
            badCode: `double price = 100.0;
for (auto* plugin : observers) {
  price = plugin->adjustPrice(price); // Fragile order-dependent side effects!
}`,
            whyBad: "Observers become order-dependent hooks instead of independent notifications; registering listeners changes business math silently.",
            goodTitle: "Explicit Pricing Strategy + Notify-Only Observers",
            goodCode: `double finalPrice = pricingStrategy.total(100.0); // Explicit 1 algorithm
for (auto* l : observers) l->onPriceComputed(finalPrice); // Read-only broadcast`,
            whyGood: "Price calculation is deterministic (Strategy) and notifications remain side-effect-isolated (Observer).",
            keyLines: [
              "Observers react to facts; they should not mutate core algorithm outputs."
            ]
          },
          python: {
            badTitle: "Order-Dependent Observer Mutation",
            badCode: `for hook in observers:
    price = hook.modify(price)  # Unpredictable pricing math!`,
            whyBad: "Reordering subscribers alters financial totals silently.",
            goodTitle: "Single Strategy + Broadcast Observers",
            goodCode: `final_price = pricing_strategy.total(price)
for obs in observers:
    obs.on_priced(final_price)`,
            whyGood: "Clear separation between computation and notification.",
            keyLines: [
              "Guaranteed deterministic price calculation."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Collaborative Document Editors & Fintech Engines",
        description: "Text layout = **Strategy**, Ctrl+Z Edit History = **Command**, Real-time cursor/autosave alerts = **Observer**."
      }
    ],

    advantages: [
      "Prevents misapplying pub-sub events where deterministic algorithm substitution or undo stacks belong."
    ],

    limitations: [
      "Using full Command classes when a 1-line lambda Strategy works creates needless boilerplate."
    ],

    tradeOffs: [
      "**Stateless Function/Strategy vs Stateful Command Object:** Use a simple Strategy callback until you explicitly need queuing, delayed execution, audit logs, or `undo()`."
    ],

    comparisons: [
      {
        title: "Strategy vs Observer vs Command — Exam Matrix",
        headers: ["Dimension", "Strategy", "Observer", "Command"],
        rows: [
          ["Core Intent", "Swap *how* an algorithm computes something", "Broadcast *what* just changed to listeners", "Pack an *action request* as a standalone object"],
          ["Cardinality", "**1-to-1** (1 active Strategy in Context)", "**1-to-Many** (`Subject -> 0..* Observers`)", "**Invoker -> Command -> Receiver**"],
          ["Statefulness", "Usually **stateless** algorithm", "Stateless push/pull notification", "Often **stateful** (stores args & undo snapshot)"],
          ["Return Value?", "Often returns computed output (`price`, `route`)", "Typically `void` broadcast (no return expected)", "`void execute()`, `void undo()`"],
          ["Killer Feature", "Zero algorithm `if-else` branches", "Dynamic runtime pub/sub decoupling", "Undo/Redo stacks, Job queues, Macros, Retries"],
          ["Classic Example", "Payment / Sorting / Discount strategy", "YouTube notifications / Order alerts", "Text Editor Undo / Smart Remote"]
        ]
      }
    ],

    commonMistakes: [
      "Expecting return values from `Observer.update()`—Observer is broadcast notification, not algorithm calculation.",
      "Writing full Undo Command infrastructure when you merely needed to swap 2 sorting comparators (Strategy).",
      "Forgetting that Strategy changes *one object's internal algorithm*, while Command decouples the *button/scheduler* from executing/undoing an operation."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Give one killer feature that distinguishes Strategy, Observer, and Command from one another.",
        hint: "Strategy = interchangeable runtime algorithms (1-to-1); Observer = event fan-out to many subscribers (1-to-N); Command = Undo/Redo & job queuing via action objects."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate between Strategy, Observer, and Command Design Patterns with a comparison matrix and an example workflow combining them.",
        hint: "Use 5–6 dimensions (Intent, Cardinality, Statefulness, Undo Support, Example) and Checkout / Text Editor workflow."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Compare Strategy, Observer, and Command briefly.",
          answer:
            "**Strategy** swaps one interchangeable algorithm (1-to-1), **Observer** broadcasts state changes to many subscribers (1-to-N), and **Command** encapsulates actions as objects to enable Undo/Redo and queuing."
        }
      ],
      fiveMark: `**Strategy vs Observer vs Command:**
1. **Strategy (Algorithm Substitution):** Context holds *one* active Strategy interface (\`PricingStrategy\`). Swaps *how* work is computed without \`if-else\`.
2. **Observer (Event Broadcast):** Subject maintains *zero-to-many* Observers and notifies all subscribers when state changes (\`OrderPlaced -> Email + SMS\`).
3. **Command (Action Object):** Reifies an action (\`execute()\`, \`undo()\`) between Invoker and Receiver so commands can be queued, logged, or reversed on an Undo stack.
4. **Summary:** Strategy = *how*; Observer = *who to notify*; Command = *executable/undoable task object*.`,
      tenMark: `**1. Architectural Distinction:**
While all three rely on interface polymorphism, they address distinct runtime coordination axes: algorithms, notifications, and executable actions.

**2. Deep Side-by-Side Analysis:**
- **Strategy:** 1-to-1 delegation from Context to a stateless algorithm (\`DiscountStrategy\`). Returns computed result cleanly.
- **Observer:** 1-to-many publish-subscribe fan-out (\`Subject -> N Listeners\`). One-way void notifications keep producer decoupled from consumers.
- **Command:** Reifies invocation into a stateful object holding receiver, arguments, \`execute()\`, and \`undo()\`. Supports Ctrl+Z history, batching, and worker queues.

**3. Real E-Commerce Checkout Synthesis:**
\`PricingStrategy\` computes the order price (Strategy), \`DebitWalletCommand\` safely applies and can roll back wallet charges (Command), and \`OrderPublisher\` alerts Email/Inventory/Analytics (Observer).`
    },

    quickRevision: {
      oneMinuteSummary:
        "Strategy = 1 swappable algorithm; Observer = 1-to-many state notification; Command = action object with `execute()` & `undo()` for Undo stacks and queues.",
      keyDefinitions: [
        { term: "Strategy", definition: "1-to-1 interchangeable algorithm contract." },
        { term: "Observer", definition: "1-to-many event broadcast decoupling publishers from listeners." },
        { term: "Command", definition: "Stateful action object enabling execution, queuing, and Undo/Redo." }
      ],
      keyPoints: [
        "Never use Observers to accumulate return values—use Strategy.",
        "Only Command carries undo snapshots and queueing semantics natively."
      ],
      keyDifferences: [
        "How to compute (Strategy) vs Who to alert (Observer) vs Action ticket + Undo (Command)."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides",
        note: "Chapter 5: Behavioral Patterns Comparison."
      }
    ]
  },

  relatedTopics: ["unit-2-4", "unit-2-1", "unit-2-6", "unit-2-10"]
};

export default unit27;
