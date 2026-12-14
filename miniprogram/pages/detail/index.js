const admission = require("../../services/admission.js");
const outcomes = require("../../services/outcomes.js");
const catalog = require("../../services/catalog.js");
const favorites = require("../../services/favorites.js");

Page({
  data: {
    item: null,
    insights: {
      careers: [],
      employment: [],
      campus: [],
      social: [],
      sources: [],
      salaryScope: ""
    },
    insightsLoading: false,
    insightsError: false,
    admissionHistory: [],
    expandedYear: null,
    majorListExpanded: false,
    admissionLoading: false,
    admissionError: false,
    type: "",
    saved: false,
    loading: true,
    error: "",
    city: "某市",
    cities: ["某市", "北京", "广州", "深圳"],
    years: [2025, 2026],
    education: ["本科", "硕士", "博士"],
    experience: ["3年", "5年", "10年"]
  },

  onLoad(options) {
    this.options = options;
    this.loadDetail();
  },

  async loadDetail() {
    const options = this.options;
    const type = options.type || "school";
    const id = decodeURIComponent(options.id || "");

    this.setData({
      type,
      loading: true,
      error: ""
    });

    try {
      const item = await catalog.getDetail(type, id);

      this.setData({
        item,
        saved: item
          ? favorites.exists(type, item.id)
          : false
      });

      if (item) {
        this.loadOutcomes();
        if (type === "school" || type === "schoolMajor") {
          this.loadAdmission(
            type === "school" ? item.id : item.school_id
          );
        }
        wx.setNavigationBarTitle({
          title: item.name || item.majorName || "详情"
        });
      }

    } catch (error) {
      console.error("Detail:", error);
      this.setData({
        error: "数据读取失败，请重试"
      });

    } finally {
      this.setData({ loading: false });
    }
  },

  openSchoolMajor(e) {
    wx.navigateTo({
      url: "/pages/detail/index?type=schoolMajor&id=" +
        encodeURIComponent(e.currentTarget.dataset.id)
    });
  },

  async loadAdmission(schoolId) {
    this.setData({
      admissionLoading: true,
      admissionError: false
    });

    try {
      const history = await admission.history(schoolId);

      this.setData({
        admissionHistory: history
      });

    } catch (error) {
      console.error("Admission:", error);
      this.setData({ admissionError: true });

    } finally {
      this.setData({ admissionLoading: false });
    }
  },

  retryAdmission() {
    const { item, type } = this.data;
    if (!item) return;

    this.loadAdmission(
      type === "school" ? item.id : item.school_id
    );
  },

  openSchool(e) {
    wx.navigateTo({
      url: "/pages/detail/index?type=school&id=" +
        encodeURIComponent(e.currentTarget.dataset.id)
    });
  },

  toggleAdmissionYear(e) {
    const year = Number(e.currentTarget.dataset.year);
    this.setData({
      expandedYear:
        this.data.expandedYear === year ? null : year
    });
  },

  toggleMajorList() {
    this.setData({
      majorListExpanded: !this.data.majorListExpanded
    });
  },

  async loadOutcomes() {
    const { item, type, city } = this.data;

    if (!item) return;

    const token = this.outcomeToken =
      (this.outcomeToken || 0) + 1;

    this.setData({
      insightsLoading: true,
      insightsError: false,
      insights: {
        careers: [],
        employment: [],
        campus: [],
        social: [],
        sources: [],
        salaryScope: ""
      }
    });

    try {
      const insights = await outcomes.get(
        type, item.id, city
      );

      if (token !== this.outcomeToken) return;

      this.setData({ insights });

    } catch (error) {
      if (token !== this.outcomeToken) return;

      console.error("Outcomes:", error);
      this.setData({ insightsError: true });

    } finally {
      if (token === this.outcomeToken) {
        this.setData({ insightsLoading: false });
      }
    }
  },

  retryOutcomes() {
    this.loadOutcomes();
  },

  openCareer(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;

    wx.navigateTo({
      url: "/pages/detail/index?type=career&id=" +
        encodeURIComponent(id)
    });
  },

  openCompany(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;

    wx.navigateTo({
      url: "/pages/detail/index?type=company&id=" +
        encodeURIComponent(id)
    });
  },

  copySource(e) {
    const url = e.currentTarget.dataset.url;

    if (url) {
      wx.setClipboardData({ data: url });
    }
  },

  onUnload() {
    this.outcomeToken =
      (this.outcomeToken || 0) + 1;
  },

  changeCity(e) {
    const city = e.currentTarget.dataset.city;

    if (city === this.data.city) return;

    this.setData({ city });
    this.loadOutcomes();
  },
  toggleFavorite() {
    const { item, type } = this.data;
    if (!item) return;

    const saved = favorites.toggle({
      id: item.id,
      type,
      name: item.name || item.majorName || "未命名",
      subtitle: item.schoolName || item.english || ""
    });

    this.setData({ saved });

    wx.showToast({
      title: saved ? "已收藏" : "已取消收藏",
      icon: "none"
    });
  },

  copyWebsite() {
    const item = this.data.item;

    if (item && item.website) {
      wx.setClipboardData({
        data: item.website
      });
    }
  }
});