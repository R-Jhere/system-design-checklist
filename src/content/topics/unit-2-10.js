const unit210 = {
  id: "unit-2-10",
  unitId: "unit-2",
  title: "ATM System Design",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["atm", "lld", "state pattern", "chain of responsibility", "banking"],
  syllabusAlignment: [
    "LLD Case Study: ATM System Design",
    "State lifecycle and cash dispensing architecture"
  ],

  sections: {
    introduction: {
      summary:
        "An **ATM Machine** looks simple outside—insert card, enter PIN, withdraw cash—yet internally involves strict **state safety** and **exact denomination dispensing**.\n\nIf a customer clicks 'Withdraw ₹3000' *before* verifying their PIN, the ATM must block it cleanly. Even trickier: if an ATM holds `₹2000`, `₹500`, and `₹100` notes, withdrawing `₹2700` must atomically check whether exact change exists *before* debiting your bank balance or spitting out half the cash!",
      learningObjectives: [
        "Model an ATM's lifecycle cleanly using the **State Design Pattern** (`Idle -> HasCard -> Authenticated -> SelectOperation -> DispenseCash`).",
        "Design exact note denomination dispensing (`2000 -> 500 -> 200 -> 100`) using **Chain of Responsibility** with rollback/dry-run validation.",
        "Coordinate hardware components (`CardReader`, `Keypad`, `CashDispenser`, `ReceiptPrinter`) with backend `BankService` safely.",
        "Handle critical edge cases: wrong PIN attempts, insufficient account balance, insufficient ATM cash notes, and network timeout rollback."
      ]
    },

    prerequisites: [
      {
        topic: "Behavioral Design Patterns & LLD Design Process (unit-2-4, unit-2-8)",
        reason: "ATM LLD showcases finite state machines (State Pattern), pipeline dispensing, and transactional safety."
      }
    ],

    whyNeeded: {
      problem:
        "Writing a giant `ATM` class full of `if (status == \"CARD_INSERTED\") ... else if (status == \"PIN_OK\") ...` inside every button handler (`onWithdrawClick()`, `onPinSubmit()`, `onEjectClick()`) becomes fragile quickly—and dispensing notes with hardcoded nested loops breaks if the RBI introduces/retires denominations or if the ₹100 cassette runs empty mid-withdrawal!",
      solution:
        "Using **State Pattern** puts each screen phase into an explicit state class that only permits legal operations, while **Chain of Responsibility** handles currency cassettes cleanly with an atomic check before bank debit!"
    },

    analogy: {
      title: "Strict Subway Ticket Turnstile + Coin Change Tube Rack",
      story:
        "- **State Pattern = Airport Security Checkpoints:** You *cannot* board the plane (`DispenseCash`) without passing ID Check (`InsertCard`) -> Scanner (`VerifyPin`) -> Gate Scan (`SelectOp`). At every checkpoint, invalid actions are cleanly ignored or reset.\n- **Chain of Responsibility = Mechanical Coin Sorter:** A withdrawal falls top-down through denomination dispensers: ₹2000 chute takes what it can -> drops remainder to ₹500 chute -> drops remainder to ₹100 chute. Before releasing the latch, the machine verifies total remainder equals zero!",
      mapping:
        "**Strict step-by-step checkpoints** = `ATMState` classes. **Top-down currency chutes** = `CashDispenseHandler` chain."
    },

    simpleExplanation:
      "Break ATM LLD cleanly into three layers:\n\n1. **ATM State Machine (`State Pattern`):**\nEvery phase (`IdleState`, `HasCardState`, `PinVerifiedState`, `TransactionState`) implements the same `ATMState` interface (`insertCard`, `authenticatePin`, `withdraw`, `cancel`). By default, illegal methods reject cleanly (*'Please insert card first'*), and valid actions transition the ATM to the next state.\n\n2. **Cash Dispenser Pipeline (`Chain of Responsibility`):**\nLinks `TwoThousandHandler -> FiveHundredHandler -> OneHundredHandler`. Given `amount`: takes `min(amount / denom, availableNotes)` and forwards `remainder` to the next handler. **Golden Rule:** Always check **dry-run exact change AND bank balance** *before* decrementing ATM cassettes or calling `bank.debit()`!\n\n3. **Hardware & Bank Integration:**\n`ATM` coordinates `CardReader`, `CashDispenser`, `ReceiptPrinter`, and an abstracted `BankService` interface (allowing UBI/HDFC/ICICI network adapters).",

    formalDefinition:
      "**ATM System LLD** combines a finite-state controller (**State Pattern** governing card insertion, PIN verification, transaction selection, and card ejection), a linked currency cassette dispenser (**Chain of Responsibility**), and transactional integration with a backend banking service.",

    howItWorks: [
      {
        step: "Step 1 — Insert Card (`Idle -> HasCard`)",
        detail: "`CardReader` reads encrypted card token and switches ATM state from `IdleState` to `HasCardState`."
      },
      {
        step: "Step 2 — Authenticate PIN (`HasCard -> PinVerified`)",
        detail: "Call `BankService.verifyPin(card, pin)`. Track failed attempts (lock card after 3 failures); on success advance to `PinVerifiedState`."
      },
      {
        step: "Step 3 — Atomic Pre-Check & Debit",
        detail: "Before dispensing: check `atmCashTotal >= amount`, verify cassette chain can make *exact* change (e.g., reject ₹2150 if ₹50 notes don't exist!), and call `bank.debit()`."
      },
      {
        step: "Step 4 — Dispense Cash Chain + Print Receipt + Eject (`-> Idle`)",
        detail: "Run `chain.dispense(amount)`, decrement note counts, print receipt, eject card, and return cleanly to `IdleState`. If hardware jam occurs after debit, trigger reversal event to `BankService`!"
      }
    ],

    diagrams: [
      {
        title: "ATM Finite State Machine (State Pattern)",
        caption: "Each state strictly allows only legal transitions and returns cleanly to Idle on cancel or completion.",
        walkthrough: "Card insertion moves Idle -> HasCard; valid PIN unlocks operation choice; Withdrawal triggers dispensing then card ejection back to Idle.",
        chart: `stateDiagram-v2
    [*] --> IdleState
    IdleState --> HasCardState : insertCard()
    HasCardState --> PinVerifiedState : verifyPin() OK
    HasCardState --> IdleState : cancel / 3 wrong PINs
    PinVerifiedState --> DispenseCash : withdraw()
    PinVerifiedState --> IdleState : checkBalance / cancel
    DispenseCash --> IdleState : cash + receipt + ejectCard`
      },
      {
        title: "Currency Cassette Chain of Responsibility",
        caption: "Dispensing ₹2,700 passes remainder top-down through denomination handlers.",
        walkthrough: "₹2000 chute gives 1 note (rem ₹700) -> ₹500 chute gives 1 note (rem ₹200) -> ₹100 chute gives 2 notes (rem ₹0 -> Success!).",
        chart: `flowchart TD
    subgraph STEP1["Top-Down Denomination Chain"]
      direction LR
      REQ["Withdraw ₹2,700"] --> H2000["1. ₹2000 Handler\ngives 1 -> rem ₹700"] --> H500["2. ₹500 Handler\ngives 1 -> rem ₹200"]
    end
    subgraph STEP2["Final Check & Output"]
      direction LR
      H100["3. ₹100 Handler\ngives 2 -> rem ₹0"] --> OK["Exact Match!\nDispense & Print"]
    end
    H500 --> H100

    classDef r fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef h fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef ok fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class REQ r;
    class H2000,H500,H100 h;
    class OK ok;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing the **Chain of Responsibility Cash Dispenser** with exact-change pre-validation AND **ATM State transitions** in C++ and Python.",
      walkthrough:
        "Pay special attention to `canDispense(amount)` (dry-run check) vs `dispense(amount)`: an ATM must NEVER debit money or hand out partial ₹2000 notes if smaller ₹100 notes run short!",
      multiLangExamples: [
        {
          title: "Atomic ATM Note Dispenser Chain + State Context (C++ / Python)",
          description: "Shows safe greedy cassette dispensing paired with clean State Pattern transitions.",
          languageNote:
            "In C, ATM state transitions map to a `switch (state)` or table of state function pointers, while denomination handlers loop cleanly over sorted `{ denom, count }` cassette structs.",
          languages: {
            cpp: {
              title: "atm_dispenser_and_state.cpp — Safe Dispenser Chain",
              code: `#include <algorithm>
#include <iostream>
#include <memory>
#include <vector>

class CashHandler {
  int denom;
  int count;
  std::shared_ptr<CashHandler> next;
public:
  CashHandler(int d, int c, std::shared_ptr<CashHandler> n = nullptr)
      : denom(d), count(c), next(std::move(n)) {}

  // Dry-run validation: checks exact change BEFORE modifying cassettes!
  bool canDispense(int amount) const {
    int use = std::min(amount / denom, count);
    int rem = amount - use * denom;
    if (rem == 0) return true;
    return next ? next->canDispense(rem) : false;
  }

  void dispense(int amount, std::vector<std::pair<int,int>>& out) {
    int use = std::min(amount / denom, count);
    if (use > 0) {
      count -= use;
      out.push_back({denom, use});
    }
    int rem = amount - use * denom;
    if (rem > 0 && next) next->dispense(rem, out);
  }
};

enum class AtmPhase { IDLE, HAS_CARD, PIN_VERIFIED };

class ATMMachine {
  AtmPhase phase = AtmPhase::IDLE;
  std::shared_ptr<CashHandler> chain;
public:
  explicit ATMMachine(std::shared_ptr<CashHandler> c) : chain(std::move(c)) {}

  void insertCard() { if (phase == AtmPhase::IDLE) phase = AtmPhase::HAS_CARD; }
  void verifyPin(bool ok) { phase = ok ? AtmPhase::PIN_VERIFIED : AtmPhase::IDLE; }

  bool withdraw(int amount, double& accountBalance) {
    if (phase != AtmPhase::PIN_VERIFIED) return false;
    if (amount <= 0 || amount > accountBalance || !chain->canDispense(amount)) {
      return false; // Reject safely before touching cassettes or balance!
    }
    accountBalance -= amount;
    std::vector<std::pair<int,int>> notes;
    chain->dispense(amount, notes);
    phase = AtmPhase::IDLE; // Eject card & reset
    return true;
  }
};`,
              explanation: "`canDispense` dry-runs the entire chain cleanly so impossible withdrawals like `₹250` never decrement cassettes or bank balances.",
              keyLines: [
                "`canDispense(amount)` prevents partial-cash bugs before touching `accountBalance`.",
                "Calling `withdraw()` before `PIN_VERIFIED` is blocked cleanly."
              ]
            },
            python: {
              title: "atm_lld.py — State Pattern + Chain Dispenser",
              code: `from abc import ABC, abstractmethod


class CashHandler:
    def __init__(self, denom: int, count: int, next_handler=None):
        self.denom = denom
        self.count = count
        self.next = next_handler

    def can_dispense(self, amount: int) -> bool:
        use = min(amount // self.denom, self.count)
        rem = amount - use * self.denom
        if rem == 0:
            return True
        return self.next.can_dispense(rem) if self.next else False

    def dispense(self, amount: int) -> list[tuple[int, int]]:
        use = min(amount // self.denom, self.count)
        out = []
        if use > 0:
            self.count -= use
            out.append((self.denom, use))
        rem = amount - use * self.denom
        if rem > 0 and self.next:
            out.extend(self.next.dispense(rem))
        return out


class ATMState(ABC):
    def insert_card(self, atm): raise RuntimeError("Invalid in current state")
    def verify_pin(self, atm, ok: bool): raise RuntimeError("Invalid in current state")
    def withdraw(self, atm, amt: int, acc: dict): raise RuntimeError("Invalid in current state")


class IdleState(ATMState):
    def insert_card(self, atm):
        atm.state = HasCardState()


class HasCardState(ATMState):
    def verify_pin(self, atm, ok: bool):
        atm.state = PinVerifiedState() if ok else IdleState()


class PinVerifiedState(ATMState):
    def withdraw(self, atm, amt: int, acc: dict):
        if amt <= 0 or amt > acc["balance"] or not atm.dispenser.can_dispense(amt):
            raise ValueError("Cannot fulfill withdrawal")
        acc["balance"] -= amt
        notes = atm.dispenser.dispense(amt)
        atm.state = IdleState()
        return notes`,
              explanation: "Explicit `IdleState`, `HasCardState`, and `PinVerifiedState` classes guarantee illegal transitions fail fast while `CashHandler` safely checks exact change.",
              keyLines: [
                "`ATMState` isolates per-step behavior cleanly without giant nested `if-else` switches."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Atomic Pre-Validation vs Partial Cash Debit Bug",
        problem: "Mutating cassette note counts directly as notes are checked without pre-validation leaves the ATM inconsistent if the last ₹100 cassette lacks change.",
        languageNote: "Always dry-run exact denomination availability *before* mutating notes or bank balance.",
        languages: {
          cpp: {
            badTitle: "Mutating Notes Before Knowing Remainder == 0",
            badCode: `// Deducts ₹2000 note first, then realizes ₹100 notes ran empty!
balance -= amount;
dispense2000Notes(amount); // Fails halfway through!`,
            whyBad: "User balance gets debited while failing on small notes—requiring painful manual reconciliation.",
            goodTitle: "Dry-Run Exact Change Before Debit",
            goodCode: `if (!chain->canDispense(amount) || accountBalance < amount) return false;
accountBalance -= amount;
chain->dispense(amount, notes);`,
            whyGood: "All-or-nothing atomicity: fails fast with zero balance mutation if exact denominations are unavailable.",
            keyLines: [
              "`canDispense()` guarantees remainder hits `0` cleanly."
            ]
          },
          python: {
            badTitle: "Direct Debit Without Cassette Check",
            badCode: `acc["balance"] -= amt
dispenser.dispense(amt)  # Crashes or returns short cash!`,
            whyBad: "Risks deducting user money without physical cash.",
            goodTitle: "Pre-Validate Dispenser Chain",
            goodCode: `if not atm.dispenser.can_dispense(amt):
    raise ValueError("Insufficient denominations")`,
            whyGood: "Safe atomic rejection.",
            keyLines: [
              "Only mutates state after passing all checks."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Banking Self-Service Kiosks & Vending Machines",
        description: "Both ATMs and Vending Machines run **State Pattern** state machines combined with hardware device drivers and atomic payment/dispense rollbacks."
      }
    ],

    advantages: [
      "**State Pattern** eliminates massive `switch (phase)` blocks and blocks illegal steps (withdrawing before PIN) cleanly.",
      "**Chain of Responsibility** adds/removes currency cassettes without rewriting core withdrawal math."
    ],

    limitations: [
      "Pure greedy top-down denomination dispensing (`min(rem/denom, count)`) can occasionally miss a non-greedy combo when a mid cassette runs low (e.g., `600` with `500×1, 200×3` -> DP handles rare combinations if needed)."
    ],

    tradeOffs: [
      "**Greedy Chain vs Small Coin-Change DP:** Standard ATM notes (`2000, 500, 200, 100`) are canonical enough that greedy works in most cases, though adding DP fallback guarantees change even under unusual cassette shortages."
    ],

    comparisons: [
      {
        title: "ATM Component Responsibility Matrix",
        headers: ["Component / Pattern", "Responsibility", "Key Safety Guarantee"],
        rows: [
          ["`ATMState` (State Pattern)", "Controls legal workflow (`Idle -> HasCard -> PinVerified`)", "Blocks withdrawal / balance check prior to PIN verification"],
          ["`CashDispenser` (Chain of Resp.)", "Picks notes across denomination cassettes", "Dry-run `canDispense()` ensures exact change before debit"],
          ["`BankService` (Adapter/Interface)", "Auth PIN, check balance, commit/reverse debit", "Supports reversal idempotency key on dispenser jam"],
          ["`ReceiptPrinter & CardReader`", "Hardware I/O encapsulation", "Decouples physical drivers from core ATM state machine"]
        ]
      }
    ],

    commonMistakes: [
      "Debiting the bank balance *before* verifying the physical cash dispenser holds sufficient exact notes.",
      "Forgetting card security constraints (3 wrong PIN entries -> capture card / lock session and reset to Idle).",
      "Ignoring hardware dispense failure rollback—real ATMs log/publish a reversal transaction if the dispenser jams after bank debit."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Patterns",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Which two Design Patterns are central to ATM System LLD and what does each manage?",
        hint: "State Pattern manages card/PIN/transaction lifecycle (`Idle -> HasCard -> PinVerified`); Chain of Responsibility manages note dispensing (`2000 -> 500 -> 100`)."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Edge Cases",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how Chain of Responsibility dispenses ATM notes safely and how partial-cash bugs are prevented.",
        hint: "Explain top-down `2000 -> 500 -> 100` forwarding AND mandatory dry-run `canDispense()` check before mutating cassettes or bank balance."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Full LLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design an ATM System (requirements, state diagram, entities, State + Chain of Responsibility architecture, withdrawal flow, and failure edge cases).",
        hint: "Cover `ATM`, `ATMState`, `CardReader`, `CashDispenser` chain, `BankService`, State diagram, and jam/wrong-PIN edge cases."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Why use State Pattern inside an ATM Machine?",
          answer:
            "**State Pattern** puts each screen phase (`IdleState`, `HasCardState`, `PinVerifiedState`) into its own class so illegal operations (withdrawing before PIN) are rejected cleanly without sprawling `if-else` switches."
        }
      ],
      fiveMark: `**ATM Cash Dispensing & Safety:**
- **Chain of Responsibility:** \`TwoThousandHandler -> FiveHundredHandler -> OneHundredHandler\`. Each handler takes as many notes as possible up to cassette stock and passes the remainder down.
- **Pre-Validation:** Before calling \`bankService.debit()\`, ATM runs \`dispenserChain.canDispense(amount)\` (non-mutating dry run) so amounts impossible to form (e.g., ₹150 without ₹50 notes) fail cleanly.
- **Jam Rollback:** If cash fails to exit physically after debit, ATM triggers an idempotent bank reversal.`,
      tenMark: `**1. Scope & Entities:**
An ATM coordinates \`CardReader\`, \`Keypad\`, \`CashDispenser\`, \`ReceiptPrinter\`, \`Card\`, \`Account\`, and remote \`BankService\`.

**2. Core Architecture:**
- **State Pattern (\`ATMState\`):** Transitions strictly \`IdleState -> HasCardState -> PinVerifiedState -> DispenseState -> IdleState\`. Prevents out-of-order operations cleanly.
- **Chain of Responsibility (\`CashHandler\`):** Processes \`2000 -> 500 -> 200 -> 100\` cassettes seamlessly.

**3. End-to-End Withdrawal Walkthrough & Edge Cases:**
Insert card -> authenticate PIN (max 3 attempts) -> check balance + \`canDispense(amount)\` dry run -> debit \`BankService\` -> dispense notes -> print receipt -> eject card. Failures (wrong PIN, insufficient balance/notes, network timeout, cash jam) roll back safely to \`IdleState\`.`
    },

    quickRevision: {
      oneMinuteSummary:
        "ATM LLD: State Pattern (`Idle -> HasCard -> PinVerified -> Dispense`) guards legal actions; Chain of Responsibility (`2000 -> 500 -> 100`) handles notes after dry-run exact-change verification.",
      keyDefinitions: [
        { term: "ATMState", definition: "State Pattern interface representing current screen/session phase." },
        { term: "CashHandler Chain", definition: "Chain of Responsibility passing withdrawal remainders across currency cassettes." }
      ],
      keyPoints: [
        "Always run non-mutating `canDispense()` check before touching account balance or cassette counts.",
        "Always handle wrong PIN limit, insufficient notes, cancel, and cash-jam reversal."
      ],
      keyDifferences: [
        "State Pattern transitions control across *workflow steps*; Chain of Responsibility passes *currency remainder* through note denominations."
      ]
    },

    references: [
      {
        title: "ATM State & Chain of Responsibility Design Case Study",
        publisher: "Gang of Four Behavioral Patterns Reference",
        note: "Classic synthesis of State Pattern lifecycle control and Chain of Responsibility pipelining."
      }
    ]
  },

  relatedTopics: ["unit-2-8", "unit-2-9", "unit-2-4", "unit-2-11"]
};

export default unit210;
