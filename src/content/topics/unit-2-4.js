const unit24 = {
  id: "unit-2-4",
  unitId: "unit-2",
  title: "Behavioral Design Patterns",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["behavioral", "strategy", "observer", "command", "undo", "pub sub"],
  syllabusAlignment: [
    "Behavioral design patterns",
    "Strategy, Observer, Command"
  ],

  sections: {
    introduction: {
      summary:
        "Even with clean creation and structure, applications constantly coordinate **runtime behavior**: swapping pricing algorithms without editing checkout logic (**Strategy**), broadcasting an event like 'order delivered' to five independent modules (**Observer**), and supporting Undo/Redo or job queuing (**Command**).\n\n**Behavioral Design Patterns** focus on clean algorithms, communication contracts, and distributing responsibility cleanly across objects.",
      learningObjectives: [
        "Use **Strategy** to replace tangled `if-else` algorithm branches with interchangeable runtime strategies.",
        "Build **Observer** (one-to-many event broadcast) so subjects do not hardcode every subscriber.",
        "Implement **Command** to encapsulate method calls as objects supporting **Undo/Redo**, queuing, and audit logs.",
        "Recognize which behavioral pattern fits checkout pricing, notification triggers, and editor actions."
      ]
    },

    prerequisites: [
      {
        topic: "SOLID Principles & All 11 Design Patterns (unit-2-0, unit-2-1)",
        reason: "Strategy directly implements Open/Closed and Dependency Inversion; Observer decouples senders from listeners."
      }
    ],

    whyNeeded: {
      problem:
        "Without behavioral patterns: (1) adding every new discount formula adds another `else if` inside `Cart.checkout()`, (2) saving an order hardcodes `email.send()`, `sms.send()`, `analytics.track()`, and `loyalty.addPoints()`, turning `OrderService` into a coupled monster, and (3) adding Ctrl+Z Undo inside a text editor turns into messy reverse `if` logic scattered everywhere.",
      solution:
        "**Strategy** swaps algorithms via a clean interface, **Observer** lets listeners subscribe dynamically to events, and **Command** packs an action and its inverse `undo()` into a standalone object pushed onto a history stack."
    },

    analogy: {
      title: "Three Real-Life Coordination Workflows",
      story:
        "- **Strategy = Google Maps Travel Modes:** You have the same destination (`Origin -> Airport`), and swap the *routing strategy* at runtime between **Car**, **Metro**, and **Walking** without rebuilding Google Maps.\n- **Observer = YouTube Channel Subscriptions:** When a creator uploads a video (`Subject`), they do not individually phone 2 million viewers—YouTube notifies every *subscribed listener* (`Observer`) automatically.\n- **Command = Restaurant Waiter Order Slip:** Instead of shouting straight into the chef's ear, the waiter writes a self-contained **Ticket** (`2x Pasta, No Garlic`). Tickets can wait in a kitchen queue, run on another stove, or be **cancelled** before cooking!",
      mapping:
        "**Swappable route calculator** = Strategy. **Subscribe/Broadcast notifications** = Observer. **Written action ticket on a stack/queue** = Command."
    },

    simpleExplanation:
      "Here is how all three syllabus Behavioral patterns work internally:\n\n1. **Strategy (\"Interchangeable Algorithms\"):**\nDefines a strategy interface (e.g., `PricingStrategy.calculate(basePrice)`). A `CheckoutContext` holds a `PricingStrategy` pointer/reference (`HAS-A`) and delegates calculation to whichever strategy (`RegularPricing`, `DiwaliDiscount`, `VipMemberPricing`) is plugged in.\n\n2. **Observer (\"One-to-Many Broadcast / Pub-Sub\"):**\nA `Subject` (Publisher) keeps a list of `Observer` interfaces (`subscribe()`, `unsubscribe()`). Whenever the Subject's state changes (`orderStatus = SHIPPED`), it loops over the list calling `obs->update(event)`—knowing *nothing* about concrete Email, SMS, or Warehouse listeners.\n\n3. **Command (\"Action as an Object\"):**\nDefines `Command { execute(), undo() }`. When a user clicks **InsertText** or **Bold** (or presses Smart Remote button 1), the UI (*Invoker*) creates `InsertTextCommand(editor, \"Hi\")`, calls `cmd.execute()`, and pushes `cmd` onto an `undoStack`. Pressing **Ctrl+Z** simply pops the top command and calls `cmd.undo()`!",

    formalDefinition:
      "**Behavioral Design Patterns** govern algorithms and responsibility assignment between interacting objects. The TCS504 syllabus covers **Strategy** (encapsulating interchangeable algorithms), **Observer** (one-to-many state-change dependency notification), and **Command** (encapsulating requests as objects supporting parameterization, queuing, and undoable operations).",

    howItWorks: [
      {
        step: "Step 1 — Extract Swappable Behavior Into Strategy",
        detail: "Move branching algorithm cases out of `Context` into separate `Strategy` classes implementing one clean interface; inject the desired strategy at construction or runtime."
      },
      {
        step: "Step 2 — Decouple Event Emitters With Observer",
        detail: "Store a collection of `Observer` callbacks/interfaces inside `Subject`; emit events via `notifyAll(event)` so new subscribers attach without modifying `Subject`."
      },
      {
        step: "Step 3 — Reify Reversible Actions With Command",
        detail: "Create concrete `Command` objects storing receiver reference + previous state, execute via `cmd.execute()`, push onto `undoStack`, and reverse cleanly in `cmd.undo()`."
      },
      {
        step: "Step 4 — Guard Against Memory Leaks & Unbounded Undo",
        detail: "Allow Observers to `unsubscribe()` cleanly (avoiding dangling references) and bound the Command undo stack size (e.g., last 50 edits)."
      }
    ],

    diagrams: [
      {
        title: "Observer Broadcast Flow — Decoupling Event Producer From Listeners",
        caption: "OrderPublisher loops over registered Observer interfaces without importing concrete Email, Sms, or Analytics classes.",
        walkthrough: "EmailService and InventoryService attach once; on `placeOrder()`, OrderPublisher emits the event blindly to every subscribed observer.",
        chart: `sequenceDiagram
    participant E as EmailObserver
    participant I as InventoryObserver
    participant O as OrderPublisher (Subject)
    participant C as Customer

    E->>O: subscribe(emailObs)
    I->>O: subscribe(invObs)
    C->>O: confirmOrder(orderId)
    O->>E: update(OrderConfirmed)
    O->>I: update(OrderConfirmed)`
      },
      {
        title: "Command Pattern — Invoker, Undo Stack & Receiver",
        caption: "Invoker (`TextEditorUI`) triggers `execute()` and saves commands on an Undo Stack without knowing internal text edits.",
        walkthrough: "Ctrl+Z pops the most recent Command object and calls `undo()`, restoring prior document state cleanly.",
        chart: `flowchart LR
    INV["EditorInvoker\n(runs & stores history)"] -->|"1. execute()"| CMD["AppendCommand\ndoc + addedText"]
    CMD -->|mutates| DOC["Document\ntext buffer"]
    STK["Undo Stack\n(FILO history)"] -.->|"2. Ctrl+Z pops & undo()"| CMD

    classDef inv fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef cmd fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef doc fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class INV inv;
    class CMD,STK cmd;
    class DOC doc;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing **Command Pattern With Working Undo** alongside **Observer Event Notifications** in C++ and Python.",
      walkthrough:
        "Trace how `TextEditor` executes `AppendTextCommand` (pushing onto `undoStack`), broadcasts changes to registered observers, and cleanly reverses the edit on `undoLast()`.",
      multiLangExamples: [
        {
          title: "Undoable Command Stack + Observer Broadcast (C++ / Python)",
          description: "Shows both a stateful `undo()` Command implementation and Observer decoupling in clean, runnable code.",
          languageNote:
            "In C, Strategy uses function pointers (`int (*pricing_fn)(int)`), Observer stores callback arrays, and Command stores function pointer + undo payload struct.",
          languages: {
            cpp: {
              title: "behavioral_patterns.cpp — Command (Undo) + Observer",
              code: `#include <iostream>
#include <memory>
#include <stack>
#include <string>
#include <vector>

// ===== 1. OBSERVER PATTERN =====
class DocObserver {
public:
  virtual ~DocObserver() = default;
  virtual void onDocChanged(const std::string& content) = 0;
};

class WordCounterObserver : public DocObserver {
public:
  void onDocChanged(const std::string& content) override {
    std::cout << "[WordCounter] length = " << content.size() << "\\n";
  }
};

class Document {
  std::string text;
  std::vector<DocObserver*> observers;
  void notify() {
    for (auto* obs : observers) obs->onDocChanged(text);
  }
public:
  void subscribe(DocObserver* obs) { observers.push_back(obs); }
  void append(const std::string& s) { text += s; notify(); }
  void trimTail(size_t n) {
    if (n <= text.size()) text.erase(text.size() - n);
    notify();
  }
};

// ===== 2. COMMAND PATTERN WITH UNDO =====
class Command {
public:
  virtual ~Command() = default;
  virtual void execute() = 0;
  virtual void undo() = 0;
};

class AppendCommand : public Command {
  Document& doc;
  std::string chunk;
public:
  AppendCommand(Document& d, std::string s) : doc(d), chunk(std::move(s)) {}
  void execute() override { doc.append(chunk); }
  void undo() override { doc.trimTail(chunk.size()); }
};

class EditorHistory {
  std::stack<std::unique_ptr<Command>> undoStack;
public:
  void run(std::unique_ptr<Command> cmd) {
    cmd->execute();
    undoStack.push(std::move(cmd));
  }
  void undo() {
    if (undoStack.empty()) return;
    undoStack.top()->undo();
    undoStack.pop();
  }
};`,
              explanation: "Notice clean separation: `Document` notifies any observer blindly on edit, while `EditorHistory` supports multi-step Undo via `Command` objects without knowing document internals.",
              keyLines: [
                "`AppendCommand` captures `chunk.size()` so `undo()` trims the exact inserted characters.",
                "`Document::notify()` broadcasts updates to all subscribed `DocObserver*` instances."
              ]
            },
            python: {
              title: "behavioral_patterns.py — Strategy + Observer + Command",
              code: `from abc import ABC, abstractmethod


# ===== STRATEGY =====
class DiscountStrategy(ABC):
    @abstractmethod
    def apply(self, total: float) -> float:
        pass


class NoDiscount(DiscountStrategy):
    def apply(self, total: float) -> float:
        return total


class FestivalDiscount(DiscountStrategy):
    def apply(self, total: float) -> float:
        return round(total * 0.80, 2)


# ===== COMMAND WITH UNDO =====
class Command(ABC):
    @abstractmethod
    def execute(self) -> None:
        pass

    @abstractmethod
    def undo(self) -> None:
        pass


class Document:
    def __init__(self):
        self.text = ""
        self._observers = []  # Observer list

    def subscribe(self, fn) -> None:
        self._observers.append(fn)

    def _notify(self) -> None:
        for fn in self._observers:
            fn(self.text)

    def append(self, s: str) -> None:
        self.text += s
        self._notify()

    def drop_last(self, count: int) -> None:
        self.text = self.text[:-count] if count else self.text
        self._notify()


class AppendCommand(Command):
    def __init__(self, doc: Document, chunk: str):
        self.doc = doc
        self.chunk = chunk

    def execute(self) -> None:
        self.doc.append(self.chunk)

    def undo(self) -> None:
        self.doc.drop_last(len(self.chunk))`,
              explanation: "Python cleanly supports both class-based strategies/commands and lightweight callback observers inside `Document._observers`.",
              keyLines: [
                "`FestivalDiscount.apply` swaps pricing logic dynamically.",
                "`AppendCommand.undo` restores state cleanly on Ctrl+Z."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Observer vs Hardcoded Notification Coupling",
        problem: "Calling `emailService.send()`, `smsService.send()`, `pushService.send()` directly inside `OrderService::placeOrder()` breaks SRP and OCP—adding WhatsApp or Analytics forces editing core order placement logic.",
        languageNote: "Compare rigid hardcoded fan-out vs clean Observer subscription.",
        languages: {
          cpp: {
            badTitle: "OrderService Tightly Coupled to Every Channel",
            badCode: `void placeOrder(Order o) {
  saveToDb(o);
  emailService.sendConfirmation(o);
  smsService.sendOtpAlert(o);
  analytics.logPurchase(o); // Must edit OrderService for every new consumer!
}`,
            whyBad: "`OrderService` depends on 4 unrelated concrete modules; unit testing `placeOrder` requires mocking all of them.",
            goodTitle: "Decoupled Observer Broadcast",
            goodCode: `void placeOrder(Order o) {
  saveToDb(o);
  eventBus.notifyObservers(OrderPlaced{o.id}); // Zero coupling to listeners!
}`,
            whyGood: "New listeners attach independently without touching `OrderService`.",
            keyLines: [
              "Adding `WhatsAppObserver` touches 0 lines in `OrderService`."
            ]
          },
          python: {
            badTitle: "Hardcoded Side-Effect Chain",
            badCode: `def place_order(order):
    db.save(order)
    email.send(order)
    sms.send(order)
    loyalty.award(order)`,
            whyBad: "Every new downstream listener modifies core checkout code.",
            goodTitle: "Observer Publisher Loop",
            goodCode: `def place_order(order):
    db.save(order)
    for observer in observers:
        observer.on_order_placed(order)`,
            whyGood: "Subscribers register/unregister dynamically at runtime.",
            keyLines: [
              "Core `place_order` stays small, testable, and closed to modification."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "UI Event Listeners, React State & Kafka/Event Hubs (Observer)",
        description: "DOM `addEventListener`, RxJS Observables, and microservice event topics implement Observer/Pub-Sub semantics."
      },
      {
        context: "Text Editors, DB Migrations & Ride-Pricing Engines (Command & Strategy)",
        description: "Figma/VS Code Undo stacks use **Command** (`up`/`down` DB migrations too!); Uber surge pricing & Google Maps routing use **Strategy**."
      }
    ],

    advantages: [
      "**Strategy** eliminates nested algorithm `if-else` chains cleanly.",
      "**Observer** decouples event producers from unbounded consumers.",
      "**Command** unlocks Undo/Redo, macro recording, delayed execution, and retry queues effortlessly."
    ],

    limitations: [
      "**Observer danger:** Uncontrolled observer chains (*cascading updates*) can trigger infinite notification loops or memory leaks if observers fail to unsubscribe.",
      "**Command proliferation:** Creating a separate Command class for every tiny action adds boilerplate if Undo/Queuing is unnecessary."
    ],

    tradeOffs: [
      "**Push vs Pull Observer:** Pushing full event payloads is fast and convenient, while pulling only needed fields from Subject keeps payloads flexible."
    ],

    comparisons: [
      {
        title: "Behavioral Patterns Quick Comparison",
        headers: ["Pattern", "Core Intent", "Cardinality / Coupling", "Standout Feature"],
        rows: [
          ["Strategy", "Encapsulate & swap algorithms at runtime", "Context holds `1` active Strategy", "Eliminates algorithm `if-else` branches"],
          ["Observer", "Notify multiple listeners when state changes", "Subject broadcasts to `0..*` Observers", "Dynamic runtime subscribe / unsubscribe"],
          ["Command", "Turn request/action into first-class object", "Invoker triggers Command -> Receiver", "Enables Undo/Redo, Queues & Macros"]
        ]
      }
    ],

    commonMistakes: [
      "Forgetting to unsubscribe destroyed UI widgets or services in **Observer** (causes classic *lapsed listener* memory leaks).",
      "Saving only *forward* logic inside **Command** and then failing to implement Undo properly because initial state wasn't captured before `execute()`.",
      "Confusing **Strategy** and **State**—Strategy swaps algorithm choices supplied externally by the caller; State transitions automatically based on internal lifecycle rules."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why does the Command Pattern make implementing Undo/Redo straightforward?",
        hint: "Each executed action becomes an object holding both `execute()` and `undo()` plus pre-action state, stored chronologically on an undo stack."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the Observer Pattern with a sequence diagram and code/scenario example. Mention one major risk of using Observer.",
        hint: "Highlight `Subject.subscribe()`/`notifyAll()`, Email+Inventory listeners, and the lapsed-listener memory leak or cascading update risk."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain Strategy, Observer, and Command Design Patterns with intent, diagrams/code, real-world uses, and trade-offs.",
        hint: "Explain problem solved by each + concrete examples (Pricing/Routing for Strategy, Order Events for Observer, Text Editor Undo for Command)."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "State the intent of the Strategy Pattern.",
          answer:
            "**Strategy** encapsulates a family of interchangeable algorithms behind a common interface so the client can swap algorithms cleanly at runtime without modifying context code."
        },
        {
          question: "What is the 'lapsed listener' bug in Observer?",
          answer:
            "If an Observer fails to call `unsubscribe()`, the Subject keeps holding a reference to it, preventing garbage collection and causing memory leaks or ghost callbacks."
        }
      ],
      fiveMark: `**Observer Design Pattern:**
- **Intent:** Define a one-to-many dependency so when a Subject changes state, all subscribed Observers update automatically.
- **Participants:** \`Subject\` (\`subscribe\`, \`unsubscribe\`, \`notifyAll\`), \`Observer\` interface (\`update\`), and concrete listeners (\`EmailObserver\`, \`InventoryObserver\`).
- **Benefits:** Subject stays decoupled from concrete listeners (satisfies OCP).
- **Risk:** Lapsed-listener memory leaks if observers are not unsubscribed, or unpredictable notification order.`,
      tenMark: `**1. Purpose of Behavioral Patterns:**
Behavioral patterns coordinate algorithms and communication cleanly at runtime.

**2. The Three Syllabus Behavioral Patterns:**
1. **Strategy:** Wraps interchangeable algorithms (\`UpiStrategy\`, \`CardStrategy\`, \`DiwaliPricing\`) behind a shared interface. Replaces rigid \`if-else\` blocks and allows runtime swapping.
2. **Observer:** Maintains a subscriber list on a Subject. On state change (\`OrderPlaced\`), \`notifyObservers()\` broadcasts to Email, SMS, and Analytics independently without hardcoding them inside \`OrderService\`.
3. **Command:** Reifies an operation as an object implementing \`execute()\` and \`undo()\`. Invoker triggers commands and stores history on stacks for Ctrl+Z Undo/Redo, background job queues, or audit trails.

**3. Summary:**
Strategy swaps *how* work runs; Observer broadcasts *that* an event occurred; Command captures *an action object* for execution, queuing, or undo.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Strategy swaps interchangeable algorithms; Observer notifies many subscribers on Subject state changes; Command turns actions into objects for Undo/Redo and queuing.",
      keyDefinitions: [
        { term: "Strategy", definition: "Interchangeable algorithm family injected into a Context at runtime." },
        { term: "Observer", definition: "One-to-many publish-subscribe notification mechanism decoupling Subject from listeners." },
        { term: "Command", definition: "Encapsulates request + target + state into an object with `execute()` and `undo()`." }
      ],
      keyPoints: [
        "Always support `unsubscribe()` in Observer to avoid lapsed-listener leaks.",
        "Store prior state or delta inside Command objects to support reliable `undo()`."
      ],
      keyDifferences: [
        "Strategy = swaps 1 algorithm (1-to-1); Observer = broadcasts events (1-to-many); Command = reifies actions for undo/queueing."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides",
        note: "Chapter 5: Behavioral Patterns (Command, Observer, Strategy)."
      }
    ]
  },

  relatedTopics: ["unit-2-1", "unit-2-7", "unit-2-0", "unit-2-10"]
};

export default unit24;
