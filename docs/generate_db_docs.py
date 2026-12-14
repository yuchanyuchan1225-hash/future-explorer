from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
DB = ROOT / "database"
DOCS = ROOT / "docs"

schema = (DB / "01_schema.sql").read_text(
    encoding="utf-8-sig"
)
constraints = (DB / "02_constraints.sql").read_text(
    encoding="utf-8-sig"
)

tables = {}

table_pattern = re.compile(
    r'CREATE TABLE public\."?(\w+)"?\s*'
    r'\((.*?)\n\);',
    re.S | re.I
)

for match in table_pattern.finditer(schema):
    name, body = match.groups()
    columns = []

    for line in body.splitlines():
        line = line.strip().rstrip(",")

        if not line:
            continue

        m = re.match(r'^"?(\w+)"?\s+(.+)$', line)

        if not m:
            raise ValueError(f"Unparsed column: {name}: {line}")

        col, definition = m.groups()

        dtype = re.split(
            r'\s+(?:DEFAULT|NOT NULL|NULL|GENERATED|CHECK|COLLATE)\b',
            definition,
            maxsplit=1,
            flags=re.I
        )[0].strip()

        columns.append({
            "name": col,
            "type": dtype,
            "required": bool(
                re.search(r'\bNOT NULL\b', definition, re.I)
            ),
            "definition": definition,
            "pk": False,
            "fk": False,
            "reference": ""
        })

    tables[name] = columns

pk_pattern = re.compile(
    r'ALTER TABLE(?: ONLY)? public\."?(\w+)"?\s+'
    r'ADD CONSTRAINT\s+"?\w+"?\s+'
    r'PRIMARY KEY\s*\(([^)]+)\)',
    re.I
)

for table, keys in pk_pattern.findall(constraints):
    names = [k.strip().strip('"') for k in keys.split(",")]

    for col in tables[table]:
        if col["name"] in names:
            col["pk"] = True
            col["required"] = True

fk_pattern = re.compile(
    r'ALTER TABLE(?: ONLY)? public\."?(\w+)"?\s+'
    r'ADD CONSTRAINT\s+"?(\w+)"?\s+'
    r'FOREIGN KEY\s*\(([^)]+)\)\s+'
    r'REFERENCES\s+(?:public\.)?"?(\w+)"?\s*'
    r'\(([^)]+)\)',
    re.I
)

relationships = []

for child, constraint, keys, parent, refs in (
    fk_pattern.findall(constraints)
):
    child_keys = [
        k.strip().strip('"') for k in keys.split(",")
    ]

    parent_keys = [
        k.strip().strip('"') for k in refs.split(",")
    ]

    if len(child_keys) != len(parent_keys):
        raise ValueError(f"Invalid FK: {constraint}")

    required = True

    for key, ref in zip(child_keys, parent_keys):
        col = next(
            c for c in tables[child] if c["name"] == key
        )

        col["fk"] = True
        col["reference"] = f"{parent}.{ref}"

        if not col["required"]:
            required = False

    relationships.append({
        "parent": parent,
        "child": child,
        "keys": child_keys,
        "required": required,
        "constraint": constraint
    })

expected_tables = 19

if len(tables) != expected_tables:
    raise ValueError(
        f"Expected {expected_tables} tables, "
        f"found {len(tables)}"
    )

expected_fk = len(re.findall(
    r'\bFOREIGN KEY\s*\(',
    constraints,
    re.I
))

if len(relationships) != expected_fk:
    raise ValueError(
        f"FK parsing incomplete: "
        f"{len(relationships)}/{expected_fk}"
    )

modules = {
    "Education Master Data": [
        "schools",
        "majors",
        "major_catalog_versions",
        "school_majors"
    ],
    "Admission Analytics": [
        "admission_programs",
        "admission_program_majors",
        "admission_groups",
        "admission_quotas",
        "admission_scores",
        "score_distributions"
    ],
    "Career and Labor Market": [
        "careers",
        "companies",
        "major_careers",
        "employment_records",
        "salary_records"
    ],
    "Source Management": [
        "data_sources"
    ],
    "CMS and Data Governance": [
        "cms_users",
        "cms_change_requests",
        "cms_audit_logs"
    ]
}

classified = [
    table
    for names in modules.values()
    for table in names
]

if set(classified) != set(tables):
    raise ValueError("Module classification mismatch")

