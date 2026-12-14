# Database Architecture

[Back to README](../README.md)

## Overview

PostgreSQL relational database for education,
admission, employment and career information.

This documentation is generated from exported SQL definitions.

| Metric | Count |
|---|---:|
| Tables | 19 |
| Columns | 283 |
| Primary key columns | 19 |
| Foreign key constraints | 27 |

## Business Modules

### Education Master Data

- `schools`: 16 columns
- `majors`: 26 columns
- `major_catalog_versions`: 19 columns
- `school_majors`: 12 columns

### Admission Analytics

- `admission_programs`: 16 columns
- `admission_program_majors`: 9 columns
- `admission_groups`: 17 columns
- `admission_quotas`: 16 columns
- `admission_scores`: 26 columns
- `score_distributions`: 15 columns

### Career and Labor Market

- `careers`: 10 columns
- `companies`: 13 columns
- `major_careers`: 8 columns
- `employment_records`: 18 columns
- `salary_records`: 22 columns

### Source Management

- `data_sources`: 11 columns

### CMS and Data Governance

- `cms_users`: 7 columns
- `cms_change_requests`: 14 columns
- `cms_audit_logs`: 8 columns

## Complete Entity Relationship Diagram

The diagram displays primary and foreign key fields.
Relationships are derived from foreign key constraints.
Child-side maximum cardinality is simplified to many;
unique constraints are not used to infer one-to-one relationships.

```mermaid
erDiagram
    admission_groups {
        uuid id PK
        uuid school_id FK
    }
    admission_program_majors {
        uuid id PK
        uuid program_id FK
        uuid major_id FK
    }
    admission_programs {
        uuid id PK
        uuid school_id FK
    }
    admission_quotas {
        uuid id PK
        uuid group_id FK
        uuid program_id FK
    }
    admission_scores {
        uuid id PK
        uuid group_id FK
    }
    careers {
        uuid id PK
        uuid source_id FK
    }
    cms_audit_logs {
        uuid id PK
        uuid actor_id FK
    }
    cms_change_requests {
        uuid id PK
        uuid submitted_by FK
        uuid reviewed_by FK
    }
    cms_users {
        uuid id PK
    }
    companies {
        uuid id PK
        uuid source_id FK
    }
    data_sources {
        uuid id PK
    }
    employment_records {
        uuid id PK
        uuid school_id FK
        uuid school_major_id FK
        uuid career_id FK
        uuid company_id FK
        uuid source_id FK
    }
    major_careers {
        uuid id PK
        uuid major_id FK
        uuid career_id FK
        uuid source_id FK
    }
    major_catalog_versions {
        uuid id PK
        uuid major_id FK
    }
    majors {
        uuid id PK
    }
    salary_records {
        uuid id PK
        uuid major_id FK
        uuid career_id FK
        uuid company_id FK
        uuid source_id FK
    }
    school_majors {
        uuid id PK
        uuid school_id FK
        uuid major_id FK
    }
    schools {
        uuid id PK
    }
    score_distributions {
        uuid id PK
    }
    schools ||..o{ admission_groups : "school_id"
    majors ||..o{ admission_program_majors : "major_id"
    admission_programs ||..o{ admission_program_majors : "program_id"
    schools ||..o{ admission_programs : "school_id"
    admission_groups ||..o{ admission_quotas : "group_id"
    admission_programs o|..o{ admission_quotas : "program_id"
    admission_groups ||..o{ admission_scores : "group_id"
    data_sources o|..o{ careers : "source_id"
    cms_users ||..o{ cms_audit_logs : "actor_id"
    cms_users o|..o{ cms_change_requests : "reviewed_by"
    cms_users ||..o{ cms_change_requests : "submitted_by"
    data_sources o|..o{ companies : "source_id"
    careers o|..o{ employment_records : "career_id"
    companies o|..o{ employment_records : "company_id"
    schools o|..o{ employment_records : "school_id"
    school_majors o|..o{ employment_records : "school_major_id"
    data_sources ||..o{ employment_records : "source_id"
    careers ||..o{ major_careers : "career_id"
    majors ||..o{ major_careers : "major_id"
    data_sources o|..o{ major_careers : "source_id"
    majors ||..o{ major_catalog_versions : "major_id"
    careers o|..o{ salary_records : "career_id"
    companies o|..o{ salary_records : "company_id"
    majors o|..o{ salary_records : "major_id"
    data_sources ||..o{ salary_records : "source_id"
    majors ||..o{ school_majors : "major_id"
    schools ||..o{ school_majors : "school_id"
```

## Module Diagrams

### Education Master Data

```mermaid
erDiagram
    schools {
        uuid id PK
    }
    majors {
        uuid id PK
    }
    major_catalog_versions {
        uuid id PK
        uuid major_id FK
    }
    school_majors {
        uuid id PK
        uuid school_id FK
        uuid major_id FK
    }
    majors ||..o{ major_catalog_versions : "major_id"
    majors ||..o{ school_majors : "major_id"
    schools ||..o{ school_majors : "school_id"
```

### Admission Analytics

```mermaid
erDiagram
    admission_programs {
        uuid id PK
        uuid school_id FK
    }
    admission_program_majors {
        uuid id PK
        uuid program_id FK
        uuid major_id FK
    }
    admission_groups {
        uuid id PK
        uuid school_id FK
    }
    admission_quotas {
        uuid id PK
        uuid group_id FK
        uuid program_id FK
    }
    admission_scores {
        uuid id PK
        uuid group_id FK
    }
    score_distributions {
        uuid id PK
    }
    admission_programs ||..o{ admission_program_majors : "program_id"
    admission_groups ||..o{ admission_quotas : "group_id"
    admission_programs o|..o{ admission_quotas : "program_id"
    admission_groups ||..o{ admission_scores : "group_id"
```

### Career and Labor Market

```mermaid
erDiagram
    careers {
        uuid id PK
        uuid source_id FK
    }
    companies {
        uuid id PK
        uuid source_id FK
    }
    major_careers {
        uuid id PK
        uuid major_id FK
        uuid career_id FK
        uuid source_id FK
    }
    employment_records {
        uuid id PK
        uuid school_id FK
        uuid school_major_id FK
        uuid career_id FK
        uuid company_id FK
        uuid source_id FK
    }
    salary_records {
        uuid id PK
        uuid major_id FK
        uuid career_id FK
        uuid company_id FK
        uuid source_id FK
    }
    careers o|..o{ employment_records : "career_id"
    companies o|..o{ employment_records : "company_id"
    careers ||..o{ major_careers : "career_id"
    careers o|..o{ salary_records : "career_id"
    companies o|..o{ salary_records : "company_id"
```

### Source Management

```mermaid
erDiagram
    data_sources {
        uuid id PK
    }
```

### CMS and Data Governance

```mermaid
erDiagram
    cms_users {
        uuid id PK
    }
    cms_change_requests {
        uuid id PK
        uuid submitted_by FK
        uuid reviewed_by FK
    }
    cms_audit_logs {
        uuid id PK
        uuid actor_id FK
    }
    cms_users ||..o{ cms_audit_logs : "actor_id"
    cms_users o|..o{ cms_change_requests : "reviewed_by"
    cms_users ||..o{ cms_change_requests : "submitted_by"
```

## Data Dictionary

[Complete field definitions](data-dictionary.md)

## Scope

This document describes the exported schema snapshot.
It does not certify production data quality, security,
query performance or independent deployment readiness.