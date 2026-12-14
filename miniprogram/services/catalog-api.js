const ENV = "YOUR_CLOUDBASE_ENV_ID";

async function call(action, params = {}) {
  const res = await wx.cloud.callFunction({
    name: "futureCatalog",
    config: { env: ENV },
    data: { ...params, action }
  });

  const result = res.result;

  if (!result || !result.ok) {
    throw new Error(
      result && result.message
        ? result.message
        : "数据读取失败"
    );
  }

  return result;
}

module.exports = { call };