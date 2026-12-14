const api = require("./catalog-api.js");

function formatRow(row) {
  const lower = row.rank_lower_bound;
  const upper = row.rank_upper_bound;

  return {
    ...row,
    displayScore: row.score_operator === ">="
      ? "≥" + row.min_score
      : String(row.min_score),
    displayRank: lower != null && upper != null
      ? lower + "–" + upper
      : "整理中",
    rankLabel: row.score_operator === ">="
      ? "公开区间对应位次"
      : "同分位次区间",
    groupLabel: row.isSpecialGroup
      ? "Q组"
      : "普通组"
  };
}

async function search(min, max, page = 1) {
  const res = await api.call("searchByScore", {
    min: Number(min),
    max: Number(max),
    page,
    pageSize: 30
  });

  return {
    items: res.data.map(formatRow),
    total: res.total,
    hasMore: res.hasMore
  };
}

async function history(id) {
  const res = await api.call(
    "getAdmissionHistory", { id }
  );

  const rows = res.data.map(formatRow);

  return (res.years || [2025, 2026]).slice().sort((a, b) => b - a).map(year => {
    const items = rows.filter(
      x => x.admission_year === year
    );

    const exact = items.filter(
      x => x.score_operator === "="
    ).map(x => x.min_score);

    const hasRange = items.some(
      x => x.score_operator === ">="
    );

    let summary = "整理中";

    if (exact.length) {
      const min = Math.min(...exact);
      const max = Math.max(...exact);

      summary = min === max
        ? String(min)
        : min + "–" + max;
    }

    if (hasRange) {
      summary = exact.length
        ? summary + " / ≥580"
        : "≥580";
    }

    return {
      year,
      items,
      summary,
      count: items.length
    };
  });
}

module.exports = { search, history };