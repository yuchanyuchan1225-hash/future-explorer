const COLORS = [
  "#007895",
  "#89CED2",
  "#397C69",
  "#BD9615",
  "#0646AC",
  "#009568",
  "#B5AB9D",
  "#A09453"
];

function number(value) {
  if (value === null || value === undefined ||
      value === "") return null;

  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function buildBars(rows, field, label) {
  const selected = rows.filter(r =>
    r[field] && number(r.employee_count) !== null
  );

  if (selected.length < 2) return [];

  // 不自动合并同名记录，避免重复统计
  const names = selected.map(r => r[field]);

  if (new Set(names).size !== names.length) return [];

  const items = selected
    .map(r => ({
      name: r[field],
      value: number(r.employee_count)
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  const max = Math.max(...items.map(r => r.value));

  if (max <= 0) return [];

  return items.map(r => ({
    ...r,
    width: r.value / max * 100,
    label
  }));
}

Component({
  properties: {
    records: {
      type: Array,
      value: []
    }
  },

  data: {
    cohorts: [],
    selectedIndex: 0,
    cohortLabel: "",
    industries: [],
    companies: [],
    cities: [],
    hasChart: false,
    showDonut: false
  },

  observers: {
    records(rows) {
      this.prepare(rows || []);
    }
  },

  methods: {
    prepare(rows) {
      const groups = {};

      rows.forEach(r => {
        if (!r.graduation_year ||
            !r.source_id ||
            !r.education_level ||
            !r.destination_type ||
            !(number(r.sample_count) > 0)) return;

        const key = JSON.stringify([
          r.graduation_year,
          r.education_level,
          r.source_id,
          r.sample_count,
          r.destination_type,
          r.school_id || "",
          r.school_major_id || ""
        ]);

        if (!groups[key]) {
          groups[key] = {
            key,
            year: r.graduation_year,
            education: r.education_level,
            sample: r.sample_count,
            source: r.sourceTitle || "",
            rows: []
          };
        }

        groups[key].rows.push({
      ...r,
      company_name: r.company_name || r.companyName || ""
    });
      });

      const cohorts = Object.values(groups)
        .filter(g => {
          const rows = g.rows;

          const industryRows = rows.filter(r =>
            r.industry &&
            !r.company_id &&
            !r.career_id &&
            !r.city &&
            number(r.share_pct) !== null
          );

          const total = industryRows.reduce(
            (sum, r) => sum + number(r.share_pct), 0
          );

          const donut =
            industryRows.length >= 2 &&
            industryRows.length <= 8 &&
            new Set(industryRows.map(r => r.industry)).size
              === industryRows.length &&
            industryRows.every(r =>
              String(r.remarks || "")
                .includes("[完整互斥行业构成]")
            ) &&
            Math.abs(total - 100) <= 0.1;

          const companies = buildBars(
            rows.filter(r =>
              r.company_id && !r.career_id && !r.city
            ),
            "company_name",
            "人"
          );

          const cities = buildBars(
            rows.filter(r =>
              !r.company_id && !r.career_id && !r.industry
            ),
            "city",
            "人"
          );

          return donut ||
            companies.length > 0 ||
            cities.length > 0;
        })
        .sort((a, b) => b.year - a.year)
        .map((g, i) => ({
          ...g,
          label: g.year + "年 · " +
            g.education + " · 样本" +
            g.sample + " · 统计组" + (i + 1)
        }));

      this.setData({
        cohorts,
        selectedIndex: 0
      }, () => this.selectCohort(0));
    },

    changeCohort(e) {
      this.selectCohort(Number(e.detail.value));
    },

    selectCohort(index) {
      const group = this.data.cohorts[index];

      if (!group) {
        this.setData({
          hasChart: false,
          showDonut: false,
          industries: [],
          companies: [],
          cities: []
        });
        return;
      }

      const rows = group.rows;

      // 行业统计：只接受行业级独立记录
      const industryRows = rows.filter(r =>
        r.industry &&
        !r.company_id &&
        !r.career_id &&
        !r.city &&
        number(r.share_pct) !== null
      );

      const industries = industryRows.map((r, i) => ({
        name: r.industry,
        value: number(r.share_pct),
        color: COLORS[i % COLORS.length]
      }));

      const total = industries.reduce(
        (sum, r) => sum + r.value, 0
      );

      const unique = new Set(
        industries.map(r => r.name)
      ).size === industries.length;

      // 只有明确标记为完整、互斥构成的数据才绘制
      const confirmed = industryRows.every(r =>
        String(r.remarks || "")
          .includes("[完整互斥行业构成]")
      );

      const showDonut =
        industries.length >= 2 &&
        industries.length <= 8 &&
        unique &&
        confirmed &&
        Math.abs(total - 100) <= 0.1;

      const companies = buildBars(
        rows.filter(r =>
          r.company_id && !r.career_id && !r.city
        ),
        "company_name",
        "人"
      );

      const cities = buildBars(
        rows.filter(r =>
          !r.company_id && !r.career_id && !r.industry
        ),
        "city",
        "人"
      );

      this.setData({
        selectedIndex: index,
        cohortLabel: group.label,
        sourceTitle: group.source,
        industries: showDonut ? industries : [],
        companies,
        cities,
        showDonut,
        hasChart: showDonut ||
          companies.length > 0 ||
          cities.length > 0
      }, () => {
        if (showDonut) this.drawDonut();
      });
    },

    drawDonut() {
      this.createSelectorQuery()
        .select("#employmentDonut")
        .fields({ node: true, size: true })
        .exec(res => {
          if (!res || !res[0] || !res[0].node) return;

          const { node: canvas, width: w, height: h }
            = res[0];

          if (!w || !h) return;

          const dpr = wx.getWindowInfo().pixelRatio || 1;

          canvas.width = w * dpr;
          canvas.height = h * dpr;

          const ctx = canvas.getContext("2d");

          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, w, h);

          const radius = Math.min(w, h) * 0.34;
          const cx = w / 2;
          const cy = h / 2;
          const total = this.data.industries.reduce(
            (sum, r) => sum + r.value, 0
          );

          let angle = -Math.PI / 2;

          ctx.lineWidth = radius * 0.36;

          this.data.industries.forEach(r => {
            const next = angle +
              r.value / total * Math.PI * 2;

            ctx.beginPath();
            ctx.strokeStyle = r.color;
            ctx.arc(cx, cy, radius, angle, next);
            ctx.stroke();

            angle = next;
          });

          ctx.textAlign = "center";
          ctx.fillStyle = "#526D73";
          ctx.font = "12px sans-serif";
          ctx.fillText("就业行业", cx, cy - 4);

          ctx.fillStyle = "#103D46";
          ctx.font = "bold 16px sans-serif";
          ctx.fillText("构成", cx, cy + 17);
        });
    }
  }
});