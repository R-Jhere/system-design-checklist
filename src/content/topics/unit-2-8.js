const unit28 = {
  id: "unit-2-8",
  unitId: "unit-2",
  title: "LLD Design Process",
  difficulty: "Intermediate",
  estimatedMinutes: 45,
  keywords: [
    "lld", "low level design", "design process",
    "tic tac toe", "chess", "elevator", "movie ticket booking"
  ],
  syllabusAlignment: [
    "Structured Low-Level Design (LLD) process",
    "LLD Case Studies: Tic Tac Toe, Chess, Elevator, Movie Ticket Booking"
  ],

  sections: {
    introduction: {
      summary:
        "In university exams and software interviews, being asked *'Design Chess'* or *'Design a Movie Ticket Booking System in 45 minutes'* feels intimidating only if you jump straight into writing random classes.\n\n**Low-Level Design (LLD)** is a disciplined engineering translation from vague English requirements into **clean classes, interfaces, SOLID responsibilities, design patterns, concurrency safeguards, and runnable APIs**. This lesson gives you a repeatable 7-step LLD framework—and applies it end-to-end across all four classic syllabus problems: **Tic Tac Toe, Chess, Elevator, and Movie Ticket Booking**.",
      learningObjectives: [
        "Follow a structured 7-step LLD methodology from ambiguous prompt to extensible code.",
        "Translate requirements nouns/verbs cleanly into Entities, Services, Repositories, and Strategies.",
        "Identify concurrency hazards (like double-booking a movie seat or two people pressing the same elevator button) cleanly.",
        "Walk through four complete worked LLD blueprints: **Tic Tac Toe, Chess, Elevator System, and Movie Ticket Booking**."
      ]
    },

    prerequisites: [
      {
        topic: "UML Class Diagrams, Machine Coding Process, SOLID & 11 Design Patterns (unit-1-3, unit-1-6, unit-2-0, unit-2-1)",
        reason: "LLD brings OOP encapsulation, UML modeling, SOLID principles, and GoF patterns together on complete real problems."
      }
    ],

    whyNeeded: {
      problem:
        "Without a repeatable LLD process, candidates make two fatal errors: (1) jumping straight into coding one giant God Class (`BookingManager` with 600 lines and hardcoded `if-else`), or (2) spending 30 minutes over-engineering imaginary Kafka clusters instead of clean in-memory objects, state transitions, and thread safety.",
      solution:
        "A structured LLD checklist forces **clarity first** (scope -> entities -> relationships -> patterns -> edge cases/concurrency), guaranteeing clean, testable classes even under 45-minute machine coding pressure."
    },

    analogy: {
      title: "Building Custom Cabinetry From a Sketch to Joinery",
      story:
        "A master carpenter never grabs a saw the moment a client says 'build me a kitchen cabinet'. First they measure room constraints (requirements), list distinct components like drawers, doors, and hinges (entities), pick standard sliding mechanisms (design patterns), check where heavy weight sits (concurrency/stress points), draw exact measurements (UML), and only then start cutting wood (code).",
      mapping:
        "**Room constraints** = functional/non-functional scope. **Drawers & hinges** = domain classes & interfaces. **Standard sliding rails** = Strategy / State / Observer patterns."
    },

    simpleExplanation:
      "Use this exact **7-Step LLD Blueprint** on every problem:\n\n1. **Clarify Requirements & Boundaries (3–5 min):** List concrete features in scope (e.g., *'Does Tic Tac Toe support `N × N` grids? Does BookMyShow handle concurrent seat holds?'*) and explicitly defer out-of-scope complexity.\n2. **Extract Core Entities & State (5 min):** Nouns become domain models (`Seat`, `Ticket`, `ElevatorCar`, `Board`, `Piece`); finite lifecycles become Enums/State (`AVAILABLE -> HELD -> BOOKED`).\n3. **Identify Design Patterns & SOLID Hooks (5 min):** Replace varying logic (`WinningStrategy`, `ElevatorSchedulingStrategy`, `PricingStrategy`) with interfaces so new rules never edit core loops.\n4. **Design Relationships & UML Class Diagram (8 min):** Distinguish strict Composition (`*--`, Board owns Cells) vs Aggregation (`o--`, Theatre references Movies).\n5. **Define Public Service APIs & Flows:** Keep orchestrators slim (`BookingService.reserveSeats(userId, showId, seatIds)`).\n6. **Handle Concurrency & Edge Cases (Crucial!):** Where do two threads collide? Lock **seat rows / cache entries / elevator queues** atomically instead of locking the entire universe.\n7. **Walk Through Happy Path + Failure Cases:** Trace end-to-end execution step by step before finalizing code.",

    formalDefinition:
      "**Low-Level Design (LLD)** is the component-level object-oriented design phase that specifies class hierarchies, interfaces, state models, design patterns, data structures, API signatures, and concurrency controls required to implement functional requirements cleanly and extensibly.",

    howItWorks: [
      {
        step: "Step 1 — Separate Data Models From Orchestrators & Strategies",
        detail: "Domain models hold state + invariants (`ShowSeat`, `ChessPiece`); Strategies hold interchangeable rules (`MoveValidation`, `LOOKScheduling`); Services coordinate transactions (`BookingService`)."
      },
      {
        step: "Step 2 — Spot Concurrency Contention Early",
        detail: "Identify shared mutable resources (a `ShowSeat`, an `ElevatorCar` queue, a `ParkingSpot`). Use fine-grained per-entity locks, optimistic versioning (`version`), or TTL leases."
      },
      {
        step: "Step 3 — Design For Extensibility Without Over-Engineering",
        detail: "Use Strategy where variants actually vary (winning rules, surge pricing, elevator scheduling); avoid adding Factory/Observer factories to plain DTO structs."
      }
    ],

    diagrams: [
      {
        title: "Repeatable 7-Step LLD Engineering Workflow",
        caption: "From vague requirements prompt to thread-safe, extensible OOP implementation.",
        walkthrough: "Move systematically from scope -> domain nouns -> interfaces/patterns -> UML -> concurrency guards -> clean code walkthrough.",
        chart: `flowchart TD
    subgraph ROW1["Phase A — Design Modeling"]
      direction LR
      S1["1. Clarify Scope\n& Constraints"] --> S2["2. Entities &\nState Enums"] --> S3["3. Apply SOLID\n& Patterns"]
    end
    subgraph ROW2["Phase B — Implementation & Safety"]
      direction LR
      S4["4. UML Class\nDiagram"] --> S5["5. Concurrency\n& Edge Locks"] --> S6["6. Code & Flow\nWalkthrough"]
    end
    S3 --> S4

    classDef step fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    class S1,S2,S3,S4,S5,S6 step;`
      }
    ],

    practicalExample: {
      scenario:
        "Implementing the **O(1) Win-Check Engine** and clean `Game` loop for an extensible `N × N` **Tic Tac Toe** board using OOP and Strategy cleanly.",
      walkthrough:
        "Instead of scanning an `N × N` board after every move in `O(N^2)`, keep row, column, and diagonal frequency counts per player (`O(1)` time per move!) inside a `WinningStrategy` interface.",
      multiLangExamples: [
        {
          title: "Extensible N×N Tic Tac Toe Engine (C++ / Python)",
          description: "Shows clean separation between `Board`, `Player`, and `O(1)` `WinningStrategy`.",
          languageNote:
            "In C, `Board` is a struct holding `int *rows, *cols, diag, antiDiag` arrays dynamically sized to `n`.",
          languages: {
            cpp: {
              title: "tic_tac_toe_lld.cpp — O(1) Win Detection Strategy",
              code: `#include <iostream>
#include <vector>
#include <stdexcept>

class WinningStrategy {
public:
  virtual ~WinningStrategy() = default;
  virtual bool checkWin(int r, int c, int playerMark) = 0;
};

// Tracks row, col, diag & anti-diag sums: player +1 vs -1 -> |sum| == N wins in O(1)!
class FastNxNWinStrategy : public WinningStrategy {
  int n, diag = 0, antiDiag = 0;
  std::vector<int> rows, cols;
public:
  explicit FastNxNWinStrategy(int size) : n(size), rows(size, 0), cols(size, 0) {}
  bool checkWin(int r, int c, int delta) override {
    rows[r] += delta;
    cols[c] += delta;
    if (r == c) diag += delta;
    if (r + c == n - 1) antiDiag += delta;
    return std::abs(rows[r]) == n || std::abs(cols[c]) == n ||
           std::abs(diag) == n || std::abs(antiDiag) == n;
  }
};

class TicTacToeGame {
  int n, moves = 0;
  std::vector<std::vector<int>> grid;
  FastNxNWinStrategy winStrategy;
public:
  explicit TicTacToeGame(int size = 3)
      : n(size), grid(size, std::vector<int>(size, 0)), winStrategy(size) {}

  std::string playMove(int r, int c, int playerDelta) { // +1 for X, -1 for O
    if (r < 0 || r >= n || c < 0 || c >= n || grid[r][c] != 0)
      throw std::invalid_argument("Invalid or occupied cell");
    grid[r][c] = playerDelta;
    moves++;
    if (winStrategy.checkWin(r, c, playerDelta)) return playerDelta == 1 ? "X_WINS" : "O_WINS";
    if (moves == n * n) return "DRAW";
    return "IN_PROGRESS";
  }
};`,
              explanation: "Encoding Player 1 as `+1` and Player 2 as `-1` turns win detection on any `N × N` board into pure `O(1)` integer arithmetic!",
              keyLines: [
                "`FastNxNWinStrategy` isolates win rules cleanly under `WinningStrategy` (OCP).",
                "Checking `std::abs(rows[r]) == n` avoids nested `O(N^2)` scans on every turn."
              ]
            },
            python: {
              title: "tic_tac_toe_lld.py — Clean O(1) NxN Engine",
              code: `class FastNxNWinStrategy:
    def __init__(self, n: int):
        self.n = n
        self.rows = [0] * n
        self.cols = [0] * n
        self.diag = 0
        self.anti_diag = 0

    def check_win(self, r: int, c: int, delta: int) -> bool:
        self.rows[r] += delta
        self.cols[c] += delta
        if r == c:
            self.diag += delta
        if r + c == self.n - 1:
            self.anti_diag += delta
        return (
            abs(self.rows[r]) == self.n
            or abs(self.cols[c]) == self.n
            or abs(self.diag) == self.n
            or abs(self.anti_diag) == self.n
        )


class TicTacToeGame:
    def __init__(self, n: int = 3):
        self.n = n
        self.grid = [[0] * n for _ in range(n)]
        self.moves = 0
        self.win_strategy = FastNxNWinStrategy(n)

    def play_move(self, r: int, c: int, player_delta: int) -> str:
        if not (0 <= r < self.n and 0 <= c < self.n) or self.grid[r][c] != 0:
            raise ValueError("Invalid or occupied cell")
        self.grid[r][c] = player_delta
        self.moves += 1
        if self.win_strategy.check_win(r, c, player_delta):
            return "X_WINS" if player_delta == 1 else "O_WINS"
        return "DRAW" if self.moves == self.n * self.n else "IN_PROGRESS"`,
              explanation: "`TicTacToeGame` validates bounds/occupancy, updates grid state, tracks total moves for draws, and delegates win math to `FastNxNWinStrategy`.",
              keyLines: [
                "Supports arbitrary `N × N` grid sizes without changing winning logic."
              ]
            }
          }
        }
      ]
    },

    workedSubCases: [
      {
        title: "Case 1 — Tic Tac Toe (Extensible N×N Turn-Based Board Game)",
        requirements: [
          "Support customizable `N × N` grid (default `3 × 3`) with 2+ configurable players/symbols (`X`, `O`).",
          "Validate move bounds and prevent overwriting occupied cells.",
          "Detect Win (`row`, `column`, `diagonal`, `anti-diagonal` in `O(1)` time) or Draw, and support Undo via move history."
        ],
        actorsAndEntities: [
          "**Players (`Player`):** Human or Bot (`BotPlayingStrategy`: Easy/Random vs Minimax).",
          "**Entities:** `Board`, `Cell`, `Piece` (`X`/`O`), `Move`, `Game`, `WinningStrategy`."
        ],
        keyClasses: [
          { name: "Game", role: "Maintains turn queue/deque, move list (for undo), current `GameState` (`IN_PROGRESS`, `WIN`, `DRAW`)." },
          { name: "Board & Cell", role: "Owns `N × N` matrix of `Cell(row, col, piece?)` via strict composition." },
          { name: "WinningStrategy", role: "Pluggable interface (`O(1)` counter strategy, corner strategy, etc.)." }
        ],
        patternsAndSolid: [
          "**Strategy Pattern:** Swap `WinningStrategy` and `BotPlayingStrategy` (`RandomBot` vs `HardBot`) independently (OCP).",
          "**Builder Pattern:** `Game::builder().size(3).players({p1, p2}).build()` validates player count and unique symbols.",
          "**Command/Memento-style Move List:** Storing every played `Move(row, col, player)` enables clean Undo by popping the last move and decrementing counters."
        ],
        diagram: {
          title: "Tic Tac Toe — Clean LLD Class Structure",
          caption: "Board strictly owns Cells; Game coordinates Players, Move history, and pluggable WinningStrategy.",
          walkthrough: "Notice composition (`*--`) between `Board` and `Cell`, and `WinningStrategy` injected cleanly into `Game`.",
          chart: `classDiagram
    class Game {
      -Board board
      -list~Player~ players
      -list~Move~ history
      -WinningStrategy winStrategy
      +makeMove(int r, int c) GameStatus
      +undo() void
    }
    class Board {
      -int size
      -Cell[][] cells
      +placePiece(int r, int c, Symbol s) bool
    }
    class Cell {
      -int row
      -int col
      -Symbol piece
    }
    class WinningStrategy {
      <<interface>>
      +checkWin(Board b, Move m) bool
    }

    Game *-- Board : owns
    Board *-- Cell : composes
    Game o-- WinningStrategy : delegates`
        },
        flowSummary:
          "1) `Game.makeMove(r, c)` fetches active player -> 2) asks `Board` to validate empty cell and place symbol -> 3) pushes `Move` to history -> 4) queries `WinningStrategy.checkWin()` in `O(1)` -> 5) checks `moves == N*N` for Draw -> 6) rotates turn cleanly."
      },
      {
        title: "Case 2 — Chess (Polymorphic Pieces, Move Validation & Check Detection)",
        requirements: [
          "Standard `8 × 8` board with 2 players (`WHITE` / `BLACK`), distinct move rules for 6 piece types (`King`, `Queen`, `Rook`, `Bishop`, `Knight`, `Pawn`).",
          "Enforce path-blocking checks (except `Knight`), captures, special rules (Castling, En Passant, Pawn Promotion), and detect Check / Checkmate / Stalemate."
        ],
        actorsAndEntities: [
          "**Players:** Human or AI player holding color `WHITE` or `BLACK`.",
          "**Entities:** `ChessBoard`, `Square`, abstract `Piece` + 6 subclasses, `Move`, `ChessGame`."
        ],
        keyClasses: [
          { name: "Piece (abstract) & Subclasses", role: "`canMove(board, start, end)` overridden cleanly per piece type (`Rook`: straight unobstructed line; `Knight`: L-shape ignores blocks)." },
          { name: "ChessBoard", role: "`8 × 8` `Square` grid with helpers like `isPathClear(start, end)` and `isKingInCheck(color)`." },
          { name: "ChessGame", role: "Validates player ownership, calls `piece.canMove()`, simulates move to reject self-check, detects Checkmate, and logs `Move` history." }
        ],
        patternsAndSolid: [
          "**Polymorphism & OCP (SOLID):** Replacing giant `switch (piece.type)` conditionals with abstract `Piece::canMove()` lets each piece encapsulate its own movement math.",
          "**Command Pattern (`Move` object):** Records `from`, `to`, `movedPiece`, `capturedPiece`, enabling simulation rollback during self-check validation AND Undo/Replay.",
          "**Factory Method:** `PieceFactory.createDefaultBoard()` initializes all 32 starting pieces cleanly."
        ],
        diagram: {
          title: "Chess LLD — Polymorphic Piece Hierarchy",
          caption: "ChessGame delegates legality checks to `Piece::canMove()` subclasses cleanly.",
          walkthrough: "`ChessGame` coordinates turns and check detection while `King`, `Queen`, `Knight`, `Pawn`, `Rook`, and `Bishop` encapsulate geometric rules.",
          chart: `classDiagram
    class ChessGame {
      -ChessBoard board
      -Color turn
      +movePiece(Square from, Square to) bool
    }
    class ChessBoard {
      -Square[][] grid
      +isPathClear(Square a, Square b) bool
      +isUnderAttack(Square s, Color byColor) bool
    }
    class Piece {
      <<abstract>>
      #Color color
      #bool isAlive
      +canMove(Board, Square, Square)* bool
    }
    class King {
      +canMove(Board, Square, Square) bool
    }
    class Knight {
      +canMove(Board, Square, Square) bool
    }
    class Rook {
      +canMove(Board, Square, Square) bool
    }

    ChessGame *-- ChessBoard
    ChessBoard o-- Piece
    Piece <|-- King
    Piece <|-- Knight
    Piece <|-- Rook`
        },
        flowSummary:
          "On `movePiece(from, to)`: verify piece matches current turn color -> verify destination does not hold own piece -> call `piece.canMove()` -> **temporarily execute move**, check `!board.isKingInCheck(turn)` (undo immediately if King stays in check!) -> commit capture/promotion -> check opponent Checkmate/Stalemate."
      },
      {
        title: "Case 3 — Elevator System (State Transitions, Scheduling & Multi-Car Dispatch)",
        requirements: [
          "Support multiple floors (`0..N`) and multiple elevator cars (`ElevatorCar 1..M`).",
          "Handle both **External Hall Calls** (`floor, UP/DOWN`) and **Internal Car Requests** (`targetFloor`).",
          "Prevent starvation, track direction (`UP`, `DOWN`, `IDLE`) and door safety states, and support swappable dispatch/scheduling policies."
        ],
        actorsAndEntities: [
          "**Users:** Passengers pressing Hall buttons outside or Car buttons inside.",
          "**Entities:** `ElevatorController`, `ElevatorCar`, `Display`, `Door`, `InternalButton`, `ExternalButton`, `SchedulingStrategy`."
        ],
        keyClasses: [
          { name: "ElevatorController", role: "Receives external hall requests and picks the best `ElevatorCar` using an `ElevatorSelectionStrategy`." },
          { name: "ElevatorCar", role: "Stores `currentFloor`, `direction`, `state` (`IDLE`, `MOVING`, `MAINTENANCE`), plus two heaps/ordered sets (`upStops` min-heap, `downStops` max-heap) for LOOK algorithm." },
          { name: "LOOKScheduler", role: "Services all stops along current direction first before reversing—preventing continuous bouncing and starvation." }
        ],
        patternsAndSolid: [
          "**Strategy Pattern (`ElevatorSelectionStrategy`):** Swap Nearest-Idle-Car, Same-Direction-LOOK, or Odd-Even-Floor policies cleanly.",
          "**State Pattern:** Elevator transitions cleanly (`IDLE -> MOVING_UP -> DOOR_OPEN -> IDLE / MAINTENANCE`).",
          "**Observer / Display:** Floor & car `Display` panels update automatically when `ElevatorCar` moves floors."
        ],
        diagram: {
          title: "Elevator Multi-Car Dispatch Architecture",
          caption: "Hall buttons route through ElevatorController -> SchedulingStrategy to assign stops into specific cars' LOOK queues.",
          walkthrough: "Each `ElevatorCar` keeps separate ascending (`min-heap`) and descending (`max-heap`) stop queues so movement stays smooth and starvation-free.",
          chart: `flowchart TD
    HB["Hall Button (Floor 4, UP)"] --> CTRL["ElevatorController"]
    CTRL --> STR["LOOK Selection Strategy"]
    STR --> CAR1["ElevatorCar 1\nupStops Min-Heap / downStops Max-Heap"]
    STR --> CAR2["ElevatorCar 2\nState: IDLE"]
    CAR1 --> DISP["Door & Floor Displays (Observer)"]

    classDef ui fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef logic fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef car fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class HB ui;
    class CTRL,STR logic;
    class CAR1,CAR2,DISP car;`
        },
        flowSummary:
          "Passenger presses `(Floor 5, UP)` -> `ElevatorController` scores idle or already-upward-moving cars below floor 5 -> pushes `5` into chosen car's thread-safe `upStops` min-heap -> car stops smoothly at floors in ascending order, opens doors with weight/sensor checks, then flips to `downStops` max-heap once `upStops` empties."
      },
      {
        title: "Case 4 — Movie Ticket Booking (BookMyShow Lite — Double-Booking Prevention)",
        requirements: [
          "Browse Cities -> Theatres -> Screens -> Shows -> Seat Layout (`SILVER`, `GOLD`, `RECLINER`).",
          "Two concurrent users selecting the exact same seat (`A12`) MUST never both succeed.",
          "Temporarily lock seats during checkout (e.g., 10-minute TTL hold), releasing automatically if payment fails or expires."
        ],
        actorsAndEntities: [
          "**Actors:** Customer, Theatre Admin, Payment Gateway.",
          "**Entities:** `City`, `Theatre`, `Screen`, `Seat` (physical), `Movie`, `Show`, `ShowSeat` (availability per show!), `Booking`, `Payment`."
        ],
        keyClasses: [
          { name: "ShowSeat", role: "Crucial distinction: `Seat` is physical row A12 in Screen 1; `ShowSeat` holds **status** (`AVAILABLE`, `LOCKED`, `BOOKED`), `lockedUntil`, and `version` specifically for ONE `Show`!" },
          { name: "SeatLockManager", role: "Acquires atomic per-`ShowSeat` locks (in-memory mutex/ReentrantLock + TTL expiry or DB `SELECT ... FOR UPDATE` / optimistic `version` check)." },
          { name: "BookingService", role: "Coordinates seat locking -> `PricingStrategy` calculation -> Payment initiation -> finalizing `LOCKED -> BOOKED` atomically." }
        ],
        patternsAndSolid: [
          "**Crucial Data Modeling Insight:** Separating immutable physical `Seat` from per-show `ShowSeat` avoids duplicating theatre layouts per screening.",
          "**Optimistic / Pessimistic Locking (Concurrency):** Prevents double booking even when 500 users click seat `A12` simultaneously.",
          "**Strategy Pattern:** Flexible `PricingStrategy` (Recliner price, Weekend surge, Coupon discount)."
        ],
        diagram: {
          title: "Movie Ticket Booking — Concurrent Seat Lock State Flow",
          caption: "ShowSeat guarantees zero double-booking via temporary TTL LOCKED state before final payment confirmation.",
          walkthrough: "User A locks ShowSeat (`AVAILABLE -> LOCKED` with `lockedUntil = now + 10m`). Concurrent User B sees `LOCKED` and gets rejected cleanly. Payment success moves `LOCKED -> BOOKED`; timeout/failure reverts `LOCKED -> AVAILABLE`.",
          chart: `flowchart TD
    AV["AVAILABLE\n(ShowSeat)"] -->|User A Locks| LK["LOCKED\n(10m TTL Hold)"]
    LK -->|Payment Success| BK["BOOKED\n(Ticket Issued)"]
    LK -->|Expired / Failed| AV
    AV -.->|User B Concurrent Click| REJ["Rejected:\nSeat Unavailable"]

    classDef ok fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef warn fill:#ffe45c,color:#171717,stroke:#171717,stroke-width:2px;
    classDef err fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    class AV,BK ok;
    class LK warn;
    class REJ err;`
        },
        flowSummary:
          "1) Lock sorted requested `ShowSeat` IDs (sorting `seatIds` prevents deadlocks when User A picks `[A1, A2]` and User B picks `[A2, A1]`!). 2) Verify all are `AVAILABLE` (or expired `LOCKED`). 3) Transition to `LOCKED` with `now + 10 min` TTL. 4) Create `PENDING` Booking & call Payment Gateway. 5) On webhook confirmation, mark `ShowSeat = BOOKED`; on timeout/failure, release back to `AVAILABLE`."
      }
    ],

    realWorldApplications: [
      {
        context: "Production Machine Coding & Architecture Interviews",
        description: "The exact 7-step framework (`Scope -> Entities -> Patterns -> UML -> Concurrency -> Code`) applies uniformly across BookMyShow, Splitwise, Snake & Ladder, Uber Dispatch, Parking Lot, and ATM."
      }
    ],

    advantages: [
      "Eliminates blank-page paralysis during machine coding rounds and university long-answer design questions.",
      "Forces concurrency edge cases (like lock ordering & seat TTL) onto the table *before* coding."
    ],

    limitations: [
      "Applying heavy multi-file pattern hierarchies to tiny 30-line utilities creates over-engineering."
    ],

    tradeOffs: [
      "**In-Memory Locks vs Database Locks (LLD vs HLD):** In single-JVM LLD, `ReentrantLock`/sorted per-entity mutex works cleanly; across distributed servers, transition to Redis `SET NX PX` or DB `SELECT ... FOR UPDATE` / optimistic `version` columns."
    ],

    comparisons: [
      {
        title: "Four Syllabus LLD Mini Case Studies — Pattern & Concurrency Map",
        headers: ["LLD System", "Key Core Entities", "Primary Design Patterns", "Critical Edge Case / Insight"],
        rows: [
          ["Tic Tac Toe", "`Game`, `Board`, `Cell`, `Player`, `Move`", "Strategy (`WinningStrategy`, `BotStrategy`), Builder", "`O(1)` row/col/diag sum tracking beats `O(N^2)` board scans"],
          ["Chess", "`ChessGame`, `ChessBoard`, `Square`, `Piece` hierarchy", "Polymorphism (`Piece::canMove`), Command (`Move`), Factory", "Must simulate move & verify King is not left in self-check before committing"],
          ["Elevator", "`ElevatorController`, `ElevatorCar`, `Button`, `Door`", "Strategy (LOOK scheduling), State, Observer", "Separate `upStops` min-heap & `downStops` max-heap prevents starvation"],
          ["Movie Booking", "`Theatre`, `Screen`, `Show`, `Seat`, `ShowSeat`, `Booking`", "Strategy (Pricing), State + Concurrency Locking", "Sort `seatIds` before locking to avoid deadlock; hold TTL prevents permanent orphan locks"]
        ]
      }
    ],

    commonMistakes: [
      "Putting seat `isBooked` directly on the physical `Seat` class instead of a per-show **`ShowSeat`** class (booking seat A1 for 10 AM would mark A1 booked for ALL future screenings forever!).",
      "Locking seats in caller order (`[A2, A1]` vs `[A1, A2]`)—classic multi-thread deadlock! Always sort seat IDs deterministically before acquiring locks.",
      "Scanning the entire Tic Tac Toe grid after every move instead of mentioning `O(1)` row/col/diagonal counters.",
      "Using huge `if (piece == KING) ... else if (piece == KNIGHT) ...` chains inside `ChessBoard` instead of polymorphic `Piece::canMove()`."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Design Insight",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why should Movie Ticket Booking distinguish between `Seat` and `ShowSeat`?",
        hint: "`Seat` represents the physical chair in a Theatre Screen (shared across all screenings), whereas `ShowSeat` tracks availability, price, and lock state for ONE specific `Show`."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Design",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how the Elevator System uses Strategy and State patterns along with LOOK scheduling to avoid starvation.",
        hint: "Describe `ElevatorCar` holding sorted `upStops` and `downStops` queues plus `ElevatorSelectionStrategy`."
      },
      {
        marks: 10,
        difficulty: "Hard",
        category: "Full LLD",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain the complete LLD Design Process step by step and apply it to design either a Chess Game OR a Movie Ticket Booking System (classes, relationships, patterns, and concurrency handling).",
        hint: "Present the 6-7 step LLD framework clearly, then give entities, class diagram relationships, design patterns used, and concurrency/edge-case handling."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "How do you prevent deadlocks when two users concurrently book overlapping movie seats `[A1, A2]` and `[A2, A1]`?",
          answer:
            "Sort requested `ShowSeat` IDs in canonical order (`[A1, A2]`) before acquiring per-seat locks, and enforce a temporary hold TTL (e.g., 10 minutes) so abandoned checkouts release automatically."
        }
      ],
      fiveMark: `**Standard Low-Level Design (LLD) Process:**
1. **Requirements Clarification:** Define scope, constraints, and edge cases.
2. **Entity & State Identification:** Map domain nouns to classes (\`ShowSeat\`, \`ElevatorCar\`, \`Piece\`) and finite lifecycles to enums.
3. **SOLID & Pattern Selection:** Extract varying algorithms cleanly via Strategy/State/Observer.
4. **UML Class Modeling:** Define composition vs aggregation and multiplicities.
5. **Concurrency & Validation:** Protect shared mutable state with sorted fine-grained locks, TTL leases, or atomic checks.
6. **Code Skeleton & Flow Walkthrough:** Verify end-to-end creation, happy path, and failure rollback.`,
      tenMark: `**1. The Structured LLD Process:**
A rigorous LLD process prevents God Classes by systematically moving from: (1) Scope Clarification -> (2) Core Entities & State Enums -> (3) Design Patterns & SOLID -> (4) UML Class Relationships -> (5) Concurrency Safety -> (6) Clean Code Walkthrough.

**2. Worked Example — Movie Ticket Booking (BookMyShow Lite):**
- **Entities:** \`City\`, \`Theatre\`, \`Screen\`, \`Seat\` (physical), \`Movie\`, \`Show\`, \`ShowSeat\` (per-show status \`AVAILABLE/LOCKED/BOOKED\` + \`lockedUntil\`), \`Booking\`, \`Payment\`.
- **Critical Modeling Choice:** Separating \`ShowSeat\` from \`Seat\` allows each screening to manage independent pricing and availability.
- **Patterns:** \`PricingStrategy\` (tier/weekend rates), \`State\` transitions on Booking/ShowSeat, and \`SeatLockManager\`.
- **Concurrency & Deadlock Prevention:** Acquire sorted per-seat locks (\`[A1, A2]\`), transition to \`LOCKED\` for a 10-minute TTL during payment, finalize to \`BOOKED\` on payment confirmation, or auto-expire back to \`AVAILABLE\` cleanly.

**3. Cross-Check Across Classic LLD Problems:**
Same steps cleanly yield \`WinningStrategy\` (\`O(1)\`) for **Tic Tac Toe**, polymorphic \`Piece::canMove()\` for **Chess**, and LOOK min/max heaps for **Elevator**.`
    },

    quickRevision: {
      oneMinuteSummary:
        "LLD Process: Scope -> Entities & States -> Patterns (Strategy/State/Observer) -> UML -> Concurrency Guards -> Trace Flows. Key insights: Tic Tac Toe O(1) counters, Chess polymorphic `Piece`, Elevator LOOK heaps, Booking `ShowSeat` + sorted TTL locking.",
      keyDefinitions: [
        { term: "ShowSeat", definition: "Per-screening seat status entity (`AVAILABLE`/`LOCKED`/`BOOKED`) separated from physical `Seat`." },
        { term: "LOOK Elevator Algorithm", definition: "Car services all requests in its current travel direction before reversing." }
      ],
      keyPoints: [
        "Always identify shared mutable state and lock ordering before writing code.",
        "Use Strategy for rules likely to vary (`WinningStrategy`, `PricingStrategy`, `ElevatorSchedulingStrategy`)."
      ],
      keyDifferences: [
        "LLD (class interfaces, SOLID, patterns, per-object locks) vs HLD (microservices, CDNs, DB sharding, queues)."
      ]
    },

    references: [
      {
        title: "Head First Object-Oriented Analysis and Design",
        publisher: "Brett McLaughlin, Gary Pollice, David West (O'Reilly)",
        note: "Structured process for moving from requirements and use cases to clean OOP class designs."
      }
    ]
  },

  relatedTopics: ["unit-1-6", "unit-2-9", "unit-2-10", "unit-2-11", "unit-2-1"]
};

export default unit28;
