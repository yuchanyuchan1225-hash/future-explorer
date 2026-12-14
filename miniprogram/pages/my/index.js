const favorites = require("../../services/favorites.js");

Page({
  data: { items: [] },

  onShow() {
    this.refresh();
  },

  refresh() {
    this.setData({ items: favorites.list() });
  },

  openDetail(e) {
    const { type, id } = e.currentTarget.dataset;

    wx.navigateTo({
      url: "/pages/detail/index?type=" + type +
        "&id=" + encodeURIComponent(id)
    });
  },

  remove(e) {
    const { type, id } = e.currentTarget.dataset;

    if (favorites.exists(type, id)) {
      favorites.toggle({ type, id });
    }

    this.refresh();
  }
});