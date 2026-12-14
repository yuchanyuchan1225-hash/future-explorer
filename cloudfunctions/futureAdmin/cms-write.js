const TABLES = new Set([
  "schools",
  "majors",
  "school_majors",
  "major_catalog_versions",
  "admission_programs",
  "admission_program_majors",
  "admission_groups",
  "admission_quotas",
  "admission_scores",
  "score_distributions",
  "careers",
  "companies",
  "major_careers",
  "employment_records",
  "salary_records",
  "data_sources"
]);

const PROTECTED = new Set([
  "id",
  "status",
  "created_at",
  "updated_at",
  "imported_at"
]);

const OPTIONS = {
  schools: "name",
  majors: "name",
  careers: "name",
  companies: "name",
  data_sources: "title",
  admission_programs: "program_name",
  admission_groups: "group_code"
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(code, message) {
  return {ok:false, code, message};
}

function check(result) {
  if (result.error) {
    console.error("CMS DB:", result.error.message);
    throw new Error("Database operation failed");
  }
  return result.data || [];
}

async function getSchema(db, table) {
  const result = await db.from("cms_field_schema")
    .select("*")
    .eq("table_name", table)
    .order("ordinal_position", {ascending:true})
    .limit(100);

  const fields = check(result);

  if (!fields.length) {
    throw new Error("Schema unavailable");
  }

  return fields.map(f => ({
    ...f,
    editable:
      !PROTECTED.has(f.column_name) &&
      f.is_generated !== "ALWAYS"
  }));
}

function convert(value, field) {
  const type = field.data_type;

  if (value === null || value === "") {
    if (field.is_nullable === "NO") {
      throw new Error(field.column_name + ": required");
    }
    return null;
  }

  if (type === "boolean") {
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;
    throw new Error(field.column_name + ": invalid boolean");
  }

  if (["integer","bigint","smallint","numeric",
       "real","double precision"].includes(type)) {
    if (!["number","string"].includes(typeof value) ||
        String(value).trim() === "") {
      throw new Error(field.column_name + ": invalid number");
    }

    const n = Number(value);

    if (!Number.isFinite(n)) {
      throw new Error(field.column_name + ": invalid number");
    }

    if (["integer","bigint","smallint"].includes(type) &&
        !Number.isSafeInteger(n)) {
      throw new Error(field.column_name + ": integer required");
    }

    return n;
  }

  if (typeof value !== "string") {
    throw new Error(field.column_name + ": invalid text");
  }

  if (type === "uuid" && !UUID.test(value)) {
    throw new Error(field.column_name + ": invalid UUID");
  }

  if (type === "date" &&
      !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(field.column_name + ": invalid date");
  }

  if (value.length > 50000) {
    throw new Error(field.column_name + ": too long");
  }

  return value;
}

async function handle(db, event, user) {
  if (!["admin","editor"].includes(user.role)) {
    return fail("FORBIDDEN","没有操作权限");
  }

  const action = event.action;
  const table = String(event.table || "");

  if (!TABLES.has(table)) {
    return fail("INVALID_TABLE","不允许操作该数据表");
  }

  if (action === "schema") {
    const fields = await getSchema(db, table);
    return {ok:true,table,fields};
  }

  if (action === "options") {
    if (!Object.hasOwn(OPTIONS,table)) {
      return fail("INVALID_TABLE","不支持该关联查询");
    }

    const label = OPTIONS[table];

    const keyword = String(event.keyword || "")
      .trim().slice(0,80);

    let q = db.from(table).select("id," + label);

    if (keyword) {
      q = q.ilike(label,"%" + keyword + "%");
    }

    const result = await q
      .order(label,{ascending:true})
      .limit(50);

    return {
      ok:true,
      options:check(result).map(r => ({
        value:r.id,
        label:r[label]
      }))
    };
  }

  if (action === "submitChange") {
    const operation = event.operation;

    if (!["insert","update"].includes(operation)) {
      return fail("INVALID_OPERATION","不支持该操作");
    }

    const input = event.data;

    if (!input || typeof input !== "object" ||
        Array.isArray(input)) {
      return fail("INVALID_DATA","数据格式错误");
    }

    if (JSON.stringify(input).length > 200000) {
      return fail("DATA_TOO_LARGE","提交内容过大");
    }

    const fields = await getSchema(db,table);

    const allowed = new Map(
      fields.filter(f=>f.editable)
        .map(f=>[f.column_name,f])
    );

    const proposed = Object.create(null);

    try {
      for (const [key,value] of Object.entries(input)) {
        if (!allowed.has(key)) {
          throw new Error("Forbidden field: " + key);
        }
        proposed[key] = convert(value,allowed.get(key));
      }

      if (!Object.keys(proposed).length) {
        throw new Error("没有提交字段");
      }

      if (operation === "insert") {
        for (const f of allowed.values()) {
          if (f.is_nullable === "NO" &&
              f.column_default === null &&
              !Object.hasOwn(proposed,f.column_name)) {
            throw new Error(f.column_name + ": required");
          }
        }
      }
    } catch(error) {
      return fail("VALIDATION_ERROR",error.message);
    }

    let before = null;
    let recordId = null;

    if (operation === "update") {
      recordId = String(event.recordId || "");

      if (!UUID.test(recordId)) {
        return fail("INVALID_ID","记录ID无效");
      }

      const result = await db.from(table)
        .select("*")
        .eq("id",recordId)
        .limit(1);

      before = check(result)[0];

      if (!before) {
        return fail("NOT_FOUND","原始记录不存在");
      }
    }

    const request = {
      table_name:table,
      record_id:recordId,
      operation,
      before_data:before,
      proposed_data:proposed,
      status:"pending",
      submitted_by:user.id,
      submitted_at:new Date().toISOString()
    };

    const result = await db
      .from("cms_change_requests")
      .insert(request);

    check(result);

    return {
      ok:true,
      status:"pending",
      message:"修改申请已提交"
    };
  }

  return fail("UNKNOWN_ACTION","未知操作");
}

module.exports = {handle};
