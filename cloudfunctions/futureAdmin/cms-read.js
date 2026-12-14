const TABLES = {
  schools: "name",
  majors: "name",
  school_majors: "program_name",
  major_catalog_versions: "name",
  admission_programs: "program_name",
  admission_program_majors: "direction_name",
  admission_groups: "group_code",
  admission_quotas: "official_program_name",
  admission_scores: "score_display",
  score_distributions: "province",
  careers: "name",
  companies: "name",
  major_careers: "description",
  employment_records: "industry",
  salary_records: "city",
  data_sources: "title",
  cms_users: "display_name",
  cms_audit_logs: "table_name",
  cms_change_requests: "table_name"
};

const ADMIN_ONLY = new Set([
  "cms_users",
  "cms_audit_logs",
  "cms_change_requests"
]);

function check(result) {
  if (result.error) {
    throw new Error("Database query failed");
  }
  return result.data || [];
}

async function handle(db, event, user) {
  const action = event.action;

  if (action === "dashboard") {
    const tables = [
      "schools",
      "majors",
      "school_majors",
      "admission_groups",
      "admission_scores",
      "employment_records",
      "salary_records",
      "careers",
      "companies",
      "data_sources"
    ];

    const counts = await Promise.all(
      tables.map(async table => {
        const r = await db.from(table)
          .select("id", {
            count: "exact",
            head: true
          });

        if (r.error) {
          return [table, null];
        }

        return [table, r.count ?? null];
      })
    );

    return {
      ok: true,
      counts: Object.fromEntries(counts)
    };
  }

  if (action === "list") {
    const table = String(event.table || "");

    if (!Object.hasOwn(TABLES, table)) {
      return {ok:false, code:"INVALID_TABLE"};
    }

    if (
      ADMIN_ONLY.has(table) &&
      user.role !== "admin"
    ) {
      return {ok:false, code:"FORBIDDEN"};
    }

    const page = Math.max(
      1, Math.min(10000,
      Math.floor(Number(event.page) || 1))
    );

    const pageSize = Math.max(
      1, Math.min(100,
      Math.floor(Number(event.pageSize) || 30))
    );

    const offset = (page - 1) * pageSize;

    const keyword = String(event.keyword || "")
      .trim().slice(0, 80);

    let q = db.from(table)
      .select("*", {count:"exact"});

    if (keyword) {
      q = q.ilike(
        TABLES[table],
        "%" + keyword + "%"
      );
    }

    if (table === "salary_records") {
      if (
        ["campus","social"]
          .includes(event.recruitmentType)
      ) {
        q = q.eq(
          "recruitment_type",
          event.recruitmentType
        );
      }
    }

    if (
      event.status &&
      [
        "schools","majors","school_majors",
        "admission_programs","admission_groups",
        "admission_quotas","admission_scores",
        "score_distributions","careers",
        "companies","major_careers",
        "employment_records","salary_records"
      ].includes(table) &&
      ["draft","published","archived"]
        .includes(event.status)
    ) {
      q = q.eq("status", event.status);
    }

    const r = await q
      .order("id", {ascending:true})
      .range(offset, offset + pageSize - 1);

    const rows = check(r);

    return {
      ok:true,
      table,
      page,
      pageSize,
      total:r.count ?? null,
      rows
    };
  }

  return {
    ok:false,
    code:"UNKNOWN_ACTION"
  };
}

module.exports = {handle};
