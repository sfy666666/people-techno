<template>
  <view class="charge-page">
    <!-- 状态栏占位 -->
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

    <!-- 顶部导航 -->
    <view class="nav-bar">
      <view class="nav-back" @tap="goBack">
        <text>‹</text>
      </view>
      <view class="nav-title">{{ categoryTitle }}</view>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 充电表现 -->
    <view class="panel">
      <view class="panel-title">充电表现</view>

      <view class="sub-block">
        <view class="sub-tabs">
          <view
            v-for="tab in chargeTabs"
            :key="tab.id"
            class="sub-tab"
            :class="{ active: currentChargeTab === tab.id }"
            @tap="onChargeTabTap(tab.id)"
          >
            <text>{{ tab.name }}</text>
          </view>
        </view>

        <view v-if="filteredChargeList.length > 0" class="rank-list-mini">
          <view
            v-for="(item, index) in filteredChargeList"
            :key="item.id + '_' + currentChargeTab"
            class="rank-item"
            @tap="goPhoneDetail(item)"
          >
            <view class="rank-pos">
              <view class="rank-badge" :class="{ top3: index < 3 }">{{ index + 1 }}</view>
            </view>
            <view class="rank-info">
              <view class="rank-name">{{ item.name }}</view>
              <view class="rank-spec">{{ item.spec }}</view>
            </view>
            <view class="rank-value">
              <text class="value-num">{{ getChargeValue(item) }}</text>
              <text class="value-unit">{{ getChargeUnit(item) }}</text>
            </view>
          </view>
        </view>
        <view v-else class="empty-mini">
          <text>暂无数据</text>
        </view>
      </view>

      <view class="sub-block">
        <view class="sub-tabs">
          <view
            v-for="tab in quickTabs"
            :key="tab.id"
            class="sub-tab"
            :class="{ active: currentQuickTab === tab.id }"
            @tap="onQuickTabTap(tab.id)"
          >
            <text>{{ tab.name }}</text>
          </view>
        </view>

        <view v-if="filteredQuickList.length > 0" class="rank-list-mini">
          <view
            v-for="(item, index) in filteredQuickList"
            :key="item.id + '_' + currentQuickTab + '_q'"
            class="rank-item"
            @tap="goPhoneDetail(item)"
          >
            <view class="rank-pos">
              <view class="rank-badge" :class="{ top3: index < 3 }">{{ index + 1 }}</view>
            </view>
            <view class="rank-info">
              <view class="rank-name">{{ item.name }}</view>
              <view class="rank-spec">{{ item.spec }}</view>
            </view>
            <view class="rank-value">
              <text class="value-num">{{ getQuickValue(item) }}</text>
              <text class="value-unit">{{ getQuickUnit(item) }}</text>
            </view>
          </view>
        </view>
        <view v-else class="empty-mini">
          <text>暂无数据</text>
        </view>
      </view>
    </view>

    <!-- 手机屏幕 -->
    <view class="panel">
      <view class="panel-title">手机屏幕</view>

      <view class="sub-block">
        <view class="sub-tabs">
          <view
            v-for="tab in screenTabs"
            :key="tab.id"
            class="sub-tab"
            :class="{ active: currentScreenTab === tab.id }"
            @tap="onScreenTabTap(tab.id)"
          >
            <text>{{ tab.name }}</text>
          </view>
        </view>

        <view v-if="filteredScreenList.length > 0" class="rank-list-mini">
          <view
            v-for="(item, index) in filteredScreenList"
            :key="item.id + '_' + currentScreenTab"
            class="rank-item"
            @tap="goPhoneDetail(item)"
          >
            <view class="rank-pos">
              <view class="rank-badge" :class="{ top3: index < 3 }">{{ index + 1 }}</view>
            </view>
            <view class="rank-info">
              <view class="rank-name">{{ item.name }}</view>
              <view class="rank-spec">{{ item.spec }}</view>
            </view>
            <view class="rank-value">
              <text class="value-num">{{ getScreenValue(item) }}</text>
              <text class="value-unit">{{ getScreenUnit(item) }}</text>
            </view>
          </view>
        </view>
        <view v-else class="empty-mini">
          <text>暂无数据</text>
        </view>
      </view>
    </view>

    <view class="footer-brand">小白测评</view>
    <view class="footer-sub">S.white</view>
  </view>
