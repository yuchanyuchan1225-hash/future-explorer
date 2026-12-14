function num(value) {
  if (value == null || String(value).trim() === "") return null;

  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function wan(value) {
  return Number((value / 10000).toFixed(2));
}

function prepareRows(rows, type) {
  return (rows || [])
    .filter(r =>
      r.salary_basis === "税前年薪" &&
      r.data_year &&
      r.source_id
    )
    .map(r => {
      const min = num(r.annual_salary_min_cny);
      const max = num(r.annual_salary_max_cny);
      const avg = num(r.annual_salary_avg_cny);
      const median = num(r.annual_salary_median_cny);

      if (min !== null && max !== null && min > max) return null;

      let low = null;
      let high = null;
      let kind = "";
      let valueText = "";

      if (min !== null && max !== null && min <= max) {
        low = min;
        high = max;
        kind = min === max ? "point" : "range";
        valueText = min === max
          ? wan(min) + " 万元"
          : wan(min) + "–" + wan(max) + " 万元";

      } else if (median !== null) {
        low = high = median;
        kind = "point";
        valueText = "中位数 " + wan(median) + " 万元";

      } else if (avg !== null) {
        low = high = avg;
        kind = "point";
        valueText = "平均 " + wan(avg) + " 万元";

      } else if (min !== null && max === null) {
        low = high = min;
        kind = "lower";
        valueText = "下限 " + wan(min) + " 万元";

      } else if (max !== null && min === null) {
        low = high = max;
        kind = "upper";
        valueText = "上限 " + wan(max) + " 万元";
      }

      if (low === null) return null;

      return {
        id: r.id,
        label: type === "campus"
          ? (r.education_level || "学历未注明")
          : (r.experienceText || "年限未注明"),
        low,
        high,
        kind,
        valueText,
        year: r.data_year,
        source: r.sourceTitle || "来源待补充",
        sample: r.sample_count,
        statistic: r.statistic_type || "",
        education: r.education_level || "",
        experienceMin: num(r.experience_min),
        experienceMax: num(r.experience_max)
      };
    })
    .filter(Boolean);
}

function niceMax(value) {
  const target = Math.max(value, 10000);
  const rough = target / 4;
  const power = Math.pow(
    10, Math.floor(Math.log10(rough))
  );

  const ratio = rough / power;
  const step =
    ratio <= 1 ? power :
    ratio <= 2 ? power * 2 :
    ratio <= 5 ? power * 5 : power * 10;

  return step * 4;
}

Component({
  properties: {
    campus: {
      type: Array,
      value: []
    },
    social: {
      type: Array,
      value: []
    },
    city: {
      type: String,
      value: "某市"
    }
  },

  data: {
    campusRows: [],
    socialRows: [],
    ticks: [],
    years: [],
    selectedYear: "",
    selectedYearIndex: 0,
    hasChart: false
  },

  observers: {
    "campus,social,city": function(campus, social, city) {
      this.prepare(campus, social, city);
    }
  },

  methods: {
    prepare(campus, social, city) {
      const matchCity = r => r.city === city;

      const a = prepareRows(
        (campus || []).filter(matchCity), "campus"
      );

      const b = prepareRows(
        (social || []).filter(matchCity), "social"
      );

      const years = [...new Set(
        a.concat(b).map(r => String(r.year))
      )].sort((x, y) => Number(y) - Number(x));

      this._campus = a;
      this._social = b;

      this.setData({
        years,
        selectedYearIndex: 0
      }, () => this.renderYear(years[0] || ""));
    },

    changeYear(e) {
      const index = Number(e.detail.value);

      this.setData({
        selectedYearIndex: index
      });

      this.renderYear(this.data.years[index]);
    },

    renderYear(year) {
      const campus = (this._campus || [])
        .filter(r => String(r.year) === year);

      const social = (this._social || [])
        .filter(r => String(r.year) === year);

      const all = campus.concat(social);

      if (!all.length) {
        this.setData({
          campusRows: [],
          socialRows: [],
          ticks: [],
          hasChart: false
        });
        return;
      }

      const max = niceMax(
        Math.max(...all.map(r => r.high))
      );

      const educationOrder = {
        "本科": 1,
        "硕士": 2,
        "博士": 3
      };

      campus.sort((a, b) =>
        (educationOrder[a.education] || 99) -
        (educationOrder[b.education] || 99)
      );

      social.sort((a, b) =>
        (a.experienceMin ?? a.experienceMax ?? 999) -
        (b.experienceMin ?? b.experienceMax ?? 999)
      );

      function position(r) {
        return {
          ...r,
          left: r.low / max * 100,
          width: (r.high - r.low) / max * 100
        };
      }

      this.setData({
        selectedYear: year,
        campusRows: campus.map(position),
        socialRows: social.map(position),
        ticks: [0,1,2,3,4].map(i => ({
          label: wan(max * i / 4)
        })),
        hasChart: true
      });
    }
  }
});