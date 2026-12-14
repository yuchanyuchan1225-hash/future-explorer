const api = require("./catalog-api.js");
const admission = require("./admission.js");

let schoolCache = null;

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function mapSchool(row) {
  return {
    ...row,
    shortName: row.short_name || row.name,
    english: row.english_name || "",
    type: row.is_985
      ? "985 / 211"
      : row.is_211 ? "211" : ""
  };
}

function mapMajor(row) {
  return {
    ...row,
    shortName: row.name.slice(0, 2),
    english: row.official_code || "",
    type: row.category || ""
  };
}

function mapEntity(row, type) {
  return {
    ...row,
    shortName: row.short_name || row.name,
    english: row.english_name || "",
    type: type === "career"
      ? row.category || row.industry || ""
      : row.company_type || row.industry || ""
  };
}
async function schools() {
  if (schoolCache) return schoolCache;

  const res = await api.call("getSchools");
  schoolCache = res.data.map(mapSchool);

  return schoolCache;
}

async function browse(type, keyword = "", page = 1) {
  const q = normalize(keyword);

  if (type === "school") {
    const data = await schools();

    return {
      items: data.filter(item =>
        normalize([
          item.name,
          item.shortName,
          item.english
        ].join(" ")).includes(q)
      ),
      hasMore: false
    };
  }

  if (type === "major") {
    const res = await api.call("getMajors", {
      keyword,
      page,
      pageSize: 30
    });

    return {
      items: res.data.map(mapMajor),
      hasMore: res.hasMore
    };
  }

  if (type === "career" || type === "company") {
    const res = await api.call(
      type === "career" ? "getCareers" : "getCompanies",
      { keyword, page, pageSize: 30 }
    );

    return {
      items: res.data.map(row => mapEntity(row, type)),
      hasMore: res.hasMore
    };
  }

  return { items: [], hasMore: false };
}

async function search(options, page = 1) {
  if (options.mode === "score") {
    return admission.search(
      options.min, options.max, page
    );
  }

  const res = await api.call("searchSchoolMajors", {
    keyword: options.q || "",
    page,
    pageSize: 30
  });

  return {
    items: res.data,
    hasMore: res.hasMore,
    total: res.total
  };
}

async function getDetail(type, id) {
  if (type === "career" || type === "company") {
    const res = await api.call(
      type === "career"
        ? "getCareerDetail"
        : "getCompanyDetail",
      { id }
    );

    return res.data
      ? mapEntity(res.data, type)
      : null;
  }

  if (type === "schoolMajor") {
    const res = await api.call(
      "getSchoolMajorDetail", { id }
    );
    return res.data;
  }
  if (type === "school") {
    const [res, relations] = await Promise.all([
      api.call("getSchoolDetail", { id }),
      api.call("getSchoolMajors", { id })
    ]);

    if (!res.data) return null;

    return {
      ...mapSchool(res.data),
      relationCount: relations.data.length,
      schoolMajors: relations.data
    };
  }

  if (type === "major") {
    const res = await api.call("getMajorDetail", { id });

    if (!res.data) return null;

    const allSchools = await schools();

    const relatedSchools = res.schools
      .map(row => allSchools.find(
        school => school.id === row.school_id
      ))
      .filter(Boolean);

    return {
      ...mapMajor(res.data),
      relationCount: relatedSchools.length,
      relatedSchools
    };
  }

  return null;
}

module.exports = { browse, getDetail, search };