</template>

<script>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '../../utils/request.js'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const categoryTitle = ref('充电 屏幕')

    // 充电表现 - 两个子项
    const chargeTabs = [
      { id: 'drainToOn', name: '电量耗尽→充满开机时长' },
      { id: 'chargeTime', name: '充电时长' },
    ]
    // 快速回电（按无线充电功率）
    const quickTabs = [
      { id: 'wireless', name: '无线快充' },
      { id: 'wired', name: '有线快充' },
    ]
    // 屏幕 - 单面板：屏幕亮度
    const screenTabs = [
      { id: 'brightness', name: '屏幕亮度' },
      { id: 'refresh', name: '刷新率' },
      { id: 'resolution', name: '分辨率' },
    ]

    const currentChargeTab = ref('drainToOn')
    const currentQuickTab = ref('wireless')
    const currentScreenTab = ref('brightness')

    const chargeList = ref([]) // 综合充电能力榜
    const screenList = ref([]) // 屏幕榜

    onLoad((options) => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) { console.warn(e) }
      if (options && options.title) categoryTitle.value = decodeURIComponent(options.title)
      loadAll()
    })

    const loadAll = async () => {
      uni.showLoading({ title: '加载中...', mask: true })
      try {
        const [charge, screen] = await Promise.all([
          api.getChargeRank().catch(() => []),
          api.getScreenRank().catch(() => []),
        ])
        chargeList.value = Array.isArray(charge) ? charge : []
        screenList.value = Array.isArray(screen) ? screen : []
      } catch (err) {
        console.error('加载数据失败:', err)
      } finally {
        uni.hideLoading()
      }
    }

    // 第一项：电量耗尽→充满开机时长 = 用 totalW（综合充电能力）模拟：功率越大、时长越短
    //   直接用 totalW 数值作为时长参考指标（充电越快/功率越大，时长越短）—— 显示反转后的相对等级
    const filteredChargeList = computed(() => {
      // 统一以总功率展示；前 50 条
      return chargeList.value
        .filter(item => item.totalW != null && item.totalW > 0)
        .slice(0, 50)
    })

    const getChargeValue = (item) => item.totalW
    const getChargeUnit = () => 'W'

    // 快速回电：根据当前 tab 取 wiredW / wirelessW
    const filteredQuickList = computed(() => {
      const key = currentQuickTab.value === 'wireless' ? 'wirelessW' : 'wiredW'
      return chargeList.value
        .filter(item => item[key] != null && item[key] > 0)
        .slice(0, 50)
    })

    const getQuickValue = (item) => currentQuickTab.value === 'wireless' ? item.wirelessW : item.wiredW
    const getQuickUnit = () => 'W'

    // 屏幕：根据当前 tab 显示对应字段
    const filteredScreenList = computed(() => {
      if (currentScreenTab.value === 'brightness') {
        return screenList.value.filter(item => item.peakBrightness != null).slice(0, 50)
      }
      if (currentScreenTab.value === 'refresh') {
        return screenList.value.filter(item => item.refreshRate && /Hz/i.test(item.refreshRate)).slice(0, 50)
      }
      if (currentScreenTab.value === 'resolution') {
        return screenList.value.filter(item => item.resolution && /\d+\s*[x×]/i.test(item.resolution)).slice(0, 50)
      }
      return []
    })

    const getScreenValue = (item) => {
      if (currentScreenTab.value === 'brightness') return item.peakBrightness
      if (currentScreenTab.value === 'refresh') {
        const m = item.refreshRate && item.refreshRate.match(/(\d+)/)
        return m ? m[1] : ''
      }
      if (currentScreenTab.value === 'resolution') return item.resolution || ''
      return ''
    }
    const getScreenUnit = () => currentScreenTab.value === 'brightness' ? 'nits'
      : currentScreenTab.value === 'refresh' ? 'Hz' : ''

    const onChargeTabTap = (id) => { currentChargeTab.value = id }
    const onQuickTabTap = (id) => { currentQuickTab.value = id }
    const onScreenTabTap = (id) => { currentScreenTab.value = id }

    const goPhoneDetail = (item) => {
      uni.navigateTo({
        url: `/pages/phone/detail?id=${item.id}&name=${encodeURIComponent(item.name)}&brand=${encodeURIComponent(item.brand || '')}`
      })
    }

    const goBack = () => {
      const pages = getCurrentPages()
      if (pages.length > 1) {
        uni.navigateBack()
      } else {
        uni.switchTab({ url: '/pages/index/index' })
      }
    }

    return {
      statusBarHeight,
      categoryTitle,
      chargeTabs, quickTabs, screenTabs,
      currentChargeTab, currentQuickTab, currentScreenTab,
      filteredChargeList, filteredQuickList, filteredScreenList,
      onChargeTabTap, onQuickTabTap, onScreenTabTap,
      getChargeValue, getChargeUnit, getQuickValue, getQuickUnit,
      getScreenValue, getScreenUnit,
      goPhoneDetail, goBack,
    }
  },
}
</script>

