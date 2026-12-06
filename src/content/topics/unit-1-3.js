const unit13 = {
  id: "unit-1-3",
  unitId: "unit-1",
  title: "UML Class Diagram",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["uml", "class diagram", "association", "aggregation", "composition", "multiplicity", "generalization"],
  syllabusAlignment: [
    "UML class diagrams",
    "Class design",
    "Relationships"
  ],

  sections: {
    introduction: {
      summary:
        "Before writing hundreds of lines of OOP code, engineers need a shared blueprint showing what classes exist, what data and methods each class holds, and how classes connect to one another.\n\nA **UML Class Diagram** is that standard visual blueprint. Whether you are answering a 10-mark university exam question or explaining a Low-Level Design (LLD) interview solution, reading and drawing class diagrams accurately is an essential skill.",
      learningObjectives: [
        "Read the three compartments of a UML class box (Class Name, Attributes, Methods) and visibility symbols (`+`, `-`, `#`).",
        "Distinguish all six UML relationships: Association, Aggregation, Composition, Generalization (Inheritance), Realization, and Dependency.",
        "Add accurate multiplicity annotations (`1`, `0..1`, `1..*`, `*`) to relationship ends.",
        "Translate a UML Class Diagram directly into working C++ and Python classes."
      ]
    },

    prerequisites: [
      {
        topic: "Four OOP Pillars & Inheritance vs Composition (unit-1-0, unit-1-1)",
        reason: "UML class diagrams visualize classes, private/public encapsulation, interfaces, inheritance, and composition."
      }
    ],

    whyNeeded: {
      problem:
        "Imagine two teammates arguing over how a Library System should work: one thinks deleting a `Library` should delete all `Books` forever, while the other thinks `Books` still exist independently; one thinks a `Member` borrows 1 book at a time, while the other designs for up to 5 books. Describing 12 connected classes purely in paragraphs causes confusion and mismatched code.",
      solution:
        "A **UML Class Diagram** puts every class, attribute visibility, method signature, ownership rule (filled vs hollow diamond), and cardinality (`1` to `0..*`) onto one standardized diagram that every software engineer interprets identically."
    },

    analogy: {
      title: "An Architect's Floor Plan Before Pouring Concrete",
      story:
        "An architect does not start building a 5-story apartment by randomly laying bricks. First, they draw a floor plan using standard symbols for load-bearing walls, doors, electrical lines, and room dimensions. Builders, electricians, and plumbers all read the exact same symbols.\n\nA **UML Class Diagram** is the static floor plan of your codebase: it shows the rooms (classes), their contents (attributes and methods), and which rooms are permanently built inside another (composition) vs merely connected by a hallway (association).",
      mapping:
        "**Rooms** = classes. **Doors & load-bearing walls** = UML arrows, diamonds, and multiplicity numbers. Note: just like a floor plan shows *static structure* (not people walking around over time), a Class Diagram shows *static class structure*, while Sequence Diagrams show runtime interaction."
    },

    simpleExplanation:
      "Every UML Class Diagram is built from three simple building blocks:\n\n1. **The Class Box (3 Compartments):**\n- **Top:** Class name (bold, centered; interfaces show `<<interface>>` above the name; abstract classes use italics or `{abstract}`).\n- **Middle:** Attributes (data fields) with visibility: `-` private, `+` public, `#` protected, formatted as `visibility name : Type` (e.g., `-balance : double`).\n- **Bottom:** Methods (operations) formatted as `visibility name(param : Type) : ReturnType` (e.g., `+withdraw(amt : double) : bool`).\n\n2. **The Six Relationship Arrows (Most Tested in Exams!):**\n- **Association (`───` / `──>`):** Two independent classes work together (e.g., `Doctor` treats `Patient`).\n- **Aggregation (`◇───` Hollow Diamond — Weak HAS-A):** A whole contains parts, *but parts can outlive the whole* (e.g., `Department` has `Professors`; if the department closes, professors still exist!).\n- **Composition (`◆───` Filled Diamond — Strong HAS-A):** Whole strictly *owns* the part's lifecycle (e.g., `Order` owns `OrderItem`, or `House` owns `Room`; delete the `Order` and its `OrderItems` vanish too!).\n- **Generalization / Inheritance (`──▷` Solid Line + Hollow Triangle):** Child `IS-A` Parent (e.g., `Car` inherits from `Vehicle`).\n- **Realization (`- -▷` Dashed Line + Hollow Triangle):** Class implements an Interface (`UpiPayment` implements `PaymentGateway`).\n- **Dependency (`- - >` Dashed Line + Open Arrow):** Temporary 'uses-a' relationship inside a method parameter without storing a field (`OrderService` temporarily uses `TaxCalculator`).\n\n3. **Multiplicity (How Many?):**\nWritten near arrow ends: `1` (exactly one), `0..1` (zero or one), `1..*` (one or more), `*` or `0..*` (zero or many).",

    formalDefinition:
      "A **UML (Unified Modeling Language) Class Diagram** is a static structural diagram in software engineering that models a system's classes, interfaces, attributes, operations (with visibility modifiers), relationships (association, aggregation, composition, generalization, realization, dependency), and multiplicity constraints.",

    howItWorks: [
      {
        step: "Step 1 — Identify Core Entities & Nouns",
        detail: "Extract domain nouns from requirements (`Order`, `Customer`, `OrderItem`, `PaymentGateway`)—each major noun becomes a class box."
      },
      {
        step: "Step 2 — Assign Attributes & Operations With Visibility",
        detail: "Place state fields in the middle compartment marked `-` (private) or `#` (protected) and behavior methods in the bottom compartment marked `+` (public)."
      },
      {
        step: "Step 3 — Choose Accurate Relationship Arrows",
        detail: "Ask lifecycle & inheritance questions: Does child inherit parent (`<|--`)? Implement interface (`<|..`)? Own part lifecycle (`*--`)? Borrow independent parts (`o--`)? Or temporarily use a helper (`..>`)?"
      },
      {
        step: "Step 4 — Annotate Multiplicity on Both Ends",
        detail: "Label exact counts (`1`, `0..*`, `1..*`) near each end so engineers know whether a field is a single reference or a list/collection."
      }
    ],

    diagrams: [
      {
        title: "E-Commerce Order System — UML Class Diagram",
        caption: "Demonstrates Generalization, Realization, Composition (*--), Aggregation (o--), Dependency (..>), visibility (+ / -), and multiplicity.",
        walkthrough: "Notice the hollow/filled diamonds and arrow tips: Order OWNS OrderItem via Composition (*--), Customer places 0..* Orders (Association), PaymentGateway is realized via dashed hollow triangle (<|..), and OrderService temporarily uses TaxCalculator via dashed dependency (..>).",
        chart: `classDiagram
    class Customer {
      -int customerId
      -string name
      +placeOrder() Order
    }
    class Order {
      -int orderId
      -string status
      +calculateTotal() double
    }
    class OrderItem {
      -string sku
      -int quantity
      -double unitPrice
      +lineTotal() double
    }
    class PaymentGateway {
      <<interface>>
      +pay(double amount) bool
    }
    class UpiGateway {
      -string vpa
      +pay(double amount) bool
    }
    class TaxCalculator {
      +computeGst(double subtotal) double
    }

    Customer "1" --> "0..*" Order : places
    Order "1" *-- "1..*" OrderItem : owns (Composition)
    Order ..> TaxCalculator : uses temporarily
    PaymentGateway <|.. UpiGateway : implements (Realization)
    Order --> "1" PaymentGateway : pays via`
      },
      {
        title: "Aggregation (Hollow Diamond) vs Composition (Filled Diamond)",
        caption: "Lifecycle difference between shared Department-Professor ownership and strict Building-Room ownership.",
        walkthrough: "Left pair uses Aggregation (o--): deleting Department leaves Professor objects intact. Right pair uses Composition (*--): deleting House destroys every Room inside it.",
        chart: `classDiagram
    class Department {
      -string deptName
    }
    class Professor {
      -string name
    }
    class House {
      -string address
    }
    class Room {
      -string label
    }
    Department "1" o-- "1..*" Professor : Aggregation (independent)
    House "1" *-- "1..*" Room : Composition (owned lifecycle)`
      }
    ],

    practicalExample: {
      scenario:
        "Translating the `Order *-- OrderItem` (Composition), `Department o-- Professor` (Aggregation), and `PaymentGateway <|.. UpiGateway` (Realization) diagram directly into runnable code.",
      walkthrough:
        "Notice how **Composition** creates/owns `OrderItem` objects inside `Order`, whereas **Aggregation** accepts pointers/references to pre-existing `Professor` objects created outside `Department`.",
      multiLangExamples: [
        {
          title: "Translating UML Composition vs Aggregation Into Code (C++ / Python)",
          description: "Compare how ownership in UML (`*--` vs `o--`) maps directly to constructor ownership vs injected references in C++ and Python.",
          languageNote:
            "C does not have class visibility modifiers (`+`, `-`) or UML inheritance arrows natively; struct embedding (`OrderItem items[]`) corresponds to Composition while storing pointers (`Professor *staff[]`) corresponds to Aggregation.",
          languages: {
            cpp: {
              title: "uml_relationships.cpp — Composition vs Aggregation vs Realization",
              code: `#include <string>
#include <vector>

// Realization: UpiGateway implements PaymentGateway interface
class PaymentGateway {
public:
  virtual ~PaymentGateway() = default;
  virtual bool pay(double amount) = 0;
};

class UpiGateway : public PaymentGateway {
public:
  bool pay(double amount) override { return amount > 0; }
};

// Composition (*--): Order owns OrderItems by value
struct OrderItem {
  std::string sku;
  int qty;
  double price;
};

class Order {
  std::vector<OrderItem> items; // Destroyed automatically when Order dies!
public:
  void addItem(std::string sku, int qty, double price) {
    items.push_back({std::move(sku), qty, price});
  }
};

// Aggregation (o--): Department holds pointers to independent Professors
class Professor { public: std::string name; };
class Department {
  std::vector<Professor*> faculty; // Deleting Department does NOT delete Professors
public:
  void addProfessor(Professor* prof) { faculty.push_back(prof); }
};`,
              explanation: "In C++, storing value objects (`std::vector<OrderItem>`) models Composition (`*--`), while storing non-owning pointers (`Professor*`) models Aggregation (`o--`).",
              keyLines: [
                "`std::vector<OrderItem>` ties item lifetime strictly to `Order`.",
                "`Professor*` exists independently before and after `Department`."
              ]
            },
            python: {
              title: "uml_relationships.py — UML Blueprint to Python Classes",
              code: `from abc import ABC, abstractmethod


class PaymentGateway(ABC):
    @abstractmethod
    def pay(self, amount: float) -> bool:
        pass


class UpiGateway(PaymentGateway):
    def pay(self, amount: float) -> bool:
        return amount > 0


# Composition (*--): Order creates and exclusively owns OrderItems
class OrderItem:
    def __init__(self, sku: str, qty: int, price: float):
        self.sku = sku
        self.qty = qty
        self.price = price


class Order:
    def __init__(self):
        self._items: list[OrderItem] = []

    def add_item(self, sku: str, qty: int, price: float) -> None:
        self._items.append(OrderItem(sku, qty, price))


# Aggregation (o--): Department receives existing Professor instances
class Professor:
    def __init__(self, name: str):
        self.name = name


class Department:
    def __init__(self):
        self._faculty: list[Professor] = []

    def add_professor(self, prof: Professor) -> None:
        self._faculty.append(prof)`,
              explanation: "In Python, `Order.add_item()` instantiates `OrderItem` internally (Composition), while `Department.add_professor(prof)` takes an already existing `Professor` object (Aggregation).",
              keyLines: [
                "`Order` creates `OrderItem` internally so no external owner holds it.",
                "`Professor` lives independently outside `Department`."
              ]
            }
          }
        }
      ]
    },

    realWorldApplications: [
      {
        context: "Low-Level Design (LLD) Architecture Reviews",
        description: "Before implementing systems like Parking Lot, ATM, or Ride-Sharing dispatchers, engineers sketch UML class diagrams to agree on classes, ownership, and interfaces."
      },
      {
        context: "IDE Reverse Engineering & Documentation",
        description: "Tools generate UML class diagrams from Java/C++/Python codebases so new engineers can quickly grasp class hierarchies and dependencies."
      }
    ],

    advantages: [
      "Provides a universal visual blueprint understandable across teams and languages.",
      "Exposes tight coupling, god classes, and circular dependencies before writing code.",
      "Documents multiplicity rules (`1` vs `0..*`) and ownership lifetimes clearly."
    ],

    limitations: [
      "Shows *static* class structure only—cannot show step-by-step runtime order or concurrency (use Sequence Diagrams for that).",
      "Hand-maintained diagrams quickly go out of sync with actual source code if not updated during refactors."
    ],

    tradeOffs: [
      "**Detail vs Clarity:** Showing every trivial getter/setter (`getId()`, `setId()`) clutters diagrams. Include only domain attributes, key business methods, and core relationships."
    ],

    comparisons: [
      {
        title: "All Six UML Class Relationships Compared",
        headers: ["Relationship", "UML Arrow Syntax", "Meaning", "Part Lifetime Rule"],
        rows: [
          ["Association", "Solid line `-->`", "`A` knows/uses `B` as a field", "Independent lifetimes"],
          ["Aggregation", "Hollow diamond `o--`", "`Whole` contains `Part` (weak HAS-A)", "Part survives if Whole is deleted"],
          ["Composition", "Filled diamond `*--`", "`Whole` owns `Part` (strong HAS-A)", "Part is destroyed when Whole is deleted"],
          ["Generalization", "Solid + hollow triangle `<|--`", "Subclass `IS-A` Parent class", "Class hierarchy inheritance"],
          ["Realization", "Dashed + hollow triangle `<|..`", "Class implements Interface contract", "Polymorphic contract implementation"],
          ["Dependency", "Dashed open arrow `..>`", "Method temporarily uses another class", "No permanent field stored"]
        ]
      },
      {
        title: "UML Visibility & Multiplicity Cheat Sheet",
        headers: ["Symbol", "Meaning", "Example"],
        rows: [
          ["`+`", "Public (accessible anywhere)", "`+deposit(amt : double) : void`"],
          ["`-`", "Private (only inside the class)", "`-balance : double`"],
          ["`#`", "Protected (class + subclasses)", "`#ownerName : string`"],
          ["`1` / `0..1`", "Exactly one / Optional (0 or 1)", "`Order` has `1` `PaymentGateway`"],
          ["`1..*` / `0..*`", "One-or-many / Zero-or-many", "`Order` owns `1..*` `OrderItem`"]
        ]
      }
    ],

    commonMistakes: [
      "Confusing hollow diamond (Aggregation: `Department o-- Professor`) with filled diamond (Composition: `Order *-- OrderItem`).",
      "Pointing the inheritance triangle toward the child instead of the **parent** (`Parent <|-- Child` is correct; the triangle always touches the superclass/interface).",
      "Listing dozens of trivial getter/setter methods inside exam diagrams instead of meaningful domain operations."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What do the UML visibility symbols `+`, `-`, and `#` indicate?",
        hint: "`+` = public, `-` = private, `#` = protected."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Comparison",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate between Aggregation and Composition in UML Class Diagrams with notation and examples.",
        hint: "Compare hollow diamond (weak HAS-A, independent lifetime: Team–Player) vs filled diamond (strong HAS-A, dependent lifetime: House–Room)."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Diagram",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Draw a neat UML Class Diagram for an E-Commerce Order Management System (or Library Management System) showing at least 5 classes, visibility modifiers, multiplicity, and at least 4 distinct relationship types.",
        hint: "Include Customer, Order, OrderItem, PaymentGateway, UpiGateway/CardGateway showing Association, Composition, Realization, and Dependency."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Distinguish between Aggregation and Composition in UML.",
          answer:
            "**Aggregation (`o--`)** is a weak `HAS-A` link where parts outlive the container (e.g., `Department` and `Professor`). **Composition (`*--`)** is a strong `HAS-A` ownership link where deleting the container destroys its parts (e.g., `Order` and `OrderItem`)."
        },
        {
          question: "What is Multiplicity in a UML Class Diagram?",
          answer:
            "**Multiplicity** specifies the minimum and maximum number of instances of one class that can link to one instance of another class (e.g., `1`, `0..1`, `1..*`, `*`)."
        }
      ],
      fiveMark: `**UML Class Diagram Structure:**
A UML Class Box has three compartments:
1. **Top:** Class name (e.g., \`Order\`, or \`<<interface>> PaymentGateway\`).
2. **Middle:** Attributes with visibility (\`-\` private, \`+\` public, \`#\` protected).
3. **Bottom:** Operations/methods with parameters and return types.

**Key Relationships:**
- **Generalization (\`<|--\`):** Subclass inherits from Parent (\`SavingsAccount\` inherits \`Account\`).
- **Realization (\`<|..\`):** Class implements Interface (\`UpiGateway\` implements \`PaymentGateway\`).
- **Composition (\`*--\`):** Strong ownership—parts die with whole (\`Order\` owns \`1..*\` \`OrderItem\`).
- **Aggregation (\`o--\`):** Weak containment—parts survive independently (\`Department\` has \`1..*\` \`Professor\`).
- **Association (\`-->\`) & Dependency (\`..>\`):** Permanent link vs temporary parameter usage.`,
      tenMark: `**1. Definition & Purpose:**
A **UML Class Diagram** models the static blueprint of an object-oriented system—showing classes, visibility rules, methods, relationships, and multiplicity constraints before coding begins.

**2. Class Notation:**
Each box contains Class Name, Attributes (\`-id : int\`), and Methods (\`+calculateTotal() : double\`). Modifiers: \`+\` public, \`-\` private, \`#\` protected.

**3. Relationship Types:**
1. **Association (\`Customer "1" --> "0..*" Order\`):** Long-lived object link.
2. **Aggregation (\`Department "1" o-- "1..*" Professor\`):** Weak \`HAS-A\`; deleting \`Department\` does not destroy \`Professor\`.
3. **Composition (\`Order "1" *-- "1..*" OrderItem\`):** Strong \`HAS-A\`; deleting \`Order\` destroys all \`OrderItem\` objects.
4. **Generalization (\`Vehicle <|-- Car\`):** Solid line with hollow triangle pointing to parent (\`IS-A\`).
5. **Realization (\`PaymentGateway <|.. UpiGateway\`):** Dashed line with hollow triangle pointing to interface.
6. **Dependency (\`Order ..> TaxCalculator\`):** Dashed arrow indicating temporary method-level usage.

**4. Complete E-Commerce Example:**
- \`Customer (1)\` places \`(0..*)\` \`Order\` (Association)
- \`Order (1)\` owns \`(1..*)\` \`OrderItem\` (Composition)
- \`Order\` calls \`TaxCalculator\` (Dependency)
- \`Order\` uses \`PaymentGateway\`, realized by \`CardGateway\` and \`UpiGateway\` (Realization)

**5. Conclusion:**
UML Class Diagrams prevent structural misunderstandings, clarify ownership lifetimes, and map directly to object-oriented code.`
    },

    quickRevision: {
      oneMinuteSummary:
        "UML Class Diagrams map static classes (Name / `-attributes` / `+methods`) and 6 links: Association (`-->`), Weak Aggregation (`o--` part survives), Strong Composition (`*--` part dies with whole), Inheritance (`<|--`), Interface Realization (`<|..`), and Temporary Dependency (`..>`), plus multiplicity (`1`, `0..*`).",
      keyDefinitions: [
        { term: "Aggregation (o--)", definition: "Weak HAS-A where child parts exist independently of the parent container." },
        { term: "Composition (*--)", definition: "Strong HAS-A where parent owns and destroys child parts with itself." },
        { term: "Generalization (<|--)", definition: "Class-to-parent inheritance (`IS-A`)." },
        { term: "Realization (<|..)", definition: "Class implementing an interface contract." }
      ],
      keyPoints: [
        "Triangle arrowheads ALWAYS point toward the Parent / Interface, never the child.",
        "Filled diamond = strong ownership (`Order *-- OrderItem`); Hollow diamond = shared/weak (`Team o-- Player`).",
        "Use `-` for private fields, `+` for public operations, and `#` for protected."
      ],
      keyDifferences: [
        "Aggregation vs Composition: Part survives deletion (Aggregation) vs Part dies with parent (Composition).",
        "Association vs Dependency: Stored object field (Association) vs Temporary parameter/local call (Dependency)."
      ]
    },

    references: [
      {
        title: "OMG Unified Modeling Language (UML) Specification",
        publisher: "Object Management Group (OMG)",
        note: "Official standard defining UML class classifiers, visibility, multiplicities, and associations."
      },
      {
        title: "UML Distilled (3rd Edition)",
        publisher: "Martin Fowler (Addison-Wesley)",
        note: "Concise practical guide to class diagrams, aggregation vs composition, and design modeling."
      }
    ]
  },

  relatedTopics: ["unit-1-0", "unit-1-1", "unit-1-4", "unit-1-5", "unit-1-6"]
};

export default unit13;
