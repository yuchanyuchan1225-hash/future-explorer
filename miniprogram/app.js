
App({
  globalData: {
    appName: "未来志",
    version: "1.0.0",
    env: "YOUR_CLOUDBASE_ENV_ID",
    cloudReady: false,
    defaultCity: "某市"
  },

  onLaunch() {
    if (wx.cloud && this.globalData.env) {
      try {
        wx.cloud.init({
          env: this.globalData.env,
          traceUser: false
        });
        this.globalData.cloudReady = true;
      } catch (error) {
        console.warn("CloudBase initialization:", error);
      }
    }
  }
});