<style lang="scss" scoped>
.charge-page {
  min-height: 100vh;
  background-color: #000000;
  padding-bottom: 60rpx;
}

.status-bar {
  width: 100%;
  background-color: #000000;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background-color: #000000;
  border-bottom: 1rpx solid #1a1a1a;

  .nav-back {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 50rpx;
    color: #ffffff;
  }

  .nav-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #ffffff;
  }

  .nav-placeholder {
    width: 60rpx;
  }
}

.panel {
  margin: 30rpx;
  padding: 30rpx;
  background-color: #0a0a0a;
  border-radius: 20rpx;
  border: 1rpx solid #1a1a1a;
}

.panel-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 30rpx;
}

.sub-block {
  margin-bottom: 30rpx;

  &:last-child { margin-bottom: 0; }
}

.sub-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
  flex-wrap: wrap;
}

.sub-tab {
  padding: 14rpx 24rpx;
  background-color: #1a1a1a;
  border-radius: 30rpx;
  font-size: 24rpx;
  color: #888888;
  border: 1rpx solid #2a2a2a;

  &.active {
    background-color: rgba(74, 222, 128, 0.15);
    border-color: #4ade80;
    color: #4ade80;
  }
}

.rank-list-mini {
  background-color: #050505;
  border-radius: 12rpx;
  overflow: hidden;
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  border-bottom: 1rpx solid #1a1a1a;

  &:active { background-color: #1a1a1a; }
  &:last-child { border-bottom: none; }
}

.rank-pos {
  width: 70rpx;
  display: flex;
  justify-content: center;
}

.rank-badge {
  width: 40rpx;
  height: 40rpx;
  border-radius: 20rpx;
  background-color: #2a2a2a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  font-weight: 600;
  color: #888888;

  &.top3 {
    background: linear-gradient(135deg, #ffd700, #ffb800);
    color: #000000;
  }
}

.rank-info {
  flex: 1;
  min-width: 0;
  margin-left: 16rpx;
}

.rank-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-spec {
  font-size: 20rpx;
  color: #888888;
  margin-top: 6rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-value {
  text-align: right;
  margin-left: 16rpx;

  .value-num {
    font-size: 30rpx;
    font-weight: 700;
    color: #4ade80;
  }

  .value-unit {
    font-size: 20rpx;
    color: #888888;
    margin-left: 4rpx;
  }
}

.empty-mini {
  padding: 40rpx;
  text-align: center;
  font-size: 24rpx;
  color: #666666;
}

.footer-brand {
  text-align: center;
  margin-top: 60rpx;
  font-size: 28rpx;
  color: #777777;
  letter-spacing: 4rpx;
}

.footer-sub {
  text-align: center;
  margin-top: 8rpx;
  font-size: 20rpx;
  color: #555555;
  letter-spacing: 6rpx;
}
</style>
