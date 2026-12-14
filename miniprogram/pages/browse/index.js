const catalog = require("../../services/catalog.js");

Page({
  data: {
    categories: ["学校", "专业", "职业", "企业"],
    types: ["school", "major", "career", "company"],
    active: 0,
    keyword: "",
    items: [],
    page: 1,
    hasMore: false,
    loading: false,
    error: ""
  },

  onLoad() {
    this.refresh();
  },

  async refresh(append = false) {
    const token = this.requestToken =
      (this.requestToken || 0) + 1;

    const type = this.data.types[this.data.active];
    const page = append ? this.data.page + 1 : 1;

    this.setData({
      loading: true,
      error: "",
      ...(append ? {} : {
        items: [],
        page: 1,
        hasMore: false
      })
    });

    try {
      const result = await catalog.browse(
        type,
        this.data.keyword,
        page
      );

      if (token !== this.requestToken) return;

      this.setData({
        items: append
          ? this.data.items.concat(result.items)
          : result.items,
        page,
        hasMore: result.hasMore
      });

    } catch (error) {
      if (token !== this.requestToken) return;

      console.error("Browse:", error);

      this.setData({
        error: "数据读取失败，请重试"
      });

    } finally {
      if (token === this.requestToken) {
        this.setData({ loading: false });
      }
    }
  },

  changeCategory(e) {
    clearTimeout(this.searchTimer);

    this.setData({
      active: Number(e.currentTarget.dataset.index),
      keyword: ""
    });

    this.refresh();
  },

  onInput(e) {
    clearTimeout(this.searchTimer);

    this.requestToken =
      (this.requestToken || 0) + 1;

    this.setData({
      keyword: e.detail.value,
      items: [],
      hasMore: false,
      loading: true,
      error: ""
    });

    this.searchTimer = setTimeout(
      () => this.refresh(), 350
    );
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

  onUnload() {
    clearTimeout(this.searchTimer);
    this.requestToken =
      (this.requestToken || 0) + 1;
  },

  openDetail(e) {
    const id = e.currentTarget.dataset.id;
    const type = this.data.types[this.data.active];

    wx.navigateTo({
      url: "/pages/detail/index?type=" + type +
        "&id=" + encodeURIComponent(id)
    });
  }
});