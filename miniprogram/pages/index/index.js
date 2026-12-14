Page({
  data: {
    keyword: "",
    minScore: "",
    maxScore: ""
  },

  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onMinInput(e) {
    this.setData({ minScore: e.detail.value });
  },

  onMaxInput(e) {
    this.setData({ maxScore: e.detail.value });
  },

  searchKeyword() {
    const keyword = this.data.keyword.trim();

    if (!keyword) {
      wx.showToast({
        title: "请输入关键词",
        icon: "none"
      });
      return;
    }

    wx.navigateTo({
      url: "/pages/results/index?mode=keyword&q=" +
        encodeURIComponent(keyword)
    });
  },

  searchScore() {
    const { minScore, maxScore } = this.data;
    const min = Number(minScore);
    const max = Number(maxScore);

    if (
      !minScore || !maxScore ||
      !Number.isInteger(min) ||
      !Number.isInteger(max) ||
      min < 0 || max > 660 || min > max
    ) {
      wx.showToast({
        title: "请确认分数区间",
        icon: "none"
      });
      return;
    }

    wx.navigateTo({
      url: "/pages/results/index?mode=score&min=" +
        min + "&max=" + max
    });
  }
});