const api = require("./catalog-api.js");

function salaryText(row) {
  function wan(value) {
    return Number((Number(value) / 10000).toFixed(2));
  }

  const min = row.annual_salary_min_cny;
  const max = row.annual_salary_max_cny;
  const avg = row.annual_salary_avg_cny;
  const median = row.annual_salary_median_cny;

  if (min != null && max != null) {
    return wan(min) + "–" + wan(max) + "万元";
  }

  if (median != null) {
    return "中位数 " + wan(median) + "万元";
  }

  if (avg != null) {
    return "平均 " + wan(avg) + "万元";
  }

  if (min != null) {
    return "下限 " + wan(min) + "万元";
  }

  if (max != null) {
    return "上限 " + wan(max) + "万元";
  }

  return "整理中";
}

function experienceText(row) {
  const min = row.experience_min;
  const max = row.experience_max;

  if (min != null && max != null) {
    return Number(min) === Number(max)
      ? min + "年"
      : min + "–" + max + "年";
  }

  if (min != null) return min + "年以上";
  if (max != null) return max + "年以内";

  return "年限未注明";
}

async function get(type, id, city = "某市") {
  const res = await api.call("getCareerInsights", {
    type, id, city
  });

  const data = res.data || {};

  const sources = new Map(
    (data.sources || []).map(row => [row.id, row])
  );

  function enrich(row) {
    const source = sources.get(row.source_id);

    return {
      ...row,
      sourceTitle: source ? source.title : "",
      sourcePublisher: source ? source.publisher : "",
      sourceUrl: source ? source.source_url : "",
      sampleText: row.sample_count != null
        ? "样本 " + row.sample_count
        : "样本数未注明"
    };
  }

  function salary(row) {
    return {
      ...enrich(row),
      salaryText: salaryText(row),
      experienceText: experienceText(row)
    };
  }

  return {
    careers: (data.careers || []).map(enrich),
    employment: (data.employment || []).map(enrich),
    campus: (data.campus || []).map(salary),
    social: (data.social || []).map(salary),
    sources: data.sources || [],
    salaryScope: data.salaryScope || ""
  };
}

module.exports = { get };