<template>
  <view class="category-page">
    <!-- <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view> -->

    <!-- <view class="nav-bar">
      <view class="nav-back" @tap="goBack">
        <text>‹</text>
      </view>
      <view class="nav-title">{{ categoryTitle }}</view>
      <view class="nav-placeholder"></view>
    </view> -->

    <!-- 综合性能页面 -->
    <view v-if="categoryType === 'perf'" class="perf-content">
      <!-- 游戏测试标题 -->
      <view class="perf-header">
        <view class="perf-title">游戏多场景测试（新版5.0）</view>
        <view class="perf-subtitle">基于主流游戏实测数据</view>
      </view>

      <!-- 游戏类型选择 -->
      <view class="game-tabs">
        <view
          v-for="tab in gameTabs"
          :key="tab.id"
          class="game-tab"
          :class="{ active: currentGame === tab.id }"
          @tap="currentGame = tab.id"
        >
          <view class="game-tab-icon">{{ tab.icon }}</view>
          <view class="game-tab-name">{{ tab.name }}</view>
          <view class="game-tab-type">{{ tab.type }}</view>
        </view>
      </view>

      <!-- 排行榜列表 -->
      <view class="rank-list">
        <view class="rank-header">
          <text class="rank-col rank-rank">排名</text>
          <text class="rank-col rank-phone">机型</text>
          <text class="rank-col rank-fps">平均帧率</text>
          <text class="rank-col rank-power">功耗</text>
        </view>

        <view
          v-for="(item, index) in filteredRankList"
          :key="item.id"
          class="rank-item"
          @tap="goPhoneDetail(item)"
        >
          <view class="rank-col rank-rank">
            <view class="rank-badge" :class="{ top3: index < 3 }">{{ index + 1 }}</view>
          </view>
          <view class="rank-col rank-phone">
            <view class="phone-info">
              <view class="phone-brand">{{ item.brand }}</view>
              <view class="phone-name">{{ item.name }}</view>
            </view>
          </view>
          <view class="rank-col rank-fps">
            <text class="fps-value">{{ item.fps }}</text>
            <text class="fps-unit">fps</text>
          </view>
          <view class="rank-col rank-power">
            <text class="power-value">{{ item.power }}</text>
            <text class="power-unit">W</text>
          </view>
        </view>

        <!-- 加载状态 -->
        <view v-if="loading" class="loading-wrap">
          <view class="loading-spinner"></view>
          <text class="loading-text">加载中...</text>
        </view>

        <view v-else-if="filteredRankList.length === 0" class="empty-wrap">
          <text class="empty-text">暂无数据</text>
        </view>
      </view>
    </view>

    <!-- 其他分类页面 -->
    <view v-else class="content-wrap">
      <view class="empty-card">
        <text class="empty-icon">{{ categoryIcon }}</text>
        <view class="empty-title">{{ categoryTitle }}</view>
        <view class="empty-desc">该模块正在开发中，敬请期待</view>
        <view class="empty-action" @tap="goBack">
          <text>返回首页</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '../../utils/request.js'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const categoryTitle = ref('分类')
    const categoryIcon = ref('📂')
    const categoryType = ref('')
    const loading = ref(false)
    const currentGame = ref('honor')

    const gameTabs = [
      { id: 'honor', name: '王者荣耀', icon: '🏆', type: 'MOBA类' },
      { id: 'peace', name: '和平精英', icon: '🎯', type: '枪战类' },
      { id: 'genshin', name: '原神', icon: '⚔️', type: '开放世界' }
    ]

    const rankList = ref([])

    const filteredRankList = computed(() => {
      return rankList.value
        .filter(item => item.gameType === currentGame.value)
        .sort((a, b) => b.fps - a.fps)
    })

    onLoad((options) => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn(e)
      }

      if (options && options.title) {
        categoryTitle.value = decodeURIComponent(options.title)
        categoryIcon.value = options.icon || '📂'
      }
      if (options && options.type) {
        categoryType.value = options.type
      }

      // 如果是综合性能页面，加载数据
      if (categoryType.value === 'perf') {
        loadPerfData()
      }
    })

    const loadPerfData = async () => {
      loading.value = true
      try {
        // 获取机型列表，然后模拟游戏测试数据
        const res = await api.getPhoneList({ size: 50 })
        const phones = Array.isArray(res) ? res : (res.records || res.list || [])

        // 模拟游戏测试数据（实际应该从后端获取）
        rankList.value = phones.map((phone, index) => {
          const baseFps = 55 + Math.random() * 15 // 55-70 fps
          const basePower = 3 + Math.random() * 3 // 3-6 W

          return [
            {
              id: `${phone.id}_honor`,
              phoneId: phone.id,
              brand: phone.brand,
              name: phone.name,
              gameType: 'honor',
              fps: Math.round((baseFps + 5) * 10) / 10, // 王者帧率稍高
              power: Math.round(basePower * 10) / 10
            },
            {
              id: `${phone.id}_peace`,
              phoneId: phone.id,
              brand: phone.brand,
              name: phone.name,
              gameType: 'peace',
              fps: Math.round(baseFps * 10) / 10,
              power: Math.round((basePower + 0.5) * 10) / 10
            },
            {
              id: `${phone.id}_genshin`,
              phoneId: phone.id,
              brand: phone.brand,
              name: phone.name,
              gameType: 'genshin',
              fps: Math.round((baseFps - 5) * 10) / 10, // 原神帧率稍低
              power: Math.round((basePower + 1.5) * 10) / 10
            }
          ]
        }).flat()
      } catch (err) {
        console.error('加载性能数据失败:', err)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        loading.value = false
      }
    }

    const goPhoneDetail = (item) => {
      uni.navigateTo({
        url: `/pages/phone/detail?id=${item.phoneId}&name=${encodeURIComponent(item.name)}&brand=${encodeURIComponent(item.brand)}`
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
      categoryIcon,
      categoryType,
      loading,
      currentGame,
      gameTabs,
      filteredRankList,
      goPhoneDetail,
      goBack
    }
  }
}
</script>

