<script>
export default {
  onLaunch: function () {
    console.log('App Launch - 百姓数码')
    // 启动时检查更新
    this.checkUpdate()
  },
  onShow: function () {
    console.log('App Show')
  },
  onHide: function () {
    console.log('App Hide')
  },
  methods: {
    checkUpdate() {
      // #ifdef MP-WEIXIN
      const updateManager = uni.getUpdateManager()
      updateManager.onCheckForUpdate(function (res) {
        console.log('检查更新结果:', res.hasUpdate)
      })
      updateManager.onUpdateReady(function () {
        uni.showModal({
          title: '更新提示',
          content: '新版本已经准备好，是否重启应用？',
          success: function (res) {
            if (res.confirm) {
              updateManager.applyUpdate()
            }
          }
        })
      })
      // #endif
    }
  }
}
</script>

<style lang="scss">
/* 全局样式 */
@import './uni.scss';

page {
  background-color: #000000;
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
  font-size: 28rpx;
  line-height: 1.5;
  height: 100%;
}

view, text, image, scroll-view, swiper, swiper-item {
  box-sizing: border-box;
}

/* 通用工具类 */
.flex { display: flex; }
.flex-center { display: flex; align-items: center; justify-content: center; }
.flex-between { display: flex; align-items: center; justify-content: space-between; }
.flex-column { display: flex; flex-direction: column; }

/* 主题色变量 */
:root {
  --primary-color: #4ade80;
  --accent-color: #ff6b35;
  --bg-color: #000000;
  --bg-card: #0d2e2e;
  --text-primary: #ffffff;
  --text-secondary: #999999;
  --border-color: #1a1a1a;
}
</style>
