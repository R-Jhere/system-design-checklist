const unit15 = {
  id: "unit-1-5",
  unitId: "unit-1",
  title: "ER Diagram and Cardinality",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["erd", "er diagram", "cardinality", "entity", "relationship", "primary key", "foreign key", "many to many"],
  syllabusAlignment: [
    "ER diagrams",
    "Relationships",
    "Cardinality and participation constraints"
  ],

  sections: {
    introduction: {
      summary:
        "OOP Class Diagrams design the code running inside your server's memory—but when the server restarts, memory disappears. Real systems persist data permanently in a **database**.\n\nAn **Entity-Relationship (ER) Diagram** is the blueprint for designing relational database tables, keys, and relationships—answering *what records we store*, *which fields uniquely identify them*, and *how many rows connect to each other* (**Cardinality**).",
      learningObjectives: [
        "Distinguish Entities, Weak Entities, Attributes (simple, composite, multivalued, derived), and Relationships.",
        "Read and draw Cardinality ratios (`1:1`, `1:N`, `M:N`) using Crow's Foot / Chen notation.",
        "Understand Participation constraints (Total / Mandatory vs Partial / Optional).",
        "Convert an ER Diagram—especially an `M:N` relationship—into clean normalized SQL tables with Primary and Foreign Keys."
      ]
    },

    prerequisites: [
      {
        topic: "Basic Relational Tables",
        reason: "Knowing that data lives in rows and columns makes Primary Key and Foreign Key mapping clear."
      }
    ],

    whyNeeded: {
      problem:
        "Suppose a student designs a University Course Portal with a single table putting `student_name`, `student_email`, `course_title`, and `instructor_name` all into one giant spreadsheet. When a student enrolls in 5 courses, their name and email are duplicated 5 times! If they change their email in 4 rows and miss row 5, data becomes corrupted; if a brand-new course has zero students yet, you cannot even store that course without inventing a fake student!",
      solution:
        "**ER modeling** prevents duplication and update anomalies by splitting distinct real-world objects (`STUDENT`, `COURSE`, `INSTRUCTOR`) into clean entities, identifying exact **cardinality** (`M:N` between Student and Course), and resolving `M:N` into a clean **junction table** (`ENROLLMENT`)."
    },

    analogy: {
      title: "Passport Records, University IDs, and Course Registration Slips",
      story:
        "Think about three everyday connections at a college:\n\n- **One-to-One (`1:1`):** Each Student has at most one Campus Locker assigned exclusively to them, and each Locker belongs to one Student.\n- **One-to-Many (`1:N`):** One Department employs many Professors, while each Professor belongs to one primary Department.\n- **Many-to-Many (`M:N`):** One Student enrolls in many Courses, and one Course contains many Students. To record a student's grade in a specific course, you need a **Registration Slip** (`ENROLLMENT`) linking that Student ID and that Course ID together!",
      mapping:
        "**Nouns (Student, Course)** = Entities. **Unique ID Number** = Primary Key. **Registration Slip** = Associative/Junction entity resolving `M:N` cardinality into two `1:N` links."
    },

    simpleExplanation:
      "Building an ER Diagram breaks down into four clear concepts:\n\n1. **Entities (The Stored Objects — Rectangles in Chen / Boxes in Crow's Foot):**\n- **Strong Entity:** Exists independently with its own Primary Key (e.g., `STUDENT` identified by `student_id`, `COURSE` identified by `course_id`).\n- **Weak Entity:** Cannot exist alone and has no full key by itself; depends on a parent entity (e.g., `ORDER_ITEM` depends on `ORDER`, or `DEPENDENT` depends on `EMPLOYEE`).\n\n2. **Attributes (Properties of an Entity):**\n- **Key Attribute (Primary Key):** Uniquely identifies every row (`student_id`).\n- **Composite vs Simple:** `full_name` split into `first_name + last_name` (composite) vs `age` (simple).\n- **Multivalued:** Multiple values like `phone_numbers` (in relational tables, move to a separate table!).\n- **Derived:** Computed from other fields (like `age` calculated from `date_of_birth`—usually not stored permanently).\n\n3. **Cardinality (Maximum Number of Links — `1:1`, `1:N`, `M:N`):**\n- **`1:1` (One-to-One):** At most 1 row on A links to 1 row on B (`USER ||--o| PROFILE`).\n- **`1:N` (One-to-Many):** 1 row on A links to 0, 1, or many rows on B (`DEPARTMENT ||--|{ PROFESSOR`). In SQL, put the Foreign Key on the **`N` (Many)** side!\n- **`M:N` (Many-to-Many):** Many rows on A link to many rows on B (`STUDENT` ↔ `COURSE`). In SQL, you *cannot* store an array of Course IDs cleanly inside one Student column—instead, create a **junction table** (`ENROLLMENT` with `(student_id, course_id)` as foreign keys) turning `M:N` into `1:N` + `1:N`!\n\n4. **Participation (Minimum Cardinality — Optional vs Mandatory):**\n- **Total (Mandatory, `|`):** Every entity must participate (every `ORDER_ITEM` *must* belong to an `ORDER`).\n- **Partial (Optional, `o`):** Participation is optional (a `COURSE` might have `0` enrolled students when newly announced).",

    formalDefinition:
      "An **Entity-Relationship (ER) Diagram** (introduced by Peter Chen) is a conceptual database schema model describing persistent data entities, their attributes and primary keys, relationships among entities, **cardinality ratios** (`1:1`, `1:N`, `M:N` defining maximum associations), and **participation constraints** (total/mandatory vs partial/optional defining minimum associations).",

    howItWorks: [
      {
        step: "Step 1 — Identify Strong & Weak Entities",
        detail: "Find the main domain nouns requiring permanent storage (`STUDENT`, `COURSE`, `INSTRUCTOR`, `DEPARTMENT`) and identify any dependent child entities."
      },
      {
        step: "Step 2 — Define Primary Keys & Attributes",
        detail: "Choose an immutable unique Primary Key (`PK`) for each entity (e.g., `student_id`) and separate multivalued fields into child tables."
      },
      {
        step: "Step 3 — Determine Cardinality & Participation",
        detail: "For every pair of connected entities, ask two directional questions: *'One Department has how many Professors (min & max)?'* and *'One Professor belongs to how many Departments (min & max)?'*"
      },
      {
        step: "Step 4 — Resolve M:N Relationships Into Junction Tables",
        detail: "Convert every Many-to-Many (`M:N`) link into an associative entity (`ENROLLMENT`) holding Foreign Keys (`FK`) to both parent tables plus relationship attributes like `enrolled_at` and `grade`."
      }
    ],

    diagrams: [
      {
        title: "University Portal — ER Diagram (Crow's Foot Notation)",
        caption: "Shows 1:1 (Student–Locker), 1:N (Department–Instructor, Instructor–Course), and M:N resolved via ENROLLMENT.",
        walkthrough: "Read the Crow's Foot symbols carefully: || means mandatory exactly-one; o{ means zero-or-many (optional many); |{ means one-or-many (mandatory many); o| means zero-or-one. Notice STUDENT and COURSE connect through ENROLLMENT holding both student_id and course_id Foreign Keys.",
        chart: `erDiagram
    DEPARTMENT ||--|{ INSTRUCTOR : employs
    INSTRUCTOR ||--o{ COURSE : teaches
    STUDENT ||--o| CAMPUS_LOCKER : assigned
    STUDENT ||--o{ ENROLLMENT : registers
    COURSE ||--o{ ENROLLMENT : includes

    DEPARTMENT {
      int dept_id PK
      string dept_name
    }
    INSTRUCTOR {
      int instructor_id PK
      string full_name
      int dept_id FK
    }
    STUDENT {
      int student_id PK
      string email UK
      string full_name
    }
    COURSE {
      int course_id PK
      string code UK
      string title
      int instructor_id FK
    }
    ENROLLMENT {
      int enrollment_id PK
      int student_id FK
      int course_id FK
      string grade
    }
    CAMPUS_LOCKER {
      int locker_id PK
      int student_id FK
    }`
      }
    ],

    practicalExample: {
      scenario:
        "Converting the University ER Diagram into actual relational SQL tables and validating foreign keys cleanly in SQL / Python SQLite.",
      walkthrough:
        "Notice the golden SQL mapping rule:\n- **`1:N` (`DEPARTMENT` → `INSTRUCTOR`):** Put `dept_id FK` on the `INSTRUCTOR` (Many) table.\n- **`M:N` (`STUDENT` ↔ `COURSE`):** Create `ENROLLMENT` with `student_id FK`, `course_id FK`, and `UNIQUE(student_id, course_id)` so a student cannot enroll in the exact same course twice.",
      codeExamples: [
        {
          title: "university_schema.sql — Translating Cardinality to SQL Constraints",
          language: "sql",
          caption: "Each ER cardinality maps directly to `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL`, and `UNIQUE` constraints.",
          code: `CREATE TABLE department (
  dept_id INT PRIMARY KEY,
  dept_name VARCHAR(100) NOT NULL UNIQUE
);

-- 1:N relationship: FK lives on the 'Many' side (instructor)
CREATE TABLE instructor (
  instructor_id INT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  dept_id INT NOT NULL REFERENCES department(dept_id)
);

-- 1:1 optional relationship: UNIQUE FK guarantees at most one locker per student
CREATE TABLE campus_locker (
  locker_id INT PRIMARY KEY,
  student_id INT UNIQUE REFERENCES student(student_id)
);

-- M:N resolved via junction table with composite uniqueness
CREATE TABLE enrollment (
  enrollment_id INT PRIMARY KEY,
  student_id INT NOT NULL REFERENCES student(student_id),
  course_id INT NOT NULL REFERENCES course(course_id),
  grade VARCHAR(4),
  UNIQUE (student_id, course_id)
);`
        }
      ]
    },

    realWorldApplications: [
      {
        context: "E-Commerce Orders & Shopping Carts",
        description: "`CUSTOMER` (`1:N`) `ORDER` (`1:N`) `ORDER_ITEM` (`N:1`) `PRODUCT`—every receipt is literally an `M:N` junction between `ORDER` and `PRODUCT` storing `quantity` and `unit_price_at_purchase`."
      },
      {
        context: "Social Media Followers & Group Chats",
        description: "Self-referencing `M:N` relationship `FOLLOWS(follower_id FK, followee_id FK)` models who follows whom, and `CHAT_MEMBER(chat_id FK, user_id FK)` models group membership."
      }
    ],

    advantages: [
      "Eliminates duplicate data and update/insertion/deletion anomalies before writing SQL.",
      "Clarifies exact foreign key placement (`N` side for `1:N`, junction table for `M:N`).",
      "Serves as a shared contract between backend engineers and database administrators."
    ],

    limitations: [
      "Does not model behavior, methods, or runtime business logic (unlike UML Class/Sequence diagrams).",
      "Strict relational ER normalization sometimes requires controlled **denormalization** at extreme read scale (NoSQL / read replicas)."
    ],

    tradeOffs: [
      "**Composite Primary Key vs Surrogate ID on Junction Tables:** Using `(student_id, course_id)` as the primary key saves an extra integer column; adding a surrogate `enrollment_id` + `UNIQUE(student_id, course_id)` simplifies referencing individual enrollments later."
    ],

    comparisons: [
      {
        title: "ER Diagram vs UML Class Diagram",
        headers: ["Dimension", "ER Diagram", "UML Class Diagram"],
        rows: [
          ["Purpose", "Models persistent database tables, keys & data integrity", "Models in-memory OOP classes, attributes & methods"],
          ["Core Elements", "Entities, Attributes, Primary/Foreign Keys, Relationships", "Classes, Visibility (`+`/`-`), Operations, Interfaces"],
          ["Behavior / Methods", "None (data only)", "Full methods & interfaces"],
          ["Inheritance / Polymorphism", "Rarely used (EER specialization only)", "Core concept (`<|--`, `<|..`)"],
          ["Typical Output", "SQL `CREATE TABLE` schemas", "C++, Python, Java classes"]
        ]
      },
      {
        title: "Cardinality & Participation Cheat Sheet",
        headers: ["Notation (Crow's Foot)", "Meaning", "SQL Table Implementation"],
        rows: [
          ["`A ||--|| B` / `||--o|`", "One-to-One (`1:1`, mandatory or optional)", "Put `UNIQUE` Foreign Key on dependent side (`B`)."],
          ["`A ||--o{ B`", "One-to-Many (`1:N`, B optional)", "Put Foreign Key `a_id` on table `B` (`N` side)."],
          ["`A ||--|{ B`", "One-to-Many (`1:N`, B mandatory >= 1)", "Put `NOT NULL` Foreign Key on table `B` + business check."],
          ["`A }o--o{ B`", "Many-to-Many (`M:N`)", "Create junction table `A_B(a_id FK, b_id FK)`."]
        ]
      }
    ],

    commonMistakes: [
      "Putting the Foreign Key on the **`1`** side instead of the **`N` (Many)** side (e.g., putting `instructor_id` inside `DEPARTMENT` forces a department to have only 1 instructor!).",
      "Leaving an `M:N` relationship unresolved without a junction table when converting to SQL tables.",
      "Storing comma-separated IDs like `course_ids = '101,105,209'` inside one column—this breaks First Normal Form (1NF), foreign keys, and indexing."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What is the difference between a Strong Entity and a Weak Entity in an ER Diagram?",
        hint: "A Strong Entity has its own independent Primary Key (`ORDER`), whereas a Weak Entity cannot be uniquely identified without a parent entity (`ORDER_ITEM`)."
      },
      {
        marks: 5,
        difficulty: "Easy",
        category: "Application",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain `1:1`, `1:N`, and `M:N` cardinality with examples, and describe how each converts into relational SQL tables.",
        hint: "Highlight FK + UNIQUE for 1:1, FK on N-side for 1:N, and junction table with two FKs for M:N."
      },
      {
        marks: 10,
        difficulty: "Medium",
        category: "Diagram",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Design an ER Diagram for a University Course Enrollment System (or E-Commerce Order System). Show entities, primary/foreign keys, cardinality, total vs partial participation, and write the corresponding SQL table definitions.",
        hint: "Model DEPARTMENT, INSTRUCTOR, STUDENT, COURSE, ENROLLMENT, and LOCKER; explain M:N junction conversion and SQL constraints."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Define Cardinality in an ER Diagram.",
          answer:
            "**Cardinality** specifies the maximum number of entity instances on one side of a relationship that can associate with a single instance on the other side (`1:1`, `1:N`, or `M:N`)."
        },
        {
          question: "How is a Many-to-Many (`M:N`) relationship implemented in SQL?",
          answer:
            "An `M:N` relationship is decomposed into two `1:N` relationships using an intermediate **junction (associative) table** containing Foreign Keys referencing both parent tables' Primary Keys."
        }
      ],
      fiveMark: `**ER Diagram Cardinality & Participation:**
1. **One-to-One (\`1:1\`):** One instance of A links to at most one instance of B (e.g., \`Student\` ↔ \`CampusLocker\`). *SQL:* Put a \`UNIQUE\` Foreign Key on one table.
2. **One-to-Many (\`1:N\`):** One A links to many Bs, each B links to one A (e.g., \`Department\` → \`Instructor\`). *SQL:* Place Foreign Key \`dept_id\` on the \`N\` side (\`Instructor\`).
3. **Many-to-Many (\`M:N\`):** Many As link to many Bs (e.g., \`Student\` ↔ \`Course\`). *SQL:* Create a junction table (\`Enrollment(student_id FK, course_id FK)\`).

**Participation Constraints:**
- **Total (Mandatory):** Every instance must participate (every \`OrderItem\` must reference an \`Order\`).
- **Partial (Optional):** Instances may exist with zero links (a newly created \`Course\` may have zero enrolled students yet).`,
      tenMark: `**1. Introduction:**
An **Entity-Relationship (ER) Diagram** models persistent entities, attributes, keys, and relationship rules before generating relational database tables.

**2. Key Components:**
- **Strong Entity:** Independent key (\`STUDENT(student_id PK)\`, \`COURSE(course_id PK)\`).
- **Weak Entity:** Dependent on an owner entity (\`ORDER_ITEM\` depending on \`ORDER\`).
- **Attributes:** Key (\`student_id\`), Simple (\`email\`), Composite (\`first_name + last_name\`), Multivalued (moved to child table), Derived (\`age\`).

**3. Cardinality & Participation Rules:**
- \`DEPARTMENT ||--|{ INSTRUCTOR\` (**\`1:N\`**, total participation on instructor side: every instructor belongs to 1 department; every department has >=1 instructors).
- \`INSTRUCTOR ||--o{ COURSE\` (**\`1:N\`**, partial on course: an instructor may teach 0 or more courses).
- \`STUDENT ||--o| CAMPUS_LOCKER\` (**\`1:1\`**, optional locker assignment).
- \`STUDENT\` ↔ \`COURSE\` (**\`M:N\`**): resolved via \`ENROLLMENT(enrollment_id PK, student_id FK, course_id FK, grade)\`.

**4. SQL Mapping:**
- Place Foreign Keys on the **Many** side for \`1:N\`.
- Add \`UNIQUE\` constraint on Foreign Key for \`1:1\`.
- Use \`ENROLLMENT\` junction table with \`UNIQUE(student_id, course_id)\` for \`M:N\`.

**5. Conclusion:**
Proper ER modeling eliminates data duplication, enforces referential integrity, and prevents update/deletion anomalies.`
    },

    quickRevision: {
      oneMinuteSummary:
        "ER Diagrams blueprint database storage: Strong/Weak Entities, Primary/Foreign Keys, Cardinality (`1:1`, `1:N`, `M:N`), and Participation (Total/Mandatory vs Partial/Optional). In SQL, put the FK on the `N` side for `1:N`, add `UNIQUE` for `1:1`, and create a junction table for `M:N`.",
      keyDefinitions: [
        { term: "Strong vs Weak Entity", definition: "Strong entity has its own PK; Weak entity relies on a parent entity's key." },
        { term: "Cardinality", definition: "Maximum number of links between entities (`1:1`, `1:N`, `M:N`)." },
        { term: "Total vs Partial Participation", definition: "Mandatory minimum of 1 link (Total) vs optional 0 minimum (Partial)." },
        { term: "Junction Table", definition: "Associative table holding two Foreign Keys to convert `M:N` into two `1:N` links." }
      ],
      keyPoints: [
        "Never put the Foreign Key on the `1` side of a `1:N` relationship—it always goes on the `N` side.",
        "Never store comma-separated foreign IDs in one column; use a junction table for `M:N`.",
        "ER Diagrams design persistent data; Class Diagrams design OOP behavior + structure."
      ],
      keyDifferences: [
        "Cardinality vs Participation: Maximum links (`1` or `N`) vs Minimum required links (`0` optional vs `1` mandatory).",
        "ER Diagram vs Class Diagram: Database tables & keys vs In-memory objects & methods."
      ]
    },

    references: [
      {
        title: "The Entity-Relationship Model — Toward a Unified View of Data (1976)",
        publisher: "Peter Pin-Shan Chen (ACM TODS)",
        note: "Original foundational paper introducing Entity-Relationship modeling."
      },
      {
        title: "Database System Concepts",
        publisher: "Silberschatz, Korth, Sudarshan (McGraw-Hill)",
        note: "Standard textbook chapters on ER modeling, cardinality, weak entities, and SQL table reduction."
      }
    ]
  },

  relatedTopics: ["unit-1-3", "unit-1-6", "unit-3-10", "unit-4-0"]
};

export default unit15;
