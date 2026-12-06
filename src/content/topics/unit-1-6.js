const unit16 = {
  id: "unit-1-6",
  unitId: "unit-1",
  title: "Machine Coding Process",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["machine coding", "requirement analysis", "class design", "modular implementation", "library system"],
  syllabusAlignment: [
    "Requirement analysis",
    "Class design",
    "Relationships",
    "Modular implementation"
  ],

  sections: {
    introduction: {
      summary:
        "Knowing OOP syntax, clean coding, and UML diagrams individually is not enough if you freeze when handed a real problem statement like *'Build an in-memory Library Book Lending System or Parking Lot in 90 minutes'*.\n\nThe **Machine Coding Process** is the disciplined, step-by-step workflow engineers follow to turn an open-ended problem statement into clean, working, modular, testable code under real-world time limits.",
      learningObjectives: [
        "Execute the 5-phase Machine Coding Process: Requirements → Entities/Classes → Relationships & Interfaces → Modular Implementation → Edge-Case Driver Tests.",
        "Avoid the #1 beginner mistake: jumping straight into `main()` without separating models, repositories, and services.",
        "Design a complete working **In-Memory Library Lending System** cleanly in C++, Python, and C.",
        "Present structured requirement analysis and modular LLD workflows in university exams."
      ]
    },

    prerequisites: [
      {
        topic: "Clean Coding, OOP Pillars & UML Class Diagram (unit-1-0, unit-1-2, unit-1-3)",
        reason: "Machine coding combines clean modular structure, OOP encapsulation, and class relationship modeling in one end-to-end build."
      }
    ],

    whyNeeded: {
      problem:
        "When given a coding prompt like 'Design a Library Lending System', beginners often immediately open `main.py` or `main.cpp` and dump dictionaries, `input()` prompts, lending rules, and error printing inside one giant `while` loop. Halfway through, a requirement like *'Each member can borrow at most 3 books, and must pay a fine if overdue'* requires rewriting half the script because data storage and business rules are completely entangled.",
      solution:
        "Following a structured **Machine Coding Process** forces you to clarify scope first, separate **Models** (entities), **Repositories** (storage), and **Services** (business rules), verify relationships on paper for 10 minutes, and write modular code that handles new rules cleanly."
    },

    analogy: {
      title: "Building a Lego Set Using the Numbered Bags Instead of Dumping Everything",
      story:
        "Suppose you buy a 1,500-piece Lego rocket. If you rip open all 8 bags into one giant pile and start snapping random bricks together, you lose pieces, build crooked walls, and have to tear down half the rocket when the booster doesn't fit.\n\nInstead, you read the instructions first (Requirements), sort the sub-assemblies (Entities & Models), snap modules together in order (Service + Repository layers), and check that every door opens cleanly before sealing the fuselage (Driver Tests).",
      mapping:
        "**Reading instructions** = Requirement analysis & scope clarification. **Numbered bags** = Modular layers (`models/`, `repositories/`, `services/`). **Testing moving doors** = Running driver scenarios for happy paths and edge cases."
    },

    simpleExplanation:
      "Treat every machine coding build as a **5-Phase Workflow**:\n\n1. **Phase 1 — Requirement Analysis & Scope Clarification (~10% of time):**\nRead the prompt line by line. Separate **Core Must-Haves** (borrow book, return book, enforce max borrow limit) from **Out-of-Scope Extras** (no need for real SQL, HTTP servers, or GUI unless asked—use clean in-memory maps/lists!). List explicit edge cases (borrowing an already checked-out copy, unknown member ID, exceeding 3 books).\n\n2. **Phase 2 — Identify Entities & Class Design (~15% of time):**\nUnderline the nouns to extract core models (`Book`, `Member`, `LoanRecord`) and state enums (`BookStatus: AVAILABLE, BORROWED`). Decide what attributes belong to each model and keep validation close to the model.\n\n3. **Phase 3 — Define Relationships & Service Boundaries (~15% of time):**\nDecide ownership and multiplicities (`Member` `1` → `0..3` active `LoanRecord`; `Book` `1` → `0..1` active `LoanRecord`). Separate **Storage** (`LibraryRepository`) from **Business Rules** (`LibraryService`) so your main driver only wires them together and runs commands.\n\n4. **Phase 4 — Modular Implementation (~45% of time):**\nWrite code bottom-up: Enums & Models first → In-Memory Storage/Repository → Business Service with clear exceptions/return codes → Driver/CLI entrypoint. Keep every function clean, flat with guard clauses, and free of magic numbers (`MAX_BOOKS_PER_MEMBER = 3`).\n\n5. **Phase 5 — Scenario & Edge-Case Verification (~15% of time):**\nWrite a clean driver test sequence covering normal flow AND failures (double borrow, returning unborrowed book, hitting max limit) to prove everything works end-to-end.",

    formalDefinition:
      "The **Machine Coding Process** is a structured software engineering methodology for converting functional requirements into clean, modular, extensible, in-memory object-oriented code within bounded time—progressing systematically through **Requirement Analysis**, **Domain Entity & Class Design**, **Relationship & Interface Modeling**, **Layered Modular Implementation**, and **Scenario Verification**.",

    howItWorks: [
      {
        step: "Step 1 — Requirement Analysis & Clarify Edge Cases",
        detail: "List functional actions (`addBook`, `registerMember`, `borrowBook`, `returnBook`), business constraints (`MAX_BORROW_LIMIT = 3`), and error rules (`book unavailable`, `limit exceeded`)."
      },
      {
        step: "Step 2 — Extract Models & Invariants",
        detail: "Design clean data/domain classes (`Book`, `Member`, `Loan`) with private/validated state transitions (`markBorrowed()`, `markReturned()`)."
      },
      {
        step: "Step 3 — Establish Relationships & Layer Separation",
        detail: "Keep I/O (`main` driver) separate from `LibraryService` (rules) and `BookInventory` (lookup/storage maps) using clear relationships."
      },
      {
        step: "Step 4 — Implement Modularly Bottom-Up",
        detail: "Build models first, then services using guard clauses and constants, leaving no business rules trapped inside `main()` or print loops."
      },
      {
        step: "Step 5 — Execute Happy-Path & Failure Scenarios",
        detail: "Test valid borrowing, hitting the 3-book limit, double-borrowing an already checked-out book, and returning to free capacity."
      }
    ],

    diagrams: [
      {
        title: "Five-Phase Machine Coding Workflow",
        caption: "A disciplined timeline prevents spaghetti code and ensures working, extensible output.",
        walkthrough: "Progress top-to-bottom across 5 steps: clarify rules first, draw entities & links on paper, separate models/service/storage, code bottom-up, and validate normal + edge-case scenarios.",
        chart: `flowchart TD
    subgraph TOP["Design Before Coding (~40% Time)"]
      direction LR
      S1["1. Requirements\nConstraints & edge cases"] --> S2["2. Class Design\nModels & state rules"]
      S2 --> S3["3. Relationships\nModels -> Repo -> Service"]
    end

    subgraph BOT["Build & Verify (~60% Time)"]
      direction LR
      S4["4. Modular Code\nGuard clauses & constants"] --> S5["5. Driver & Edge Tests\nHappy + conflict cases"]
    end

    TOP --> BOT

    classDef stepBox fill:#ffe45c,stroke:#171717,stroke-width:2px,color:#171717;
    classDef codeBox fill:#d9f8c4,stroke:#171717,stroke-width:2px,color:#171717;
    class S1,S2,S3 stepBox;
    class S4,S5 codeBox;`
      },
      {
        title: "Worked Design: Library Book Lending Class Structure",
        caption: "Separates domain models (Book, Member) from LibraryService business rules and driver I/O.",
        walkthrough: "LibraryService coordinates Member and Book using composition (*--), enforcing MAX_BOOKS_PER_MEMBER = 3 while keeping Book and Member cohesive.",
        chart: `classDiagram
    class Book {
      -string bookId
      -string title
      -bool isBorrowed
      +borrow() bool
      +giveBack() void
    }
    class Member {
      -string memberId
      -int activeLoans
      +canBorrow(int maxLimit) bool
      +incrementLoans() void
      +decrementLoans() void
    }
    class LibraryService {
      -map books
      -map members
      +borrowBook(memberId, bookId) string
      +returnBook(memberId, bookId) string
    }
    LibraryService "1" *-- "0..*" Book : manages
    LibraryService "1" *-- "0..*" Member : tracks`
      }
    ],

    practicalExample: {
      scenario:
        "Complete mini machine-coding solution for **Library Book Lending**: A member can borrow up to `MAX_BORROW_LIMIT = 3` books; an already borrowed book cannot be borrowed twice; returning a book frees both the book and the member's quota.",
      walkthrough:
        "Notice how all business guard checks sit inside `LibraryService::borrowBook()` (`unknown member`, `unknown book`, `already borrowed`, `quota exceeded`)—completely decoupled from `main()`.",
      multiLangExamples: [
        {
          title: "Modular Library Lending Machine Coding Implementation (C++ / Python / C)",
          description: "Complete runnable core module showing Requirement Constraints → Domain Models → Service Rules → Clean Error Handling across all three languages.",
          languages: {
            cpp: {
              title: "library_service.cpp — Clean Modular C++ Machine Coding",
              code: `#include <string>
#include <unordered_map>

constexpr int MAX_BORROW_LIMIT = 3;

struct Book {
  std::string id;
  std::string title;
  bool isBorrowed = false;
  std::string borrowerId;
};

struct Member {
  std::string id;
  int activeLoans = 0;
};

class LibraryService {
  std::unordered_map<std::string, Book> books;
  std::unordered_map<std::string, Member> members;

public:
  void addBook(const std::string& id, const std::string& title) {
    books[id] = Book{id, title, false, ""};
  }
  void registerMember(const std::string& id) {
    members[id] = Member{id, 0};
  }

  std::string borrowBook(const std::string& memberId, const std::string& bookId) {
    if (!members.count(memberId)) return "ERR_MEMBER_NOT_FOUND";
    if (!books.count(bookId)) return "ERR_BOOK_NOT_FOUND";

    Book& book = books[bookId];
    Member& member = members[memberId];
    if (book.isBorrowed) return "ERR_BOOK_UNAVAILABLE";
    if (member.activeLoans >= MAX_BORROW_LIMIT) return "ERR_LIMIT_REACHED";

    book.isBorrowed = true;
    book.borrowerId = memberId;
    member.activeLoans++;
    return "OK_BORROWED";
  }

  std::string returnBook(const std::string& memberId, const std::string& bookId) {
    if (!books.count(bookId) || !members.count(memberId)) return "ERR_INVALID_ID";
    Book& book = books[bookId];
    if (!book.isBorrowed || book.borrowerId != memberId) return "ERR_NOT_BORROWED_BY_MEMBER";

    book.isBorrowed = false;
    book.borrowerId.clear();
    members[memberId].activeLoans--;
    return "OK_RETURNED";
  }
};`,
              explanation: "Clean separation: `Book` and `Member` hold state, `LibraryService` uses guard clauses for all 4 failure cases, and `MAX_BORROW_LIMIT` avoids magic numbers.",
              keyLines: [
                "Guard clauses check invalid IDs, availability, and quota cleanly without nesting.",
                "`returnBook` verifies `book.borrowerId == memberId` so another member cannot falsely return someone else's book."
              ]
            },
            python: {
              title: "library_service.py — Clean Modular Python Machine Coding",
              code: `from dataclasses import dataclass

MAX_BORROW_LIMIT = 3


@dataclass
class Book:
    book_id: str
    title: str
    borrower_id: str | None = None

    @property
    def is_available(self) -> bool:
        return self.borrower_id is None


@dataclass
class Member:
    member_id: str
    active_loans: int = 0


class LibraryService:
    def __init__(self):
        self._books: dict[str, Book] = {}
        self._members: dict[str, Member] = {}

    def add_book(self, book_id: str, title: str) -> None:
        self._books[book_id] = Book(book_id, title)

    def register_member(self, member_id: str) -> None:
        self._members[member_id] = Member(member_id)

    def borrow_book(self, member_id: str, book_id: str) -> str:
        member = self._members.get(member_id)
        book = self._books.get(book_id)
        if not member or not book:
            return "ERR_INVALID_ID"
        if not book.is_available:
            return "ERR_BOOK_UNAVAILABLE"
        if member.active_loans >= MAX_BORROW_LIMIT:
            return "ERR_LIMIT_REACHED"

        book.borrower_id = member_id
        member.active_loans += 1
        return "OK_BORROWED"

    def return_book(self, member_id: str, book_id: str) -> str:
        member = self._members.get(member_id)
        book = self._books.get(book_id)
        if not member or not book or book.borrower_id != member_id:
            return "ERR_INVALID_RETURN"

        book.borrower_id = None
        member.active_loans -= 1
        return "OK_RETURNED"`,
              explanation: "Python models clean entities with `@dataclass`, stores them privately inside `LibraryService`, and validates every edge case clearly.",
              keyLines: [
                "`borrower_id: str | None` serves as a single source of truth for availability.",
                "Returning clear status codes or raising domain exceptions keeps `main()` purely for driver tests."
              ]
            },
            c: {
              title: "library_service.c — Modular Structs & Guard Clauses in C",
              code: `#include <string.h>

#define MAX_BORROW_LIMIT 3
#define MAX_BOOKS 50
#define MAX_MEMBERS 50

typedef struct {
  int id;
  int is_borrowed;
  int borrower_id;
} Book;

typedef struct {
  int id;
  int active_loans;
} Member;

typedef struct {
  Book books[MAX_BOOKS];
  int book_count;
  Member members[MAX_MEMBERS];
  int member_count;
} Library;

const char* borrow_book(Library *lib, int member_idx, int book_idx) {
  if (!lib || member_idx < 0 || member_idx >= lib->member_count) return "ERR_MEMBER";
  if (book_idx < 0 || book_idx >= lib->book_count) return "ERR_BOOK";

  Book *book = &lib->books[book_idx];
  Member *member = &lib->members[member_idx];
  if (book->is_borrowed) return "ERR_UNAVAILABLE";
  if (member->active_loans >= MAX_BORROW_LIMIT) return "ERR_LIMIT_REACHED";

  book->is_borrowed = 1;
  book->borrower_id = member->id;
  member->active_loans++;
  return "OK_BORROWED";
}`,
              explanation: "Even in C, separating `Book`, `Member`, and `Library` structs with guard-clause service functions mirrors modular OOP layering.",
              keyLines: [
                "`Library` owns arrays of `Book` and `Member` via Composition.",
                "Bounds checks and quota checks execute before mutating state."
              ]
            }
          }
        }
      ]
    },

    realWorldApplications: [
      {
        context: "Technical Machine Coding Interviews (60–90 min)",
        description: "Companies evaluate readability, clean class boundaries, SOLID/extensibility, and working edge-case demos—not brute-force giant `main()` scripts."
      },
      {
        context: "Rapid MVP & Feature Prototyping",
        description: "Starting with clean in-memory repositories behind a service interface lets teams verify business logic immediately and swap in PostgreSQL later without rewriting rules."
      }
    ],

    advantages: [
      "Prevents architectural rework halfway through implementation.",
      "Separates I/O (`main` / CLI) from domain rules so automated unit tests work trivially.",
      "Makes adding new constraints (e.g., late fees or VIP borrow limits) straightforward."
    ],

    limitations: [
      "Spending too long (e.g., 45 of 90 minutes) over-designing abstract factories before writing working core flows risks running out of time.",
      "In-memory data structures must be kept behind a repository interface if future database persistence is planned."
    ],

    tradeOffs: [
      "**Pragmatic Extensibility vs Over-Engineering:** In a timed machine coding session, design clean classes, interfaces where variation is stated (such as pricing or payment rules), and modular helpers—without inventing 15 empty interfaces before core features work."
    ],

    comparisons: [
      {
        title: "Ad-Hoc Scripting vs Structured Machine Coding",
        headers: ["Dimension", "Ad-Hoc Scripting", "Structured Machine Coding"],
        rows: [
          ["First 10 Minutes", "Starts coding inside `main()` immediately", "Clarifies requirements, edge cases & entity classes"],
          ["Code Organization", "One long file mixing input, rules & storage", "Separate `models`, `repositories`, `services`, `driver`"],
          ["Handling New Rules", "Painful rewrites across nested `if` chains", "Isolated updates inside specific strategy/service methods"],
          ["Testing", "Manual keyboard typing every run", "Repeatable automated driver/unit scenarios"]
        ]
      }
    ],

    commonMistakes: [
      "Writing all logic inside `main()` mixed with `cin`/`input()`/`scanf()`, making automated testing impossible.",
      "Over-engineering unnecessary patterns (Singleton + Abstract Factory + Builder) when clean classes and Strategy suffice, running out of time with incomplete features.",
      "Forgetting edge cases like duplicate IDs, invalid state transitions, or concurrency/quota limits."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why should business logic live in a Service class rather than inside `main()` during machine coding?",
        hint: "Decoupling rules from CLI/I/O makes the code modular, reusable across interfaces, and easy to test with driver scenarios."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Outline the five phases of the Machine Coding Process and explain what deliverables belong to each phase.",
        hint: "1) Requirement Analysis & Edge Cases, 2) Entity/Class Design, 3) Relationships & Layering, 4) Modular Implementation, 5) Driver Verification."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Scenario",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Apply the Machine Coding Process to design an In-Memory Library Lending System (or Splitwise Expense Manager). Show requirement analysis, class relationships, modular code design, and test scenarios.",
        hint: "Cover scope/constraints, Book/Member/LibraryService classes, UML class diagram, guard-clause borrow/return logic, and edge-case checks."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "List the four key stages of the Machine Coding Process.",
          answer:
            "1) **Requirement Analysis** (scope & edge cases), 2) **Class Design** (entities & methods), 3) **Relationship Modeling** (associations & layers), and 4) **Modular Implementation & Testing**."
        },
        {
          question: "Why use in-memory maps/dictionaries instead of a real database in machine coding?",
          answer:
            "In-memory collections behind a clean Repository/Service boundary allow rapid, zero-setup execution and unit testing while keeping future database migration isolated."
        }
      ],
      fiveMark: `**Five-Step Machine Coding Process:**
1. **Requirement Analysis:** Clarify functional features, business constraints (e.g., max 3 borrowed books), and edge cases; explicitly scope out unnecessary infrastructure.
2. **Entity & Class Design:** Extract domain nouns (\`Book\`, \`Member\`), attributes, and valid state transitions.
3. **Relationships & Layer Separation:** Define multiplicities (\`1\` to \`0..*\`) and separate \`Models\`, \`Repositories\`, \`Services\`, and \`Driver/Main\`.
4. **Modular Implementation:** Code bottom-up using clean naming, named constants, and guard clauses.
5. **Verification:** Execute happy paths and failure cases (unavailable book, limit reached, invalid ID) via a repeatable test driver.`,
      tenMark: `**1. Overview:**
The **Machine Coding Process** converts an ambiguous software specification into clean, modular, working, extensible code through disciplined planning before typing.

**2. Step-by-Step Process Applied to Library Book Lending:**
- **Step 1 — Requirement Analysis:**
  - *Functional:* Register member, add book, borrow book, return book.
  - *Constraints:* Maximum 3 active loans per member; one copy borrowed by at most one member.
  - *Edge cases:* Invalid IDs, double-borrowing, invalid returner.
- **Step 2 — Class Design:**
  - \`Book(bookId, title, borrowerId)\`
  - \`Member(memberId, activeLoans)\`
  - \`LibraryService(booksMap, membersMap)\`
- **Step 3 — Relationships & Modular Architecture:**
  - \`LibraryService\` composes \`Book\` (\`1..*\`) and \`Member\` (\`1..*\`), keeping rules decoupled from CLI I/O.
- **Step 4 — Modular Implementation:**
  - Use constant \`MAX_BORROW_LIMIT = 3\`, guard clauses inside \`borrowBook()\` and \`returnBook()\`, and clean status/exception outputs.
- **Step 5 — Scenario Verification:**
  - Test borrowing 3 books (succeeds), borrowing a 4th (returns \`ERR_LIMIT_REACHED\`), returning one, then borrowing again (succeeds).

**3. Conclusion:**
Separating domain entities, business rules, and I/O driver tests turns chaotic 90-minute coding into predictable, maintainable engineering.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Machine Coding follows 5 disciplined steps: (1) Clarify requirements & edge cases, (2) Design cohesive entity classes, (3) Map relationships & separate Models/Repositories/Services/Driver, (4) Implement bottom-up with constants & guard clauses, and (5) Test happy + edge scenarios.",
      keyDefinitions: [
        { term: "Requirement Scoping", definition: "Separating core must-have behaviors and constraints from out-of-scope complexity." },
        { term: "Layered Separation", definition: "Keeping domain models, data storage, business rules, and CLI driver cleanly separated." }
      ],
      keyPoints: [
        "Never write business logic directly inside `main()` or I/O loops.",
        "Always check boundary & conflict cases (null/missing IDs, duplicate actions, quota limits).",
        "Keep storage behind Service/Repository methods so code stays clean and testable."
      ],
      keyDifferences: [
        "Machine Coding vs Competitive Programming: CP optimizes single-function speed/memory; Machine Coding optimizes modularity, readability, extensibility, and edge-case safety."
      ]
    },

    references: [
      {
        title: "Clean Architecture: A Craftsman's Guide to Software Structure and Design",
        publisher: "Robert C. Martin (Pearson)",
        note: "Covers separation of entities, use-case services, and I/O boundaries."
      },
      {
        title: "Refactoring: Improving the Design of Existing Code (2nd Edition)",
        publisher: "Martin Fowler (Addison-Wesley)",
        note: "Modular decomposition and keeping business logic decoupled from I/O."
      }
    ]
  },

  relatedTopics: ["unit-1-2", "unit-1-3", "unit-2-0", "unit-2-8", "unit-2-9"]
};

export default unit16;
