const unit29 = {
  id: "unit-2-9",
  unitId: "unit-2",
  title: "Parking Lot System Design",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["parking lot", "lld", "strategy", "factory", "concurrency", "oop"],
  syllabusAlignment: [
    "LLD Case Study: Parking Lot System Design",
    "OOP, SOLID & Design Patterns application"
  ],

  sections: {
    introduction: {
      summary:
        "Designing a **Multi-Floor Parking Lot** is the single most popular Low-Level Design benchmark in university exams and software interviews because it touches almost every core OOP concept without requiring distributed systems complexity.\n\nA real parking lot handles **multiple vehicle types**, **different spot sizes**, **multiple entry/exit gates**, **plug-and-play pricing & spot-allocation policies**, and **thread safety** when two cars arrive at different entry gates at the same millisecond.",
      learningObjectives: [
        "Identify all core entities (`ParkingLot`, `Floor`, `ParkingSpot`, `Vehicle`, `Ticket`, `Gate`, `Payment`) and exact UML relationships.",
        "Apply **Strategy Pattern** cleanly for `SpotAllocationStrategy` (Nearest First vs Load-Balanced) and `PricingStrategy` (Hourly vs Slab-Based).",
        "Handle concurrency safely when two entry gates simultaneously search for the nearest free spot.",
        "Trace full Entry -> Ticket Issuance -> Exit Fee Calculation -> Payment -> Spot Release workflows."
      ]
    },

    prerequisites: [
      {
        topic: "SOLID Principles, Strategy Pattern & LLD Design Process (unit-2-0, unit-2-4, unit-2-8)",
        reason: "Parking Lot is an archetype of composition, strategy substitution, and clean entity ownership."
      }
    ],

    whyNeeded: {
      problem:
        "A naive beginner puts `parkCar()`, `calculateHourlyFee()`, and 2D floor arrays inside a single 400-line `ParkingLotManager` with hardcoded `if (vehicle == TRUCK) fee = 50 * hours`. The moment management adds **EV charging bays**, **weekend flat pricing**, or a **second entry gate**, everything breaks or double-allocates spots!",
      solution:
        "Separating `ParkingFloor` -> `ParkingSpot` composition, pluggable `SpotAllocationStrategy` + `PricingStrategy` interfaces, and synchronized gate transactions makes new vehicle types, floors, and pricing schemes effortless additions."
    },

    analogy: {
      title: "An Airport Multi-Story Automated Parking Garage",
      story:
        "At an airport parking garage, you do not drive around randomly checking floors yourself. An entry kiosk checks vehicle size (bike/sedan/SUV/truck), reserves an exact bay number (`F2-C14`) on its display board, prints an entry ticket with timestamp + bay ID, and unlocks the barrier. At exit, another kiosk scans your ticket, computes slab fee based on entry time + bay tier, takes payment, and immediately marks `F2-C14` vacant for the next car.",
      mapping:
        "**Parking Levels & Bays** = `ParkingFloor` owning `ParkingSpot` objects. **Entry Ticket Machine** = `EntryGate` using `SpotAllocationStrategy`. **Exit Payment Terminal** = `ExitGate` using `PricingStrategy`."
    },

    simpleExplanation:
      "Design the Parking Lot around 5 clean building blocks:\n\n1. **Hierarchical Ownership (`Composition`):**\n`ParkingLot` (`Singleton` or central instance) owns multiple `ParkingFloor`s -> each `ParkingFloor` owns `ParkingSpot`s (`BIKE`, `COMPACT`, `LARGE`, `EV`).\n\n2. **Vehicle -> Compatible Spot Size:**\nA Bike fits `BIKE` (or larger if allowed); a Car fits `COMPACT` or `LARGE`; a Bus/Truck requires `LARGE`.\n\n3. **Pluggable Allocation Strategy (`SpotAllocationStrategy`):**\nRather than hardcoding `'floor 0 first'`, `EntryGate` calls an allocation strategy—e.g., `NearestToEntranceStrategy` (min-heap ordered by distance to specific gate ID!) or `EvenFloorDistributionStrategy`.\n\n4. **Ticket As the Single Truth Contract:**\nWhen `EntryGate` assigns a spot, it sets `spot.occupy(vehicle)` atomically inside a lock and issues a `ParkingTicket(ticketId, vehicle, spot, entryTimestamp)`.\n\n5. **Exit Gate + Pluggable Pricing Strategy (`PricingStrategy`):**\nOn exit, `ExitGate` scans the ticket, calls `pricingStrategy.computeFee(ticket, exitTime)` (Hourly, Per-Minute, or Vehicle-Type Slab), processes `Payment`, and frees the spot (`spot.vacate()`).",

    formalDefinition:
      "**Parking Lot LLD** is an object-oriented multi-resource allocation system managing typed parking bays across hierarchical floors, transactional entry/exit gates, pluggable slot-matching and tariff strategies, and atomic concurrency control.",

    howItWorks: [
      {
        step: "Step 1 — Check Vehicle Size & Lock Slot Selection",
        detail: "At `EntryGate.park(vehicle)`, acquire floor/lot allocation lock (or spot-level CAS) so two simultaneous gates never assign the same bay to two cars."
      },
      {
        step: "Step 2 — Mark Spot Occupied & Print Ticket",
        detail: "Transition `spot.isOccupied = true`, attach vehicle reference, update floor available-spot display counters, and return immutable `ParkingTicket`."
      },
      {
        step: "Step 3 — Compute Tariff Using PricingStrategy",
        detail: "At `ExitGate.unpark(ticket, paymentMethod)`, compute duration `(now - entryTime)`, run injected `PricingStrategy`, and process payment."
      },
      {
        step: "Step 4 — Vacate Spot & Update Floor Availability",
        detail: "Mark `spot.vacate()` cleanly so waiting drivers / entry gates immediately see it in available min-heaps."
      }
    ],

    diagrams: [
      {
        title: "Parking Lot LLD — UML Class Diagram",
        caption: "Shows composition hierarchy (Lot -> Floor -> Spot), Strategy decoupling (Pricing + SlotAllocation), and Ticket linkage.",
        walkthrough: "`ParkingLot` composes `ParkingFloor`s which compose `ParkingSpot`s; `EntryGate` delegates slot lookup to `SpotAllocationStrategy` and `ExitGate` delegates fee calculation to `PricingStrategy`.",
        chart: `classDiagram
    class ParkingLot {
      -list~ParkingFloor~ floors
      -SpotAllocationStrategy allocStrategy
      +getParkingTicket(Vehicle v, Gate g) Ticket
    }
    class ParkingFloor {
      -int floorNumber
      -list~ParkingSpot~ spots
      +getFreeSpotCount(SpotType t) int
    }
    class ParkingSpot {
      -string spotId
      -SpotType type
      -bool occupied
      +assignVehicle(Vehicle v) void
      +vacate() void
    }
    class Ticket {
      -string ticketId
      -long entryTimeSec
      -ParkingSpot spot
      -Vehicle vehicle
    }
    class PricingStrategy {
      <<interface>>
      +calculateFee(Ticket t, long exitSec) double
    }
    class HourlyPricing {
      +calculateFee(Ticket t, long exitSec) double
    }

    ParkingLot *-- ParkingFloor
    ParkingFloor *-- ParkingSpot
    Ticket --> ParkingSpot
    PricingStrategy <|.. HourlyPricing
    ParkingLot o-- PricingStrategy : exit fee calculation`
      }
    ],

    practicalExample: {
      scenario:
        "Thread-safe **Parking Lot Core Engine** supporting typed spots, ticket creation, `PricingStrategy` calculation, and mutex-guarded entry/exit transactions in C++ and Python.",
      walkthrough:
        "Observe `std::lock_guard<std::mutex>` (C++) and `with self._lock:` (Python) guaranteeing no two gates ever double-assign the exact same `ParkingSpot`.",
      multiLangExamples: [
        {
          title: "Thread-Safe Parking Lot With PricingStrategy (C++ / Python)",
          description: "Complete working LLD classes for spots, tickets, mutex allocation, and exit billing.",
          languageNote:
            "In C, `ParkingSpot` is an array struct with a `pthread_mutex_t` guard around `assign_free_spot()`, plus a function pointer for pricing calculation.",
          languages: {
            cpp: {
              title: "parking_lot_lld.cpp — Multi-Spot Thread-Safe Engine",
              code: `#include <cmath>
#include <iostream>
#include <mutex>
#include <optional>
#include <string>
#include <vector>

enum class SpotType { BIKE, COMPACT, LARGE };

struct Vehicle {
  std::string plate;
  SpotType neededType;
};

struct ParkingSpot {
  std::string id;
  SpotType type;
  bool occupied = false;
  std::string plate;
};

struct Ticket {
  int ticketId;
  std::string spotId;
  SpotType spotType;
  long entryTimeSec;
};

class PricingStrategy {
public:
  virtual ~PricingStrategy() = default;
  virtual double computeFee(const Ticket& t, long exitSec) const = 0;
};

class HourlyPricing : public PricingStrategy {
public:
  double computeFee(const Ticket& t, long exitSec) const override {
    long secs = std::max(1L, exitSec - t.entryTimeSec);
    long hours = (secs + 3599) / 3600; // Ceiling hours
    double rate = (t.spotType == SpotType::BIKE) ? 20.0
                : (t.spotType == SpotType::COMPACT ? 40.0 : 80.0);
    return hours * rate;
  }
};

class ParkingLot {
  std::vector<ParkingSpot> spots;
  std::mutex lotMutex;
  int nextTicketId = 1;
public:
  explicit ParkingLot(std::vector<ParkingSpot> s) : spots(std::move(s)) {}

  std::optional<Ticket> enterVehicle(const Vehicle& v, long nowSec) {
    std::lock_guard<std::mutex> lock(lotMutex); // Atomic multi-gate spot claim
    for (auto& s : spots) {
      if (!s.occupied && s.type == v.neededType) {
        s.occupied = true;
        s.plate = v.plate;
        return Ticket{nextTicketId++, s.id, s.type, nowSec};
      }
    }
    return std::nullopt; // Lot full for this type
  }

  double exitVehicle(const Ticket& t, long exitSec, const PricingStrategy& pricing) {
    std::lock_guard<std::mutex> lock(lotMutex);
    for (auto& s : spots) {
      if (s.id == t.spotId) {
        s.occupied = false;
        s.plate.clear();
        break;
      }
    }
    return pricing.computeFee(t, exitSec);
  }
};`,
              explanation: "Using `std::lock_guard` ensures concurrent Entry Gates cannot issue duplicate tickets for the same spot, while `PricingStrategy` handles tariff rules cleanly.",
              keyLines: [
                "`lotMutex` serializes spot lookup + marking `s.occupied = true` atomically.",
                "`HourlyPricing` supports ceiling-hour rates per vehicle/spot tier."
              ]
            },
            python: {
              title: "parking_lot_lld.py — Thread-Safe Spots + Strategy Billing",
              code: `from abc import ABC, abstractmethod
from dataclasses import dataclass
from enum import Enum
import math
import threading


class SpotType(Enum):
    BIKE = "BIKE"
    COMPACT = "COMPACT"
    LARGE = "LARGE"


@dataclass
class ParkingSpot:
    spot_id: str
    spot_type: SpotType
    occupied: bool = False
    plate: str = ""


@dataclass
class Ticket:
    ticket_id: int
    spot_id: str
    spot_type: SpotType
    entry_sec: int


class PricingStrategy(ABC):
    @abstractmethod
    def compute_fee(self, ticket: Ticket, exit_sec: int) -> float:
        pass


class HourlyPricing(PricingStrategy):
    RATES = {SpotType.BIKE: 20.0, SpotType.COMPACT: 40.0, SpotType.LARGE: 80.0}

    def compute_fee(self, ticket: Ticket, exit_sec: int) -> float:
        hours = max(1, math.ceil((exit_sec - ticket.entry_sec) / 3600))
        return hours * self.RATES[ticket.spot_type]


class ParkingLot:
    def __init__(self, spots: list[ParkingSpot]):
        self._spots = spots
        self._lock = threading.Lock()
        self._seq = 1

    def park(self, plate: str, needed: SpotType, now_sec: int) -> Ticket | None:
        with self._lock:  # Prevents race across concurrent entry gates
            for spot in self._spots:
                if not spot.occupied and spot.spot_type == needed:
                    spot.occupied = True
                    spot.plate = plate
                    t = Ticket(self._seq, spot.spot_id, spot.spot_type, now_sec)
                    self._seq += 1
                    return t
        return None

    def unpark(self, ticket: Ticket, exit_sec: int, pricing: PricingStrategy) -> float:
        with self._lock:
            for spot in self._spots:
                if spot.spot_id == ticket.spot_id:
                    spot.occupied = False
                    spot.plate = ""
                    break
        return pricing.compute_fee(ticket, exit_sec)`,
              explanation: "Clean dataclasses + `threading.Lock` + `PricingStrategy` mirror clean production Python LLD structure.",
              keyLines: [
                "`with self._lock:` keeps entry and exit spot status transitions race-free."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Check-Then-Act Race Condition Across Entry Gates",
        problem: "Checking `spot = findFreeSpot()` outside any lock and calling `spot.occupy()` afterward creates a race window where Gate A and Gate B assign the same spot to two cars!",
        languageNote: "Always group lookup + claim inside one atomic lock or transaction.",
        languages: {
          cpp: {
            badTitle: "Non-Atomic Check-Then-Act (Double Assignment Bug)",
            badCode: `ParkingSpot* spot = findFirstFreeSpot(); // Gate 1 & Gate 2 both get F1-05!
if (spot) spot->occupied = true;`,
            whyBad: "Two threads can read `!spot->occupied` at the same instant before either sets it `true`.",
            goodTitle: "Atomic Find-and-Claim Under Mutex",
            goodCode: `std::lock_guard<std::mutex> lock(lotMutex);
// Lookup AND mark occupied inside the SAME critical section!`,
            whyGood: "Zero window exists for two entry gates to issue colliding bay IDs.",
            keyLines: [
              "Never separate availability check from reservation across unlock boundaries."
            ]
          },
          python: {
            badTitle: "Race Between Lookup and Claim",
            badCode: `spot = find_free_spot()  # Unsynchronized read!
if spot:
    spot.occupied = True`,
            whyBad: "Concurrent requests from multiple gates claim the same bay.",
            goodTitle: "Single Atomic Lock Scope",
            goodCode: `with self._lock:
    # find + occupy together atomically`,
            whyGood: "Guarantees exclusive spot ownership.",
            keyLines: [
              "Keep critical section small (fast lookup + flag flip)."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "Mall / Airport Multi-Gate Automated Garages",
        description: "ANPR cameras generate tickets linked to floor sensors, nearest-spot routing uses per-gate min-heaps, and dynamic pricing charges peak vs off-peak slabs."
      }
    ],

    advantages: [
      "Supports adding new vehicle types (`EV_CAR`), floors, pricing plans, and nearest-gate heuristics cleanly without rewriting core gate flows."
    ],

    limitations: [
      "Scanning every spot linearly (`O(spots)`) slows down giant 10,000-spot lots—maintain per-`SpotType` min-heaps or free queues for `O(log N)` / `O(1)` lookup."
    ],

    tradeOffs: [
      "**Single Lot Mutex vs Per-Floor / Per-Spot-Type Locks:** One mutex is simple and deadlock-free; sharding locks per `(floor, SpotType)` scales much better across dozens of busy entry gates."
    ],

    comparisons: [
      {
        title: "Parking Lot Design Decisions",
        headers: ["Concern", "Naive Approach", "Clean LLD Approach", "Reason"],
        rows: [
          ["Slot Assignment", "Hardcoded floor loop", "`SpotAllocationStrategy` (Min-Heap per Gate)", "Lets airports allocate nearest bay to each specific gate in `O(log N)`"],
          ["Tariff Rules", "`if (car) ... else if (bike) ...`", "`PricingStrategy` (Hourly / Weekend / EV)", "Add new tariff rules without modifying `ExitGate`"],
          ["Multi-Gate Safety", "Unprotected boolean check", "Mutex / per-bucket lock or atomic DB `UPDATE ... WHERE occupied=false`", "Prevents assigning the same spot to two cars simultaneously"]
        ]
      }
    ],

    commonMistakes: [
      "Putting pricing logic directly inside `ParkingLot` or `Vehicle` classes instead of a dedicated `PricingStrategy`.",
      "Forgetting multiple Entry/Exit gates—meaning spot allocation depends on *which* gate a car enters through (`nearestSpotTo(gateId)`), AND requires concurrency locking!",
      "Allowing a Car (`COMPACT`) to fail when `COMPACT` spots are full even if `LARGE` spots are empty (optional policy: clarify whether fallback fitting larger spots is enabled)."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Design",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why is `PricingStrategy` separated from `ParkingLot` and `Vehicle` classes in Parking Lot LLD?",
        hint: "To satisfy SRP and OCP—tariffs (hourly, weekend flat, EV charging) vary frequently without modifying physical lot infrastructure."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Design",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how you make Parking Lot spot allocation fast (`O(log N)`) and thread-safe across multiple entry gates.",
        hint: "Maintain a min-heap (ordered by distance from each EntryGate) per `SpotType`, protected by locks/per-type synchronization."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Full LLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design a Multi-Floor Parking Lot System (requirements, entities, UML class diagram, design patterns, entry/exit flows, and concurrency handling).",
        hint: "Include `ParkingLot -> ParkingFloor -> ParkingSpot`, `Ticket`, `EntryGate/ExitGate`, `SpotAllocationStrategy`, `PricingStrategy`, and atomic booking."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Which Design Patterns fit cleanly in Parking Lot LLD and why?",
          answer:
            "**Strategy** (`PricingStrategy`, `SpotAllocationStrategy`), **Factory** (creating spots/vehicles), and optional **Singleton** (`ParkingLot` coordinator) + **Observer** (updating floor free-spot display boards)."
        }
      ],
      fiveMark: `**Parking Lot — Concurrency & Performance Design:**
- **Fast Nearest-Spot Lookup:** Instead of scanning every floor (\`O(N)\`), keep a min-heap (Priority Queue) of vacant spots per \`SpotType\` ordered by distance from each \`EntryGate\` -> allocation & release run in \`O(log N)\`.
- **Race Prevention:** Multiple cars entering Gate 1 and Gate 2 simultaneously lock the spot pool (or acquire optimistic CAS / lock per \`SpotType\`) so checking availability and setting \`occupied = true\` execute atomically.
- **Pluggable Pricing:** \`ExitGate\` calls \`PricingStrategy.computeFee(ticket, exitTime)\` for hourly/slab/EV charges cleanly.`,
      tenMark: `**1. Clarified Requirements:**
Multi-floor lot, multiple vehicle/spot sizes (\`BIKE\`, \`COMPACT\`, \`LARGE\`, \`EV\`), multiple entry & exit gates, live floor display boards, hourly/slab payment.

**2. Core Entities & UML Structure:**
\`ParkingLot\` composes \`ParkingFloor\`s, which compose \`ParkingSpot\`s. \`EntryGate\` issues \`Ticket\` linked to assigned \`ParkingSpot\` and \`Vehicle\`; \`ExitGate\` computes payment via \`PricingStrategy\` and frees the spot.

**3. Design Patterns Applied:**
- **Strategy:** \`SpotAllocationStrategy\` (Nearest-to-Gate min-heap) and \`PricingStrategy\` (Hourly/Flat/EV).
- **Observer:** \`FloorDisplayPanel\` updates automatically whenever a spot transitions \`FREE <-> OCCUPIED\`.
- **Factory / Singleton:** Safe central lot configuration & vehicle/ticket creation.

**4. Concurrency & Edge Cases:**
Atomic lock guards spot lookup+claim across parallel gates; ticket verification handles lost tickets via manual override tariff cleanly.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Parking Lot LLD: `ParkingLot *-- ParkingFloor *-- ParkingSpot`, `Ticket`, `EntryGate/ExitGate` + `SpotAllocationStrategy` (nearest min-heap) + `PricingStrategy` + mutex/lock ensuring zero double-allocation across gates.",
      keyDefinitions: [
        { term: "SpotAllocationStrategy", definition: "Algorithm assigning optimal free bay (e.g., nearest to entry gate via min-heap)." },
        { term: "PricingStrategy", definition: "Pluggable billing rules (hourly, slab, weekend, EV charging) invoked at ExitGate." }
      ],
      keyPoints: [
        "Keep pricing rules and allocation heuristics out of `ParkingLot` via Strategy interfaces.",
        "Always protect `findFreeSpot + markOccupied` inside a single atomic critical section."
      ],
      keyDifferences: [
        "Linear floor scan (`O(N)`) vs Per-Gate Min-Heap (`O(log N)`)."
      ]
    },

    references: [
      {
        title: "Clean Architecture & Domain Modeling Principles",
        publisher: "Robert C. Martin",
        note: "Separating volatile pricing policies and allocation strategies from core parking domain entities."
      }
    ]
  },

  relatedTopics: ["unit-2-8", "unit-2-4", "unit-2-10", "unit-2-0"]
};

export default unit29;
