# Data Engineering Pipeline

[Back to README](../README.md)

## 1. Objective

Future Explorer connects educational information
with historical admissions and labor market data.

The data architecture is designed to preserve
relationships, historical versions and source traceability.

## 2. Data Flow

```mermaid
flowchart TD
    A[Source Documents] --> B[Data Extraction]
    B --> C[Normalization]
    C --> D[Entity Mapping]
    D --> E[Validation]
    E --> F[SQL Import]
    F --> G[(PostgreSQL)]
    G --> H[Catalog API]
    G --> I[CMS]
    H --> J[Mini Program]
    I --> K[Change Requests]
    K --> L[Administrative Review]
    L --> G
    G --> M[Logical Export]
    M --> N[Python Validation]
    N --> O[Backup Package]
```

## 3. Data Domains

| Domain | Data |
|---|---|
| Education | Universities and academic majors |
| Academic Catalog | Versioned major classifications |
| Admissions | Programs, groups, quotas and scores |
| Score Distribution | Historical ranking intervals |
| Employment | Industries, employers and destinations |
| Recruitment | Campus and experienced-hire salaries |
| Governance | Sources, change requests and audit records |

## 4. Source Collection

The internal workflow uses structured and
semi-structured source documents.

Source formats include:

- Official academic catalogs
- Admission documents
- PDF tables
- CSV files
- Structured recruitment information

Employment and recruitment data collection
remains an ongoing activity.

Source availability does not automatically
establish accuracy or comparability.

## 5. Normalization

Normalization addresses:

- University and major identifiers
- Academic catalog versions
- Admission years
- Admission batch names
- Program and admission group relationships
- Score threshold operators
- Ranking intervals
- Salary measurement units
- Recruitment types
- Geographic dimensions

Admission groups are modeled separately from
individual academic majors.

Group-level admission scores must not be represented
as confirmed individual-major admission scores.

## 6. Data Modeling

```mermaid
flowchart LR
    S[University] --> SM[University-Major]
    M[Academic Major] --> SM
    M --> MC[Major-Career]
    C[Occupation] --> MC
    SM --> E[Employment Records]
    C --> E
    CO[Company] --> E
    M --> SAL[Salary Records]
    C --> SAL
    CO --> SAL
    SRC[Data Sources] --> E
    SRC --> SAL
```

The database supports many-to-many relationships
between educational and career entities.

Not all possible relationships have been populated.

## 7. Historical Admission Data

Historical admission information preserves:

- Admission year
- Admission group
- Score type
- Exact score or threshold
- Ranking interval
- Source reference

Threshold scores are distinguished from exact scores.

Ranking intervals are derived from score distributions
where matching source data is available.

Historical results are not individual admission predictions.

## 8. Employment and Salary Data

The schema supports:

- Graduation year
- Education level
- Occupation
- Industry
- Employer
- Employment destination
- Recruitment type
- Experience range
- Salary range
- Statistical measurement
- Sample size
- Data source

Salary information is designed around annual
pre-tax compensation.

Campus recruitment and experienced-hire recruitment
are treated as different market observations.

Missing information remains explicitly unavailable.

Synthetic chart examples are not actual labor market data.

## 9. Data Import and Validation

The internal MVP uses controlled SQL imports
for bulk data preparation.

Validation includes:

- Record counts
- Primary key uniqueness
- Required identifiers
- Foreign key relationships
- Year and category consistency
- Source references
- Numeric range checks

CMS editing provides a separate review-based
workflow for individual record changes.

Direct SQL imports do not automatically create
CMS audit records.

## 10. Logical Backup

```mermaid
flowchart LR
    DB[(PostgreSQL)] --> S[Schema Export]
    DB --> C[Constraints and Indexes]
    DB --> F[Functions and Views]
    DB --> SEC[Security Configuration]
    DB --> D[JSON Record Export]

    D --> P[Python Validation]
    P --> SQL[SQL Data Reconstruction]

    S --> B[Private Backup]
    C --> B
    F --> B
    SEC --> B
    SQL --> B
```

The internal migration workflow separates
database structure from record data.

A Python utility was used to validate exported
record counts and identifier uniqueness,
and reconstruct SQL insert statements.

Generated columns are excluded from direct inserts.

The internal backup snapshot contains:

- 19 relational tables
- 3,331 records

Export validation does not establish that a backup
can be restored successfully.

Independent restoration testing remains required.

Private database records and backup files
are excluded from the public repository.

## 11. Automated Database Documentation

The repository includes:

- generate_db_docs.py
- database.md
- data-dictionary.md

Run the documentation generator from the project root:

```bash
python docs/generate_db_docs.py
```

The generator extracts table definitions,
primary keys and foreign key relationships
from the exported SQL files.

It validates table coverage and foreign key parsing.

It is designed for the current SQL export format,
rather than arbitrary PostgreSQL syntax.

## 12. Development Roadmap

- Expand verified source coverage.
- Improve entity mapping completeness.
- Introduce repeatable staging and transformation workflows.
- Automate source freshness and completeness checks.
- Strengthen data quality tests.
- Optimize database queries.
- Complete independent backup restoration.

These items represent planned improvements,
not completed production capabilities.