column_count = sum(len(cols) for cols in tables.values())

pk_count = sum(
    col["pk"]
    for cols in tables.values()
    for col in cols
)

def mermaid_type(dtype):
    dtype = re.sub(r'[^a-zA-Z0-9_]', '_', dtype)
    return dtype.strip("_") or "unknown"

def make_er(selected):
    lines = ["```mermaid", "erDiagram"]

    for name in selected:
        lines.append(f"    {name} {{")

        for col in tables[name]:
            if not (col["pk"] or col["fk"]):
                continue

            keys = []

            if col["pk"]:
                keys.append("PK")

            if col["fk"]:
                keys.append("FK")

            suffix = " " + ",".join(keys) if keys else ""

            lines.append(
                f'        {mermaid_type(col["type"])} '
                f'{col["name"]}{suffix}'
            )

        lines.append("    }")

    for rel in relationships:
        if (
            rel["parent"] not in selected
            or rel["child"] not in selected
        ):
            continue

        parent_side = "||" if rel["required"] else "o|"
        label = "_".join(rel["keys"])

        lines.append(
            f'    {rel["parent"]} {parent_side}..o{{ '
            f'{rel["child"]} : "{label}"'
        )

    lines.append("```")
    return "\n".join(lines)

overview = [
    "# Database Architecture",
    "",
    "[Back to README](../README.md)",
    "",
    "## Overview",
    "",
    "PostgreSQL relational database for education,",
    "admission, employment and career information.",
    "",
    "This documentation is generated from exported SQL definitions.",
    "",
    "| Metric | Count |",
    "|---|---:|",
    f"| Tables | {len(tables)} |",
    f"| Columns | {column_count} |",
    f"| Primary key columns | {pk_count} |",
    f"| Foreign key constraints | {len(relationships)} |",
    "",
    "## Business Modules",
    ""
]

for module, names in modules.items():
    overview.append(f"### {module}")
    overview.append("")

    for name in names:
        overview.append(
            f"- `{name}`: {len(tables[name])} columns"
        )

    overview.append("")

overview += [
    "## Complete Entity Relationship Diagram",
    "",
    "The diagram displays primary and foreign key fields.",
    "Relationships are derived from foreign key constraints.",
    "Child-side maximum cardinality is simplified to many;",
    "unique constraints are not used to infer one-to-one relationships.",
    "",
    make_er(list(tables)),
    "",
    "## Module Diagrams",
    ""
]

for module, names in modules.items():
    overview += [
        f"### {module}",
        "",
        make_er(names),
        ""
    ]

overview += [
    "## Data Dictionary",
    "",
    "[Complete field definitions](data-dictionary.md)",
    "",
    "## Scope",
    "",
    "This document describes the exported schema snapshot.",
    "It does not certify production data quality, security,",
    "query performance or independent deployment readiness."
]

dictionary = [
    "# Data Dictionary",
    "",
    "[Database Architecture](database.md)",
    "",
    "Generated from PostgreSQL schema and constraints.",
    ""
]

for module, names in modules.items():
    dictionary += [f"## {module}", ""]

    for name in names:
        dictionary += [
            f"### {name}",
            "",
            "| Field | Type | Required | Key | Reference |",
            "|---|---|---|---|---|"
        ]

        for col in tables[name]:
            keys = []

            if col["pk"]:
                keys.append("PK")

            if col["fk"]:
                keys.append("FK")

            dictionary.append(
                f'| `{col["name"]}` '
                f'| {col["type"]} '
                f'| {"Yes" if col["required"] else "No"} '
                f'| {", ".join(keys) or "-"} '
                f'| {col["reference"] or "-"} |'
            )

        dictionary.append("")

DOCS.mkdir(exist_ok=True)

(DOCS / "database.md").write_text(
    "\n".join(overview),
    encoding="utf-8"
)

(DOCS / "data-dictionary.md").write_text(
    "\n".join(dictionary),
    encoding="utf-8"
)

print("=== DATABASE DOCUMENTATION ===")
print(f"Tables: {len(tables)}")
print(f"Columns: {column_count}")
print(f"Primary key columns: {pk_count}")
print(f"Foreign key constraints: {len(relationships)}")
print()

for name in tables:
    print(f"PASS: {name} ({len(tables[name])} columns)")

print()
print("CREATED: docs/database.md")
print("CREATED: docs/data-dictionary.md")
print("VALIDATION: PASS")