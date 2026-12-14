const KEY = "future_explorer_favorites";

function list() {
  const value = wx.getStorageSync(KEY);
  return Array.isArray(value) ? value : [];
}

function exists(type, id) {
  return list().some(x => x.type === type && x.id === id);
}

function toggle(item) {
  const items = list();
  const index = items.findIndex(x =>
    x.type === item.type && x.id === item.id
  );

  if (index >= 0) {
    items.splice(index, 1);
  } else {
    items.unshift(item);
  }

  wx.setStorageSync(KEY, items);
  return index < 0;
}

module.exports = { list, exists, toggle };