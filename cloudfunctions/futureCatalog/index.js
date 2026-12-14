
const cloudbase = require("@cloudbase/node-sdk");

const app = cloudbase.init({
    env: "YOUR_CLOUDBASE_ENV_ID"
});

const db = app.rdb();

function check(result) {
    if (result.error) {
        throw new Error(result.error.message || "Query failed");
    }
    return result.data || [];
}

exports.main = async (event = {}) => {
    const action = event.action || "health";
    const keyword = String(event.keyword || "").trim().slice(0, 50);
    const page = Math.max(1, Math.min(1000, Math.floor(Number(event.page) || 1)));
    const pageSize = Math.min(100, Math.max(1, Math.floor(Number(event.pageSize) || 30)));
    const offset = (page - 1) * pageSize;

    try {
        switch (action) {


            case "getCareers":
            case "getCompanies": {
                const isCareer = action === "getCareers";
                const table = isCareer ? "careers" : "companies";

                const fields = isCareer
                    ? "id,name,english_name,industry,category"
                    : "id,name,english_name,short_name,industry,company_type,headquarters_city";

                let query = db.from(table)
                    .select(fields)
                    .eq("status", "published");

                if (keyword) {
                    query = query.ilike("name", `%${keyword}%`);
                }

                const rows = check(await query
                    .order("name")
                    .order("id")
                    .range(offset, offset + pageSize));

                return {
                    ok: true,
                    data: rows.slice(0, pageSize),
                    page,
                    hasMore: rows.length > pageSize
                };
            }

            case "getCareerDetail":
            case "getCompanyDetail": {
                const id = String(event.id || "");

                if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
                    return { ok: false, message: "无效记录ID" };
                }

                const isCareer = action === "getCareerDetail";
                const table = isCareer ? "careers" : "companies";

                const fields = isCareer
                    ? "id,name,english_name,industry,category,description"
                    : "id,name,english_name,short_name,industry,company_type,headquarters_city,website,description";

                const rows = check(await db.from(table)
                    .select(fields)
                    .eq("id", id)
                    .eq("status", "published")
                    .limit(1));

                return {
                    ok: true,
                    data: rows[0] || null
                };
            }

            case "getCareerInsights": {
                const type = String(event.type || "");
                const id = String(event.id || "");
                const city = String(event.city || "某市");

                const allowedTypes = [
                    "school", "major", "schoolMajor",
                    "career", "company"
                ];

                if (!allowedTypes.includes(type) ||
                    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
                    !["某市", "北京", "广州", "深圳"].includes(city)) {
                    return { ok: false, message: "查询参数无效" };
                }

                let majorId = type === "major" ? id : null;

                if (type === "schoolMajor") {
                    const relations = check(await db
                        .from("school_majors")
                        .select("major_id")
                        .eq("id", id)
                        .limit(1));

                    if (!relations.length) {
                        return {
                            ok: true,
                            data: {
                                careers: [],
                                employment: [],
                                campus: [],
                                social: [],
                                sources: []
                            }
                        };
                    }

                    majorId = relations[0].major_id;
                }

                let careerQuery = null;

                if (majorId) {
                    careerQuery = db.from("major_careers")
                        .select("career_id,description,source_id")
                        .eq("major_id", majorId)
                        .eq("status", "published")
                        .order("id")
                        .limit(100);
                }

                let employmentQuery = null;

                const employmentFields = {
                    school: "school_id",
                    schoolMajor: "school_major_id",
                    career: "career_id",
                    company: "company_id"
                };

                if (employmentFields[type]) {
                    employmentQuery = db
                        .from("employment_records")
                        .select("id,career_id,company_id,graduation_year,education_level,industry,city,destination_type,employee_count,sample_count,share_pct,source_id")
                        .eq(employmentFields[type], id)
                        .eq("status", "published")
                        .order("graduation_year", {ascending:false})
                        .order("id")
                        .limit(100);
                }

                let salaryQuery = null;

                const salaryField = majorId
                    ? "major_id"
                    : type === "career"
                        ? "career_id"
                        : type === "company"
                            ? "company_id"
                            : null;

                if (salaryField) {
                    salaryQuery = db.from("salary_records")
                        .select("id,major_id,career_id,company_id,recruitment_type,city,education_level,experience_min,experience_max,data_year,annual_salary_min_cny,annual_salary_max_cny,annual_salary_avg_cny,annual_salary_median_cny,salary_basis,statistic_type,sample_count,source_id")
                        .eq(salaryField, majorId || id)
                        .eq("city", city)
                        .eq("status", "published")
                        .order("data_year", {ascending:false})
                        .order("id")
                        .limit(200);
                }

                const [cr, er, sr] = await Promise.all([
                    careerQuery || Promise.resolve({data:[]}),
                    employmentQuery || Promise.resolve({data:[]}),
                    salaryQuery || Promise.resolve({data:[]})
                ]);

                const links = check(cr);
                const employment = check(er);
                const salary = check(sr);

                const careerIds = [...new Set([
                    ...links.map(x => x.career_id),
                    ...employment.map(x => x.career_id),
                    ...salary.map(x => x.career_id)
                ].filter(Boolean))];

                const companyIds = [...new Set([
                    ...employment.map(x => x.company_id),
                    ...salary.map(x => x.company_id)
                ].filter(Boolean))];

                const sourceIds = [...new Set([
                    ...links,
                    ...employment,
                    ...salary
                ].map(x => x.source_id).filter(Boolean))];

                const [careerResult, companyResult, sourceResult] =
                    await Promise.all([
                        careerIds.length
                            ? db.from("careers")
                                .select("id,name,industry")
                                .eq("status", "published")
                                .in("id", careerIds)
                            : Promise.resolve({data:[]}),

                        companyIds.length
                            ? db.from("companies")
                                .select("id,name")
                                .eq("status", "published")
                                .in("id", companyIds)
                            : Promise.resolve({data:[]}),

                        sourceIds.length
                            ? db.from("data_sources")
                                .select("id,title,publisher,source_url,published_date")
                                .in("id", sourceIds)
                            : Promise.resolve({data:[]})
                    ]);

                const careerMap = new Map(
                    check(careerResult).map(x => [x.id, x])
                );

                const companyMap = new Map(
                    check(companyResult).map(x => [x.id, x])
                );

                function enrich(row) {
                    return {
                        ...row,
                        careerName: careerMap.get(row.career_id)?.name || "",
                        companyName: companyMap.get(row.company_id)?.name || ""
                    };
                }

                return {
                    ok: true,
                    data: {
                        careers: links
                            .filter(x => careerMap.has(x.career_id))
                            .map(x => ({
                                ...x,
                                name: careerMap.get(x.career_id).name
                            })),
                        employment: employment.map(enrich),
                        campus: salary
                            .filter(x => x.recruitment_type === "campus")
                            .map(enrich),
                        social: salary
                            .filter(x => x.recruitment_type === "social")
                            .map(enrich),
                        sources: check(sourceResult),
                        salaryScope: majorId
                            ? "专业招聘市场参考"
                            : type === "career"
                                ? "职业招聘市场参考"
                                : type === "company"
                                    ? "企业招聘市场参考"
                                    : ""
                    }
                };
            }

            case "health":
                return {
                    ok: true,
                    version: "0.7.0",
                    message: "FutureCatalog is running"
                };

            case "getSchools": {
                const result = await db.from("schools")
                    .select("id,name,short_name,english_name,city,is_985,is_211,website,description")
                    .order("name")
                    .limit(100);

                return {
                    ok: true,
                    data: check(result)
                };
            }

            case "getMajors": {
                let query = db.from("majors")
                    .select("id,name,official_code,category,subcategory,duration_years,degree_type");

                if (keyword) {
                    query = query.ilike("name", `%${keyword}%`);
                }

                const result = await query
                    .order("official_code")
                    .range(offset, offset + pageSize - 1);

                const data = check(result);

                return {
                    ok: true,
                    data,
                    page,
                    pageSize,
                    hasMore: data.length === pageSize
                };
            }

            case "getSchoolDetail": {
                const id = String(event.id || "");

                const [school, relations] = await Promise.all([
                    db.from("schools")
                        .select("id,name,short_name,english_name,city,is_985,is_211,website,description")
                        .eq("id", id)
                        .limit(1),

                    db.from("school_majors")
                        .select("id,major_id,department,campus,program_name,tuition_cny")
                        .eq("school_id", id)
                        .limit(500)
                ]);

                return {
                    ok: true,
                    data: check(school)[0] || null,
                    majors: check(relations)
                };
            }

            case "getMajorDetail": {
                const id = String(event.id || "");

                const [major, relations] = await Promise.all([
                    db.from("majors")
                        .select("id,name,official_code,category,subcategory,duration_years,degree_type,description")
                        .eq("id", id)
                        .limit(1),

                    db.from("school_majors")
                        .select("id,school_id,department,campus,program_name")
                        .eq("major_id", id)
                        .limit(100)
                ]);

                return {
                    ok: true,
                    data: check(major)[0] || null,
                    schools: check(relations)
                };
            }

            case "searchSchoolMajors": {
                const [sr, mr, rr] = await Promise.all([
                    db.from("schools")
                        .select("id,name,short_name")
                        .limit(100),

                    db.from("majors")
                        .select("id,name,official_code,category,subcategory")
                        .limit(1000),

                    db.from("school_majors")
                        .select("id,school_id,major_id,department,program_name")
                        .order("id")
                        .limit(1000)
                ]);

                const schools = new Map(
                    check(sr).map(x => [x.id, x])
                );

                const majors = new Map(
                    check(mr).map(x => [x.id, x])
                );

                const q = keyword.toLowerCase();

                const matched = check(rr).map(row => {
                    const school = schools.get(row.school_id);
                    const major = majors.get(row.major_id);

                    if (!school || !major) return null;

                    return {
                        ...row,
                        schoolName: school.name,
                        majorName: major.name,
                        official_code: major.official_code,
                        category: major.category,
                        searchText: [
                            school.name,
                            school.short_name,
                            major.name,
                            major.category,
                            major.subcategory,
                            major.official_code,
                            row.department,
                            row.program_name
                        ].filter(Boolean).join(" ").toLowerCase()
                    };
                }).filter(Boolean).filter(
                    x => !q || x.searchText.includes(q)
                );

                const data = matched
                    .slice(offset, offset + pageSize)
                    .map(({ searchText, ...row }) => row);

                return {
                    ok: true,
                    data,
                    total: matched.length,
                    page,
                    hasMore: offset + pageSize < matched.length
                };
            }

            case "getSchoolMajorDetail": {
                const id = String(event.id || "");

                const rr = await db.from("school_majors")
                    .select("id,school_id,major_id,department,campus,program_name,tuition_cny,description,source_url")
                    .eq("id", id)
                    .limit(1);

                const relation = check(rr)[0];

                if (!relation) {
                    return { ok: true, data: null };
                }

                const [sr, mr] = await Promise.all([
                    db.from("schools")
                        .select("id,name,english_name,website")
                        .eq("id", relation.school_id)
                        .limit(1),

                    db.from("majors")
                        .select("id,name,official_code,category,subcategory,duration_years,degree_type")
                        .eq("id", relation.major_id)
                        .limit(1)
                ]);

                const school = check(sr)[0];
                const major = check(mr)[0];

                if (!school || !major) {
                    return { ok: true, data: null };
                }

                return {
                    ok: true,
                    data: {
                        ...relation,
                        name: major.name,
                        majorName: major.name,
                        schoolName: school.name,
                        website: school.website,
                        official_code: major.official_code,
                        category: major.category,
                        subcategory: major.subcategory,
                        duration_years: major.duration_years,
                        degree_type: major.degree_type
                    }
                };
            }

            case "getSchoolMajors": {
                const id = String(event.id || "");

                const [rr, mr] = await Promise.all([
                    db.from("school_majors")
                        .select("id,school_id,major_id,department,program_name")
                        .eq("school_id", id)
                        .limit(500),

                    db.from("majors")
                        .select("id,name,official_code,category")
                        .limit(1000)
                ]);

                const majors = new Map(
                    check(mr).map(x => [x.id, x])
                );

                const data = check(rr).map(row => {
                    const major = majors.get(row.major_id);

                    if (!major) return null;

                    return {
                        ...row,
                        name: major.name,
                        official_code: major.official_code,
                        category: major.category
                    };
                }).filter(Boolean).sort(
                    (a, b) => a.official_code.localeCompare(b.official_code)
                );

                return { ok: true, data };
            }

            case "getAdmissionHistory":
            case "searchByScore": {
                const [sr, gr, ar] = await Promise.all([
                    db.from("schools")
                        .select("id,name,short_name,is_985,is_211")
                        .limit(100),

                    db.from("admission_groups")
                        .select("id,school_id,admission_year,group_code,group_name,admission_batch,subject_requirements")
                        .eq("province", "某市")
                        .eq("admission_batch", "本科普通批次")
                        .limit(1000),

                    db.from("admission_scores")
                        .select("group_id,min_score,score_operator,score_display,rank_lower_bound,rank_upper_bound,rank_method,source_reference")
                        .eq("score_type", "投档")
                        .limit(1000)
                ]);

                const schools = new Map(
                    check(sr).map(x => [x.id, x])
                );

                const scores = new Map(
                    check(ar).map(x => [x.group_id, x])
                );

                let rows = check(gr).map(g => {
                    const school = schools.get(g.school_id);
                    const score = scores.get(g.id);

                    if (!school || !score) return null;

                    return {
                        ...g,
                        ...score,
                        schoolName: school.name,
                        is985: school.is_985,
                        is211: school.is_211,
                        isSpecialGroup: /Q/i.test(g.group_code)
                    };
                }).filter(Boolean).filter(
                    x => [2025, 2026].includes(x.admission_year)
                );

                if (action === "getAdmissionHistory") {
                    const schoolId = String(event.id || "");

                    rows = rows.filter(
                        x => x.school_id === schoolId
                    );

                    rows.sort((a, b) =>
                        b.admission_year - a.admission_year ||
                        b.min_score - a.min_score
                    );

                    return {
                        ok: true,
                        data: rows,
                        years: [2025, 2026],
                        scope: "院校专业组投档参考"
                    };
                }

                const min = Number(event.min);
                const max = Number(event.max);

                if (
                    event.min == null ||
                    event.max == null ||
                    event.min === "" ||
                    event.max === "" ||
                    !Number.isInteger(min) ||
                    !Number.isInteger(max) ||
                    min < 0 ||
                    max > 660 ||
                    min > max
                ) {
                    return {
                        ok: false,
                        message: "请输入有效分数区间"
                    };
                }

                rows = rows.filter(x => {
                    if (x.score_operator === ">=") {
                        return max >= x.min_score;
                    }

                    return x.score_operator === "=" &&
                        x.min_score >= min &&
                        x.min_score <= max;
                }).map(x => ({
                    ...x,
                    matchType: x.score_operator === ">="
                        ? "公开区间可能重叠"
                        : "历史分数匹配"
                }));

                rows.sort((a, b) =>
                    b.admission_year - a.admission_year ||
                    b.min_score - a.min_score
                );

                return {
                    ok: true,
                    data: rows.slice(offset, offset + pageSize),
                    total: rows.length,
                    page,
                    hasMore: offset + pageSize < rows.length,
                    scope: "院校专业组投档参考"
                };
            }

            case "getScoreRank": {
                const year = Number(event.year);
                const score = Number(event.score);

                if (
                    ![2025, 2026].includes(year) ||
                    !Number.isInteger(score) ||
                    score < 0 ||
                    score > 660
                ) {
                    return {
                        ok: false,
                        message: "年份或分数无效"
                    };
                }

                const result = await db
                    .from("score_distributions")
                    .select("score,score_operator,candidate_count,cumulative_count,rank_lower_bound,rank_upper_bound")
                    .eq("exam_year", year)
                    .eq("province", "某市")
                    .eq("distribution_type", "普通高考本科")
                    .order("score")
                    .limit(300);

                const rows = check(result);

                let data = rows.find(
                    x => x.score === score
                );

                if (!data) {
                    data = rows.find(
                        x => x.score_operator === ">=" &&
                            score >= x.score
                    );
                }

                return {
                    ok: true,
                    year,
                    requestedScore: score,
                    data: data || null
                };
            }

            default:
                return {
                    ok: false,
                    message: "Unknown action"
                };
        }

    } catch (error) {
        console.error("FutureCatalog:", error);

        return {
            ok: false,
            message: "数据查询失败"
        };
    }
};
