const catalog = require("../../services/catalog.js");

Page({
  data: {
    query: "",
    mode: "",
    items: [],
    relatedSchools: [],
    relatedMajors: [],
    loading: false,
    error: "",
    page: 1,
    hasMore: false,
    total: 0
  },

  onLoad(options) {
    const q = decodeURIComponent(options.q || "");

    this.searchOptions = {
      ...options,
      q
    };

    this.setData({
      mode: options.mode || "keyword",
      query: options.mode === "score"
        ? options.min + " - " + options.max + " 分"
        : q
    });

    this.refresh();
  },

  async refresh(append = false) {
    if (this.data.loading) return;

    const page = append ? this.data.page + 1 : 1;

    this.setData({
      loading: true,
      error: ""
    });

    try {
      const result = await catalog.search(
        this.searchOptions, page
      );

      this.setData({
        items: append
          ? this.data.items.concat(result.items)
          : result.items,
        page,
        total: result.total,
        hasMore: result.hasMore,
        relatedSchools: [],
        relatedMajors: []
      });

      if (!append && result.items.length === 0 && this.data.mode !== "score") {
        const q = this.searchOptions.q;

        const [schools, majors] = await Promise.all([
          catalog.browse("school", q),
          catalog.browse("major", q)
        ]);

        this.setData({
          relatedSchools: schools.items,
          relatedMajors: majors.items
        });
      }

    } catch (error) {
      console.error("Search:", error);
      this.setData({
        error: "数据读取失败，点击重试"
      });

    } finally {
      this.setData({ loading: false });
    }
  },

  retry() {
    this.refresh();
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.refresh(true);
    }
  },

  loadMore() {
    this.onReachBottom();
  },

  openAdmissionSchool(e) {
    wx.navigateTo({
      url: "/pages/detail/index?type=school&id=" +
        encodeURIComponent(e.currentTarget.dataset.id)
    });
  },

  openDetail(e) {
    const { id, type } = e.currentTarget.dataset;

    wx.navigateTo({
      url: "/pages/detail/index?type=" + type +
        "&id=" + encodeURIComponent(id)
    });
  },

  openBrowse() {
    wx.switchTab({
      url: "/pages/browse/index"
    });
  }
});