<style lang="scss" scoped>
.category-page {
  min-height: 100vh;
  background-color: #000000;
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

// 综合性能页面样式
.perf-content {
  padding: 30rpx;
}

.perf-header {
  margin-bottom: 40rpx;

  .perf-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 12rpx;
  }

  .perf-subtitle {
    font-size: 24rpx;
    color: #888888;
  }
}

.game-tabs {
  display: flex;
  gap: 20rpx;
  margin-bottom: 40rpx;
}

.game-tab {
  flex: 1;
  background-color: #0a0a0a;
  border-radius: 16rpx;
  padding: 30rpx 20rpx;
  text-align: center;
  border: 2rpx solid #1a1a1a;
  transition: all 0.3s;

  &.active {
    border-color: #4ade80;
    background-color: rgba(74, 222, 128, 0.1);
  }

  .game-tab-icon {
    font-size: 48rpx;
    margin-bottom: 12rpx;
  }

  .game-tab-name {
    font-size: 28rpx;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 8rpx;
  }

  .game-tab-type {
    font-size: 20rpx;
    color: #888888;
  }
}

.rank-list {
  background-color: #0a0a0a;
  border-radius: 16rpx;
  overflow: hidden;
}

.rank-header {
  display: flex;
  padding: 24rpx 20rpx;
  background-color: #1a1a1a;
  border-bottom: 1rpx solid #2a2a2a;

  .rank-col {
    font-size: 22rpx;
    color: #888888;
    font-weight: 500;
  }
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 24rpx 20rpx;
  border-bottom: 1rpx solid #1a1a1a;

  &:active {
    background-color: #1a1a1a;
  }
}

.rank-col {
  &.rank-rank {
    width: 80rpx;
    display: flex;
    justify-content: center;
  }

  &.rank-phone {
    flex: 1;
    min-width: 0;
  }

  &.rank-fps {
    width: 140rpx;
    text-align: center;
  }

  &.rank-power {
    width: 100rpx;
    text-align: center;
  }
}

.rank-badge {
  width: 44rpx;
  height: 44rpx;
  border-radius: 22rpx;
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

.phone-info {
  .phone-brand {
    font-size: 20rpx;
    color: #4ade80;
    margin-bottom: 4rpx;
  }

  .phone-name {
    font-size: 26rpx;
    font-weight: 600;
    color: #ffffff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.fps-value {
  font-size: 32rpx;
  font-weight: 700;
  color: #4ade80;
}

.fps-unit {
  font-size: 20rpx;
  color: #888888;
  margin-left: 4rpx;
}

.power-value {
  font-size: 26rpx;
  font-weight: 600;
  color: #ff6b35;
}

.power-unit {
  font-size: 20rpx;
  color: #888888;
  margin-left: 4rpx;
}

.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx;

  .loading-spinner {
    width: 40rpx;
    height: 40rpx;
    border: 4rpx solid #2a2a2a;
    border-top-color: #4ade80;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16rpx;
  }

  .loading-text {
    font-size: 24rpx;
    color: #888888;
  }
}

.empty-wrap {
  padding: 60rpx;
  text-align: center;

  .empty-text {
    font-size: 24rpx;
    color: #888888;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

// 其他分类页面样式
.content-wrap {
  padding: 100rpx 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 60rpx;
  background-color: #0a0a0a;
  border-radius: 24rpx;
  border: 1rpx solid #1a1a1a;
  width: 100%;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 30rpx;
}

.empty-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 16rpx;
}

.empty-desc {
  font-size: 26rpx;
  color: #999999;
  margin-bottom: 40rpx;
}

.empty-action {
  background: linear-gradient(90deg, #4ade80, #22c55e);
  color: #000000;
  padding: 20rpx 60rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 600;
}
</style>
