# System Architecture

[Back to README](../README.md)

## 1. Architecture Overview

Future Explorer uses a serverless architecture built on
WeChat Mini Program, Tencent CloudBase and PostgreSQL.

The application separates public information retrieval
from authenticated administrative operations.

```mermaid
flowchart TD
    U[Students and Parents] --> MP[WeChat Mini Program]
    E[Editor] --> CMS[Browser CMS]
    A[Administrator] --> CMS

    MP --> CAT[futureCatalog]
    CMS --> AUTH[CloudBase Authentication]
    CMS --> ADM[futureAdmin]
    AUTH --> ADM

    CAT --> DB[(PostgreSQL 17)]
    ADM --> ROLE[Server-side Role Verification]
    ROLE --> READ[Data Management]
    ROLE --> WRITE[Change Requests]
    ROLE --> REVIEW[Review Workflow]

    READ --> DB
    WRITE --> DB
    REVIEW --> DB
    REVIEW --> AUDIT[Audit Logs]
    AUDIT --> DB
```

## 2. Application Layers

| Layer | Responsibility |
|---|---|
| Mini Program | Search, browse, detail pages and favorites |
| Visualization | Admission, employment and salary charts |
| Catalog API | Information retrieval and entity relationships |
| CMS | Administrative data management |
| Admin API | Authentication, authorization and validation |
| Review Workflow | Approval, rejection and transactional updates |
| PostgreSQL | Relational data storage |
| Data Engineering | SQL imports and logical backups |

## 3. Mini Program Architecture

```mermaid
flowchart LR
    HOME[Search] --> RESULT[Search Results]
    BROWSE[Browse] --> DETAIL[Entity Detail]
    RESULT --> DETAIL
    DETAIL --> FAV[Favorites]
    FAV --> DETAIL

    DETAIL --> ADMISSION[Admission History]
    DETAIL --> EMPLOYMENT[Employment Outcomes]
    DETAIL --> SALARY[Salary Information]
    DETAIL --> SOURCE[Data Sources]
```

The application supports four main entity types:

- University
- Academic major
- Occupation
- Company

University-major relationships provide the foundation
for connecting educational programs with career information.

Favorites are stored locally without mandatory user registration.

## 4. Backend Services

### futureCatalog

Responsible for information retrieval:

- University and academic major browsing
- University-major relationships
- Keyword search
- Historical admission score range search
- Admission history and ranking ranges
- Occupation and company information
- Employment and salary information

### futureAdmin

Responsible for administrative operations:

- Authenticated user identification
- Role verification
- Dashboard statistics
- Record browsing
- Database field metadata
- Change request submission
- Administrative approval and rejection

## 5. CMS Review Workflow

```mermaid
flowchart TD
    START[Create or Edit Record] --> VALIDATE[Server-side Validation]
    VALIDATE --> REQUEST[Pending Change Request]
    REQUEST --> ADMIN[Administrator Review]

    ADMIN --> DECISION{Decision}
    DECISION -->|Approve| TX[Database Transaction]
    TX --> UPDATE[Apply Business Data Changes]
    UPDATE --> LOG[Write Audit Record]
    LOG --> APPROVED[Approved]

    DECISION -->|Reject| REJECT[Record Review Comment]
    REJECT --> REJECTED[Rejected]
```

Administrative changes are submitted for review
rather than immediately modifying business records.

The approval function is designed to apply data changes,
update request status and record audit information
within a database transaction.

Bulk SQL imports follow a separate administrative process
and do not automatically generate CMS audit records.

## 6. Data Visualization

The visualization layer uses native Mini Program components
and Canvas 2D.

### Admission Analytics

- Historical admission score ranges
- Ranking intervals
- Year-by-year comparison
- Distinction between exact scores and threshold values

### Employment Analytics

- Industry distribution
- Employer distribution
- Geographic distribution
- Source and sample information

### Salary Analytics

- Campus recruitment salary ranges
- Experienced-hire salary ranges
- Education and experience dimensions
- Geographic comparison
- Shared visualization scales

Employment and salary charts currently include
synthetic demonstration scenarios.

Actual employment and salary data collection is ongoing.

## 7. Data Architecture Principles

- Stable entity identifiers
- Relational rather than duplicated master data
- Historical data preservation
- Source traceability
- Explicit representation of missing information
- Separation of admission groups and academic majors
- Separation of observed salaries and future expectations

## 8. Development Status and Limitations

The internal Mini Program has reached V1.0.1 Beta,
and the CMS has reached V0.4.

The architecture is implemented at MVP level.

Remaining work includes:

- Production publication controls
- Employment and salary data collection
- Query scalability and pagination optimization
- Comprehensive authorization and transaction testing
- Independent environment restoration
- Public portfolio deployment verification

The public repository is a sanitized portfolio edition,
not a production deployment package.