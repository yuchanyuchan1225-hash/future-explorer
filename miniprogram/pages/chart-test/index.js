const base = {
  graduation_year: 2026,
  education_level: "本科",
  source_id: "test-source",
  sourceTitle: "本地模拟数据",
  sample_count: 100,
  destination_type: "就业",
  school_id: "test-school"
};

const employment = [
  ...[
    ["信息技术", 35],
    ["金融服务", 25],
    ["先进制造", 20],
    ["教育科研", 12],
    ["其他行业", 8]
  ].map((r, i) => ({
    ...base,
    id: "industry-" + i,
    industry: r[0],
    employee_count: r[1],
    share_pct: r[1],
    remarks: "[完整互斥行业构成]"
  })),

  ...[
    ["模拟企业A", 25],
    ["模拟企业B", 18],
    ["模拟企业C", 12],
    ["模拟长名称企业D科技研发中心", 5]
  ].map((r, i) => ({
    ...base,
    id: "company-" + i,
    company_id: "company-" + i,
    companyName: r[0],
    employee_count: r[1]
  })),

  ...[
    ["某市", 45],
    ["北京", 25],
    ["深圳", 20],
    ["广州", 10]
  ].map((r, i) => ({
    ...base,
    id: "city-" + i,
    city: r[0],
    employee_count: r[1]
  }))
];

const salaryBase = {
  salary_basis: "税前年薪",
  source_id: "test-salary",
  sourceTitle: "本地模拟数据",
  data_year: 2026,
  sample_count: 100
};

const campus = [
  {
    ...salaryBase,
    id: "c1",
    city: "某市",
    education_level: "本科",
    annual_salary_min_cny: 120000,
    annual_salary_max_cny: 200000
  },
  {
    ...salaryBase,
    id: "c2",
    city: "某市",
    education_level: "硕士",
    annual_salary_min_cny: 180000,
    annual_salary_max_cny: 300000
  },
  {
    ...salaryBase,
    id: "c3",
    city: "某市",
    education_level: "博士",
    annual_salary_median_cny: 350000
  },
  {
    ...salaryBase,
    id: "c4",
    city: "北京",
    education_level: "本科",
    annual_salary_min_cny: 140000,
    annual_salary_max_cny: 240000
  },
  {
    ...salaryBase,
    id: "c5",
    city: "某市",
    data_year: 2025,
    education_level: "本科",
    annual_salary_avg_cny: 160000
  }
];

const social = [
  {
    ...salaryBase,
    id: "s1",
    city: "某市",
    experience_min: 3,
    experience_max: 3,
    experienceText: "3年",
    annual_salary_min_cny: 200000,
    annual_salary_max_cny: 320000
  },
  {
    ...salaryBase,
    id: "s2",
    city: "某市",
    experience_min: 5,
    experience_max: 5,
    experienceText: "5年",
    annual_salary_min_cny: 280000,
    annual_salary_max_cny: 450000
  },
  {
    ...salaryBase,
    id: "s3",
    city: "某市",
    experience_min: 10,
    experience_max: 10,
    experienceText: "10年",
    annual_salary_min_cny: 400000,
    annual_salary_max_cny: 650000
  },
  {
    ...salaryBase,
    id: "s4",
    city: "某市",
    experience_min: 5,
    experienceText: "5年以上",
    annual_salary_min_cny: 300000
  },
  {
    ...salaryBase,
    id: "s5",
    city: "某市",
    experience_max: 3,
    experienceText: "3年以内",
    annual_salary_max_cny: 280000
  }
];

Page({
  data: {
    city: "某市",
    cities: ["某市", "北京", "广州", "深圳"],
    employment,
    campus,
    social,
    empty: false
  },

  changeCity(e) {
    this.setData({
      city: e.currentTarget.dataset.city
    });
  },

  toggleEmpty() {
    const empty = !this.data.empty;

    this.setData({
      empty,
      employment: empty ? [] : employment,
      campus: empty ? [] : campus,
      social: empty ? [] : social
    });
  }
});