const unit21 = {
  id: "unit-2-1",
  unitId: "unit-2",
  title: "All 11 Design Patterns (as per syllabus)",
  difficulty: "Intermediate",
  estimatedMinutes: 40,
  keywords: [
    "design patterns", "gof", "creational", "structural", "behavioral",
    "singleton", "factory method", "abstract factory", "builder",
    "adapter", "decorator", "proxy", "bridge",
    "strategy", "observer", "command"
  ],
  syllabusAlignment: [
    "Design patterns overview",
    "Creational patterns",
    "Structural patterns (incl. Bridge)",
    "Behavioral patterns"
  ],

  sections: {
    introduction: {
      summary:
        "Good programmers rarely reinvent solutions to recurring software design problems from zero. When dozens of engineers solve the same tricky structural problem—like building complex objects cleanly, adapting legacy APIs, decoupling abstractions from platforms, or swapping algorithms at runtime—reusable blueprints emerge.\n\nThose proven, reusable blueprints are called **Design Patterns**. Your TCS504 syllabus focuses on **11 core patterns** across three categories: **Creational (4)**, **Structural (4 — including Bridge)**, and **Behavioral (3)**.",
      learningObjectives: [
        "Understand why Design Patterns exist and how Creational, Structural, and Behavioral families solve distinct problems.",
        "State the exact intent, real-world example, and trade-offs for all 11 syllabus patterns: Singleton, Factory Method, Abstract Factory, Builder, Adapter, Decorator, Proxy, Bridge, Strategy, Observer, and Command.",
        "Understand the **Bridge Pattern** thoroughly—how it splits Abstraction from Implementation to prevent M × N subclass explosion.",
        "Select the right pattern cleanly for Low-Level Design (LLD) problems and 10-mark exam questions."
      ]
    },

    prerequisites: [
      {
        topic: "Four OOP Pillars, Inheritance vs Composition & SOLID Principles (unit-1-0, unit-1-1, unit-2-0)",
        reason: "Every GoF design pattern is built on interfaces, polymorphism, composition over inheritance, and SOLID principles (especially OCP and DIP)."
      }
    ],

    whyNeeded: {
      problem:
        "Without shared pattern vocabulary, two problems hit growing teams: (1) developers write tangled `if-else` chains, giant constructors, or rigid `M × N` inheritance trees whenever requirements change, and (2) during design reviews, it takes 15 minutes to explain *'wrap the old payment API inside a helper with the new method name'* instead of simply saying *'use an Adapter'*.",
      solution:
        "**Design Patterns** provide battle-tested OOP architectures that decouple *what changes* from *what stays stable*—giving teams both clean extensibility (Open/Closed Principle) and a shared engineering vocabulary."
    },

    analogy: {
      title: "Standard Architectural Blueprints in Civil Engineering",
      story:
        "When bridge engineers design a river crossing, they do not invent physics tricks from scratch. Depending on span length, soil, and load, they choose from proven structural blueprints—**arch bridge**, **suspension bridge**, or **cantilever truss**. Naming the pattern immediately communicates stress distribution, materials, and trade-offs to every engineer on site.\n\nSoftware Design Patterns work identically: they are not copy-paste code libraries, they are **architectural templates** adapted to your classes and programming language.",
      mapping:
        "**How you manufacture parts safely** = Creational Patterns (4). **How you snap parts and interfaces together cleanly** = Structural Patterns (4, including Bridge). **How parts communicate and switch behaviors at runtime** = Behavioral Patterns (3)."
    },

    simpleExplanation:
      "Here is the complete 11-pattern syllabus map grouped by **what problem each family solves**:\n\n### 1. Creational Patterns (4) — Controlling *How Objects Are Created*\n- **Singleton:** Guarantees *only one* shared instance of a class exists across the entire app (e.g., `ConfigManager`, `Logger`, `ConnectionPool`), with a global access point.\n- **Factory Method:** Defines an interface/method for creating one product (`createTransport()`), while letting subclasses decide *which* concrete class (`Truck` vs `Ship`) to instantiate.\n- **Abstract Factory:** Creates **entire families of matching objects** without specifying concrete classes (e.g., `DarkThemeFactory` creates both `DarkButton` AND `DarkCheckbox` so styles never mismatch).\n- **Builder:** Constructs complex objects with many optional parts **step by step** (`HttpRequest.builder().url(...).timeout(5000).build()`), eliminating confusing 10-argument constructors.\n\n### 2. Structural Patterns (4) — Organizing *How Classes & Objects Connect*\n- **Adapter:** Converts an incompatible legacy/third-party interface into the interface your app already expects (like a travel power plug adapter).\n- **Decorator:** Dynamically wraps an object at runtime to stack extra behaviors (`PlainCoffee -> Milk -> Caramel` or `FileStream -> Buffered -> Encrypted`) without creating dozens of static subclasses.\n- **Proxy:** Stands in front of a real object with the *exact same interface* to control access, enforce permissions, cache results, or defer expensive loading (lazy initialization).\n- **Bridge (Critical Exam Pattern!):** Splits an abstraction hierarchy (e.g., `Notification`: `Alert`, `Promotion`, or `Remote`: `Basic`, `Advanced`) from an implementation hierarchy (e.g., `Channel`: `Email`, `SMS`, `Push`, or `Device`: `TV`, `Radio`) so both hierarchies grow **independently** via composition (`HAS-A`) instead of `M × N` inheritance explosion!\n\n### 3. Behavioral Patterns (3) — Coordinating *How Objects Communicate & Act*\n- **Strategy:** Wraps interchangeable algorithms behind a common interface so behavior swaps cleanly at runtime (`UpiPayment`, `CardPayment`, `WalletPayment`, or sorting strategies).\n- **Observer:** Establishes a one-to-many subscription list where a Subject automatically notifies multiple Observers whenever its state changes (e.g., YouTube channel subscribers, Stock price alerts).\n- **Command:** Turns a method call/request into a standalone **object** containing target + parameters + `execute()` + `undo()`, enabling **Undo/Redo**, request queues, macros, and audit logs.",

    formalDefinition:
      "**Software Design Patterns** (popularized by the Gang of Four — Gamma, Helm, Johnson, and Vlissides) are general, reusable object-oriented solutions to commonly occurring software design problems within a given context, classified into **Creational**, **Structural**, and **Behavioral** categories.",

    howItWorks: [
      {
        step: "Step 1 — Diagnose the Core Axis of Change",
        detail: "Ask: Is the pain in *object creation* (`new` proliferation -> Creational), *incompatible/rigid structure* (`M × N` subclasses or mismatched APIs -> Structural), or *varying behavior/communication* (`if/else` algorithms, notifications, undo -> Behavioral)?"
      },
      {
        step: "Step 2 — Focus Deeply on Bridge vs Naive Inheritance",
        detail: "Whenever two dimensions vary independently—say `NotificationType` (`Urgent`, `Digest`, `OTP`) AND `DeliveryChannel` (`Email`, `SMS`, `WhatsApp`)—naive inheritance creates `3 × 3 = 9` subclasses (`UrgentEmail`, `UrgentSms`, ...). **Bridge Pattern** gives `Notification` a reference (`HAS-A`) to `DeliveryChannel`, reducing subclasses to `3 + 3 = 6` linear additions!"
      },
      {
        step: "Step 3 — Introduce Interfaces & Composition",
        detail: "Replace concrete dependencies with abstract interfaces (Dependency Inversion) and wire objects together using constructor/setter injection."
      },
      {
        step: "Step 4 — Avoid Over-Engineering",
        detail: "Apply a pattern only when real variation or coupling exists; forcing Singleton, Abstract Factory, or Proxy onto trivial 50-line scripts adds unnecessary indirection."
      }
    ],

    diagrams: [
      {
        title: "All 11 Syllabus Design Patterns — Complete Taxonomy",
        caption: "The 3 pattern families covering Object Creation (4), Object Composition/Structure (4), and Runtime Behavior (3).",
        walkthrough: "Use Creational patterns to hide `new`, Structural patterns (including Bridge!) to compose interfaces cleanly, and Behavioral patterns to decouple algorithms, events, and undoable commands.",
        chart: `flowchart LR
    ROOT["11 Core Patterns\n(TCS504 Syllabus)"] --> CRE["Creational (4)\nObject Creation"]
    ROOT --> STR["Structural (4)\nComposition"]
    ROOT --> BEH["Behavioral (3)\nAlgorithms & Events"]

    CRE --> CG["Singleton · Builder\nFactory Method · Abstract Factory"]
    STR --> SG["Adapter · Decorator\nProxy · Bridge (M+N Split)"]
    BEH --> BG["Strategy · Observer\nCommand (Undo/Queue)"]

    classDef root fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef cre fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef str fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef beh fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class ROOT root;
    class CRE,CG cre;
    class STR,SG str;
    class BEH,BG beh;`
      },
      {
        title: "Bridge Pattern Preview — Splitting Two Independent Dimensions",
        caption: "Instead of creating M × N rigid subclasses, Bridge composes Abstraction (`Notification`) with Implementor (`MessageChannel`).",
        walkthrough: "Notice the horizontal Bridge link (`HAS-A`): `UrgentAlert` and `PromoDigest` delegate delivery to any `MessageChannel` (`EmailChannel`, `SmsChannel`, `WhatsAppChannel`). Adding a new channel requires 1 class, not N subclasses!",
        chart: `classDiagram
    class Notification {
      #MessageChannel channel
      +notify(string msg)* void
    }
    class UrgentAlert {
      +notify(string msg) void
    }
    class PromoDigest {
      +notify(string msg) void
    }
    class MessageChannel {
      <<interface>>
      +send(string formattedText) void
    }
    class EmailChannel {
      +send(string formattedText) void
    }
    class SmsChannel {
      +send(string formattedText) void
    }

    Notification <|-- UrgentAlert
    Notification <|-- PromoDigest
    Notification o-- MessageChannel : Bridge (HAS-A)
    MessageChannel <|.. EmailChannel
    MessageChannel <|.. SmsChannel`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing the **Bridge Pattern** for an E-Commerce Notification Engine where both Message Types (`UrgentAlert`, `OrderReceipt`) and Delivery Channels (`EmailChannel`, `SmsChannel`) evolve independently.",
      walkthrough:
        "Look at why this scales cleanly: `Notification` holds a reference (`channel`) to the `MessageChannel` interface rather than subclassing `UrgentEmailNotification` and `UrgentSmsNotification`.",
      multiLangExamples: [
        {
          title: "Bridge Pattern — Notification (Abstraction) × Channel (Implementor)",
          description: "Shows how Bridge separates what is sent from how it is delivered using composition across C++ and Python.",
          languageNote:
            "In C, the same Bridge design stores a struct of function pointers (`const ChannelVTable *channel`) inside `Notification`, separating delivery implementation cleanly.",
          languages: {
            cpp: {
              title: "bridge_notification.cpp — Clean 2-Axis Decoupling",
              code: `#include <iostream>
#include <memory>
#include <string>

// Implementor Hierarchy (How it is delivered)
class MessageChannel {
public:
  virtual ~MessageChannel() = default;
  virtual void deliver(const std::string& body) = 0;
};

class EmailChannel : public MessageChannel {
public:
  void deliver(const std::string& body) override {
    std::cout << "[EMAIL] " << body << "\\n";
  }
};

class SmsChannel : public MessageChannel {
public:
  void deliver(const std::string& body) override {
    std::cout << "[SMS] " << body << "\\n";
  }
};

// Abstraction Hierarchy (What is being sent) — holds the Bridge pointer
class Notification {
protected:
  std::shared_ptr<MessageChannel> channel;
public:
  explicit Notification(std::shared_ptr<MessageChannel> ch) : channel(std::move(ch)) {}
  virtual ~Notification() = default;
  virtual void notify(const std::string& msg) = 0;
};

class UrgentAlert : public Notification {
public:
  using Notification::Notification;
  void notify(const std::string& msg) override {
    channel->deliver("[URGENT!] " + msg);
  }
};`,
              explanation: "`UrgentAlert` delegates actual sending through `channel->deliver(...)`, so adding `WhatsAppChannel` never touches `UrgentAlert` or `PromoDigest`.",
              keyLines: [
                "`std::shared_ptr<MessageChannel> channel` IS the Bridge between both hierarchies.",
                "`UrgentAlert` focuses on alert formatting; `EmailChannel`/`SmsChannel` focus on transport."
              ]
            },
            python: {
              title: "bridge_notification.py — Decoupled Notification & Channel",
              code: `from abc import ABC, abstractmethod


class MessageChannel(ABC):
    @abstractmethod
    def deliver(self, body: str) -> None:
        pass


class EmailChannel(MessageChannel):
    def deliver(self, body: str) -> None:
        print(f"[EMAIL] {body}")


class SmsChannel(MessageChannel):
    def deliver(self, body: str) -> None:
        print(f"[SMS] {body}")


class Notification(ABC):
    def __init__(self, channel: MessageChannel):
        self._channel = channel  # The Bridge link

    @abstractmethod
    def notify(self, msg: str) -> None:
        pass


class UrgentAlert(Notification):
    def notify(self, msg: str) -> None:
        self._channel.deliver(f"[URGENT!] {msg}")


# Any Notification works with any Channel without M x N subclasses!
alert_sms = UrgentAlert(SmsChannel())
alert_sms.notify("Suspicious login detected")`,
              explanation: "Python passes `MessageChannel` into `Notification.__init__`, letting you mix any notification type with any delivery channel cleanly.",
              keyLines: [
                "`self._channel = channel` connects Abstraction (`Notification`) to Implementor (`MessageChannel`).",
                "`M` notification types + `N` channels stay linear (`M + N` classes)."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Bridge Pattern vs M × N Subclass Explosion",
        problem: "Suppose we have 3 notification types (`Urgent`, `Otp`, `Promo`) and 3 channels (`Email`, `Sms`, `Push`). Using pure inheritance produces 9 tightly coupled classes (`UrgentEmail`, `UrgentSms`, ...); adding `WhatsApp` forces 3 more classes immediately.",
        languageNote: "Compare subclass proliferation against Bridge composition (`HAS-A` implementor).",
        languages: {
          cpp: {
            badTitle: "M × N Inheritance Tree (Rigid & Duplicated)",
            badCode: `class Notification { public: virtual void send(std::string m) = 0; };
class UrgentEmailNotification : public Notification { void send(std::string m) override {} };
class UrgentSmsNotification   : public Notification { void send(std::string m) override {} };
class OtpEmailNotification    : public Notification { void send(std::string m) override {} };
class OtpSmsNotification      : public Notification { void send(std::string m) override {} };
// Adding WhatsApp forces duplicating every notification type again!`,
            whyBad: "Every new delivery channel multiplies total subclasses across every message format, duplicating formatting and transport code.",
            goodTitle: "Bridge Composition (Linear M + N Extensibility)",
            goodCode: `class Notification {
protected:
  MessageChannel& channel;
public:
  explicit Notification(MessageChannel& ch) : channel(ch) {}
  virtual void notify(const std::string& msg) = 0;
};
// Adding WhatsAppChannel = 1 new class! Works with Urgent, Otp, Promo automatically.`,
            whyGood: "Separating Abstraction from Implementor guarantees linear growth (`M + N`) and runtime channel switching.",
            keyLines: [
              "Bad: 3 types × 4 channels = 12 subclasses.",
              "Bridge: 3 type classes + 4 channel classes = 7 small classes."
            ]
          },
          python: {
            badTitle: "Combinatorial Subclasses in Python",
            badCode: `class UrgentEmail: ...
class UrgentSms: ...
class PromoEmail: ...
class PromoSms: ...
# Every combination becomes a brand-new hardcoded class!`,
            whyBad: "Hardcodes transport choices inside message classes at compile/write time.",
            goodTitle: "Bridge Composition in Python",
            goodCode: `class Notification:
    def __init__(self, channel):
        self.channel = channel  # Bridge

class UrgentNotification(Notification):
    def notify(self, msg):
        self.channel.deliver(f"URGENT: {msg}")`,
            whyGood: "Any channel object satisfying `deliver(body)` plugs into any `Notification` subclass effortlessly.",
            keyLines: [
              "`self.channel` decouples message formatting from transport mechanics."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Java / Python Standard Libraries & Enterprise Frameworks",
        description: "Java `InputStream` + `BufferedInputStream` uses **Decorator**; JDBC DriverManager uses **Abstract Factory / Bridge** (decoupling Java SQL calls from Oracle/MySQL/Postgres wire drivers); Spring AOP relies on **Proxy**; `Collections.sort(list, comparator)` uses **Strategy**."
      },
      {
        context: "UI Frameworks & Device Drivers",
        description: "Cross-platform GUI toolkits use **Bridge** (`Window` abstraction -> `WindowsWindowImpl` / `LinuxWindowImpl`) and **Observer** (DOM `addEventListener` / React event emitters)."
      }
    ],

    advantages: [
      "Prevents tight coupling and keeps classes compliant with OCP and DIP.",
      "Reduces onboarding time because terms like *Builder*, *Proxy*, *Bridge*, and *Observer* instantly convey full architectural intent.",
      "Prevents subtle structural mistakes such as `M × N` inheritance trees or telescoping constructors."
    ],

    limitations: [
      "Overusing patterns (*patternitis*) introduces unnecessary interfaces and indirection for simple problems.",
      "Patterns are not copy-paste code—misunderstanding intent (e.g., mistaking Proxy for Decorator or Factory Method for Abstract Factory) worsens design."
    ],

    tradeOffs: [
      "**Extensibility vs Indirection:** Adding Factory/Strategy/Bridge interfaces adds a few extra files upfront in exchange for effortless future change.",
      "**Compile-Time Simplicity vs Runtime Flexibility:** Hardcoded `if-else` is faster to write for 2 cases that never change; Design Patterns win once requirements grow."
    ],

    comparisons: [
      {
        title: "Master Cheat Sheet — All 11 TCS504 Design Patterns",
        headers: ["Category", "Pattern", "Core Intent (1 Sentence)", "Concrete Example"],
        rows: [
          ["Creational", "Singleton", "Ensure strictly 1 shared instance globally", "AppConfig / Logger"],
          ["Creational", "Factory Method", "Let subclasses decide which single object to create", "`Logistics.createTransport()` -> Truck/Ship"],
          ["Creational", "Abstract Factory", "Create families of related/matching objects", "`DarkUIFactory` -> DarkButton + DarkInput"],
          ["Creational", "Builder", "Construct complex object step by step cleanly", "`HttpRequestBuilder().url().timeout().build()`"],
          ["Structural", "Adapter", "Make two incompatible interfaces work together", "Wrap legacy `OldBankXmlApi` as `PaymentGateway`"],
          ["Structural", "Decorator", "Stack extra runtime behavior onto an object", "`Espresso` wrapped with `Milk` and `Mocha`"],
          ["Structural", "Proxy", "Stand-in with same interface to control/cache access", "`AuthProxy` or `CachingImageProxy`"],
          ["Structural", "Bridge", "Decouple Abstraction hierarchy from Implementation hierarchy", "`Notification(Channel)` & `Remote(Device)`"],
          ["Behavioral", "Strategy", "Swap interchangeable algorithms at runtime cleanly", "`SortStrategy`, `UpiPayment` vs `CardPayment`"],
          ["Behavioral", "Observer", "Notify all subscribers automatically on state change", "Order status updates to Email/SMS/Analytics"],
          ["Behavioral", "Command", "Encapsulate actions as objects for Undo/Queue/Log", "Text Editor Undo/Redo & Smart Remote"]
        ]
      },
      {
        title: "3 Pattern Families — Quick Decision Guide",
        headers: ["Family", "Count", "Key Question It Answers", "Syllabus Patterns"],
        rows: [
          ["Creational", "4", "How should objects be instantiated cleanly without scattering `new`?", "Singleton, Factory Method, Abstract Factory, Builder"],
          ["Structural", "4", "How should classes/interfaces combine without rigid hierarchies?", "Adapter, Decorator, Proxy, Bridge"],
          ["Behavioral", "3", "How should objects collaborate and vary algorithms cleanly?", "Strategy, Observer, Command"]
        ]
      }
    ],

    commonMistakes: [
      "Skipping **Bridge Pattern** under Structural Patterns—Bridge is explicitly part of the 11 syllabus patterns alongside Adapter, Decorator, and Proxy!",
      "Confusing **Bridge** (planned upfront to split 2 varying axes via composition) with **Adapter** (retrofitted after the fact to fix mismatched existing interfaces).",
      "Treating **Singleton** as an excuse for mutable global variables everywhere—making unit testing nearly impossible without resetting global state."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Recall",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "List all 11 Design Patterns grouped into Creational, Structural, and Behavioral categories.",
        hint: "4 Creational (Singleton, Factory Method, Abstract Factory, Builder), 4 Structural (Adapter, Decorator, Proxy, Bridge), 3 Behavioral (Strategy, Observer, Command)."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the Bridge Design Pattern with a concrete example showing how it solves the M × N subclass explosion problem.",
        hint: "Use Notification (Urgent, Promo) × Channel (Email, SMS, Push) or Remote × Device, replacing M × N subclasses with M + N classes connected by a HAS-A Bridge reference."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Comprehensive",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Classify Design Patterns into Creational, Structural, and Behavioral categories. Explain the intent and a real software example for at least two patterns from each category (explicitly covering Bridge).",
        hint: "Cover intent, structure/diagram, code/scenario example, and trade-offs across Creational, Structural (highlighting Bridge), and Behavioral families."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "List the 11 syllabus Design Patterns by category.",
          answer:
            "**Creational (4):** Singleton, Factory Method, Abstract Factory, Builder. **Structural (4):** Adapter, Decorator, Proxy, Bridge. **Behavioral (3):** Strategy, Observer, Command."
        },
        {
          question: "What problem does the Bridge Pattern solve?",
          answer:
            "**Bridge Pattern** decouples an abstraction hierarchy from its implementation hierarchy using composition (`HAS-A`) so both evolve independently without creating `M × N` combinatorial subclasses."
        }
      ],
      fiveMark: `**Design Pattern Classification (TCS504 Syllabus):**
1. **Creational Patterns (Object Creation):** Control how objects are created without coupling clients to concrete classes.
   - *Singleton:* Single global instance (\`Logger\`).
   - *Factory Method:* Subclass picks concrete object (\`createTransport()\`).
   - *Abstract Factory:* Creates matching product families (\`DarkUIFactory\`).
   - *Builder:* Step-by-step construction of complex objects (\`HttpRequestBuilder\`).
2. **Structural Patterns (Class & Object Composition):** Organize relationships cleanly.
   - *Adapter:* Converts incompatible interface to expected interface.
   - *Decorator:* Stacks extra behaviors dynamically at runtime.
   - *Proxy:* Controls/caches/lazy-loads access via the same interface.
   - *Bridge:* Splits Abstraction from Implementation via composition to eliminate \`M × N\` subclasses (e.g., \`Notification\` HAS-A \`MessageChannel\`).
3. **Behavioral Patterns (Communication & Algorithms):**
   - *Strategy:* Swappable runtime algorithms (\`PaymentStrategy\`).
   - *Observer:* One-to-many event broadcast to subscribers.
   - *Command:* Encapsulates requests as objects supporting Undo/Redo and queuing.`,
      tenMark: `**1. Definition & Why Design Patterns Matter:**
Design Patterns are proven, reusable OOP solutions to recurring design problems. Rather than reinventing solutions, teams apply standardized architectures across three families: **Creational (4)**, **Structural (4)**, and **Behavioral (3)**.

**2. Creational Patterns:**
- **Singleton:** Restricts instantiation to 1 instance (e.g., Config Manager), preventing conflicting state.
- **Factory Method:** Subclasses override a creator method to instantiate specific products without modifying caller logic.
- **Abstract Factory:** Produces entire compatible product families (e.g., Mac UI vs Windows UI).
- **Builder:** Builds complex objects with many optional attributes via readable chained calls.

**3. Structural Patterns (with Bridge Spotlight):**
- **Adapter:** Bridges incompatible legacy third-party interfaces into client interfaces.
- **Decorator:** Dynamically wraps objects to stack responsibilities without subclassing.
- **Proxy:** Surrogate object enforcing authentication, rate-limiting, caching, or lazy creation.
- **Bridge Pattern:** Decouples **what** a concept does (*Abstraction*, e.g., \`UrgentAlert\`, \`PromoDigest\`) from **how** it performs it (*Implementor*, e.g., \`EmailChannel\`, \`SmsChannel\`) via a \`HAS-A\` reference. Without Bridge, \`M\` abstractions × \`N\` implementations force \`M × N\` subclasses; with Bridge, both hierarchies grow linearly (\`M + N\`).

**4. Behavioral Patterns:**
- **Strategy:** Encapsulates interchangeable algorithms behind an interface (e.g., pricing/routing).
- **Observer:** Automatically notifies registered listeners whenever a Subject changes state.
- **Command:** Turns operations into objects (\`execute()\`, \`undo()\`), enabling undo stacks and job queues.

**5. Conclusion:**
Together, these 11 patterns turn SOLID principles into concrete, maintainable class structures.`
    },

    quickRevision: {
      oneMinuteSummary:
        "11 Patterns = Creational (Singleton, Factory Method, Abstract Factory, Builder) + Structural (Adapter, Decorator, Proxy, Bridge) + Behavioral (Strategy, Observer, Command). Remember: Bridge prevents M × N subclass explosion by composing Abstraction (`HAS-A`) with Implementor.",
      keyDefinitions: [
        { term: "Creational Patterns", definition: "Patterns that abstract object instantiation to avoid hardcoding concrete `new` calls." },
        { term: "Structural Patterns", definition: "Patterns that compose classes/objects cleanly (Adapter, Decorator, Proxy, Bridge)." },
        { term: "Bridge Pattern", definition: "Structural pattern splitting Abstraction from Implementation using composition so M × N turns into M + N." },
        { term: "Behavioral Patterns", definition: "Patterns managing algorithms, responsibilities, and communication (Strategy, Observer, Command)." }
      ],
      keyPoints: [
        "All 11 patterns: 4 Creational + 4 Structural + 3 Behavioral.",
        "Bridge splits TWO independent axes of variation upfront; Adapter fixes an existing mismatched interface afterward.",
        "Prefer Composition (`HAS-A`) over rigid inheritance across Decorator, Proxy, Bridge, and Strategy."
      ],
      keyDifferences: [
        "Creational (birth of objects) vs Structural (wiring objects together) vs Behavioral (runtime communication & algorithms)."
      ]
    },

    references: [
      {
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        publisher: "Gamma, Helm, Johnson, Vlissides (Addison-Wesley)",
        note: "Original Gang of Four catalog defining Creational, Structural (incl. Bridge), and Behavioral patterns."
      },
      {
        title: "Head First Design Patterns",
        publisher: "Eric Freeman & Elisabeth Robson (O'Reilly)",
        note: "Beginner-friendly walkthroughs of Factory, Builder, Decorator, Strategy, Observer, Command, and Bridge."
      }
    ]
  },

  relatedTopics: ["unit-2-0", "unit-2-2", "unit-2-3", "unit-2-4", "unit-2-8"]
};

export default unit21;
