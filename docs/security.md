# Security and Data Governance

[Back to README](../README.md)

## 1. Security Architecture

The system separates catalog retrieval from authenticated
administrative operations.

```mermaid
flowchart TD
    U[CMS User] --> AUTH[CloudBase Authentication]
    AUTH --> API[futureAdmin]
    API --> ID[Server-side Identity Verification]
    ID --> ROLE{Authorized Role}

    ROLE -->|Editor| EDIT[Read and Submit Changes]
    ROLE -->|Administrator| ADMIN[Read, Submit and Review]
    ROLE -->|Unauthorized| DENY[Access Denied]

    EDIT --> REQ[Change Requests]
    ADMIN --> REVIEW[Review Transaction]
    REQ --> REVIEW
    REVIEW --> DB[(Business Records)]
    REVIEW --> LOG[(Audit Logs)]
```

## 2. Role-Based Access Control

| Operation | Editor | Administrator |
|---|---|---|
| Browse business records | Allowed | Allowed |
| Submit new records | Allowed | Allowed |
| Submit record updates | Allowed | Allowed |
| Approve changes | Denied | Allowed |
| Reject changes | Denied | Allowed |
| Access user management records | Denied | Allowed |
| Access audit records | Denied | Allowed |

Roles are verified on the server using authenticated
identity and the CMS user registry.

Client-provided role values are not trusted.

## 3. Database Security

The internal database contains 19 relational tables.

Row-Level Security (RLS) is enabled on all 19 tables
in the internal environment.

Administrative database operations are mediated
through server-side functions.

Privileged service roles require separate controls
because they may bypass RLS.

RLS alone is not considered sufficient authorization.

## 4. Change Request Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Approved
    Pending --> Rejected
    Pending --> Cancelled
    Approved --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

Change requests preserve:

- Target table
- Target record identifier
- Requested operation
- Previous record snapshot
- Proposed values
- Submitter identity
- Submission timestamp
- Reviewer identity
- Review timestamp
- Review comment

Cancellation is currently an administrative database
operation rather than a complete CMS user feature.

## 5. Transactional Review

The review function is designed to:

1. Verify administrative authorization.
2. Lock the pending change request.
3. Validate the target table and requested operation.
4. Check the previous record snapshot for conflicts.
5. Apply approved changes.
6. Record audit information.
7. Update the review status.

Approved changes are processed within a database
transaction to reduce partial-update risks.

## 6. Auditability

Audit records include:

- Actor identifier
- Operation
- Target table
- Target record
- Previous values
- Updated values
- Timestamp

Direct administrative SQL imports follow a separate
process and do not automatically create CMS audit records.

## 7. Public Repository Sanitization

The portfolio edition excludes:

- Production credentials
- Production environment identifiers
- Real application identifiers
- Private database records
- CMS user identities
- Production database backups
- Embedded font resources
- Actual university master records

Synthetic university records replace real institutions.

Deployment-specific security configuration is excluded
and must be reconstructed before independent deployment.

## 8. Internal Validation

The internal beta has undergone initial functional tests:

| Test | Result |
|---|---|
| Administrator authentication | Passed |
| Editor authentication | Passed |
| Editor business record access | Passed |
| Editor access to restricted tables | Denied |
| Unauthorized review operation | Denied |
| Client-side role spoofing attempt | Denied |
| Change request submission | Passed |
| Rejection workflow | Passed |
| Approved record insertion | Passed |
| Administrative actions through catalog API | Denied |

These are initial functional checks, not a comprehensive
security audit or penetration test.

## 9. Remaining Security Work

- Enforce publication status across catalog endpoints.
- Verify all database grants and function permissions.
- Reconstruct RLS and access controls for new environments.
- Complete update approval and conflict testing.
- Verify dependency security.
- Implement production monitoring and rate controls.
- Complete independent deployment and restoration tests.

The public repository must not be deployed with
unrestricted database permissions.

It is a technical portfolio snapshot, not a
production-ready deployment package.