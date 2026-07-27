<template>
  <view class="history-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 20 + 'px' }"></view>

    <!-- 导航栏 -->
    <view class="nav-bar">
      <view class="nav-back" @tap="goBack">‹</view>
      <view class="nav-title">浏览历史</view>
      <view class="nav-clear" v-if="historyList.length >= 0" @tap="handleClear">清空</view>
    </view>

    <!-- 列表 -->
    <scroll-view scroll-y class="history-scroll" @scrolltolower="loadMore">
      <view class="history-list" v-if="historyList.length > 0">
        <view
          class="history-item"
          v-for="(item, index) in historyList"
          :key="item.phoneId + '_' + index"
          @tap="goDetail(item)"
        >
          <image class="item-image" :src="item.coverImage || '/static/phone-default.png'" mode="aspectFill" />
          <view class="item-info">
            <view class="item-brand">{{ item.brand }}</view>
            <view class="item-name">{{ item.name }}</view>
            <view class="item-time">{{ formatTime(item.viewTime) }}</view>
          </view>
          <view class="item-arrow">›</view>
        </view>
      </view>

      <!-- 加载中 -->
      <view class="loading-state" v-if="loading">
        <text class="loading-text">加载中...</text>
      </view>

      <!-- 未登录 -->
      <view class="empty-state" v-else-if="!isLoggedIn">
        <view class="empty-icon">🔐</view>
        <view class="empty-text">请先登录</view>
        <view class="empty-sub">登录后可同步浏览历史</view>
        <view class="empty-btn" @tap="goLogin">去登录</view>
      </view>

      <!-- 空记录 -->
      <view class="empty-state" v-else-if="historyList.length === 0">
        <view class="empty-icon">📜</view>
        <view class="empty-text">暂无浏览记录</view>
        <view class="empty-sub">去看看热门机型吧</view>
        <view class="empty-btn" @tap="goHome">去逛逛</view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { historyApi } from '@/utils/request.js'

export default {
  data() {
    return {
      statusBarHeight: 20,
      historyList: [],
      loading: false,
      isLoggedIn: false,
    }
  },
  onLoad() {
    try {
      const info = uni.getSystemInfoSync()
      this.statusBarHeight = info.statusBarHeight || 20
    } catch (e) {
      this.statusBarHeight = 20
    }
    this.checkLogin()
    this.loadHistory()
  },
  onShow() {
    this.checkLogin()
    if (this.isLoggedIn) {
      this.loadHistory()
    }
  },
  methods: {
    checkLogin() {
      const token = uni.getStorageSync('pt_token')
      this.isLoggedIn = !!token
    },
    async loadHistory() {
      if (!this.isLoggedIn) return
      this.loading = true
      try {
        const list = await historyApi.list()
        this.historyList = list || []
      } catch (e) {
        this.historyList = []
      } finally {
        this.loading = false
      }
    },
    formatTime(timeStr) {
      if (!timeStr) return ''
      const ts = new Date(timeStr).getTime()
      if (isNaN(ts)) return timeStr
      const diff = Date.now() - ts
      if (diff < 60000) return '刚刚'
      if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
      if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
      if (diff < 604800000) return Math.floor(diff / 86400000) + '天前'
      const d = new Date(timeStr)
      return `${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`
    },
    goDetail(item) {
      const name = item.name || ''
      const brand = item.brand || ''
      uni.navigateTo({
        url: `/pages/phone/detail?id=${item.phoneId}&brand=${encodeURIComponent(brand)}&name=${encodeURIComponent(name)}`,
      })
    },
    goBack() {
      uni.navigateBack()
    },
    goHome() {
      uni.switchTab({ url: '/pages/index/index' })
    },
    goLogin() {
      uni.navigateTo({ url: '/pages/user/login' })
    },
    async handleClear() {
      uni.showModal({
        title: '清空历史',
        content: '确定要清空所有浏览记录吗？',
        confirmColor: '#ff6b6b',
        success: async (res) => {
          if (res.confirm) {
            try {
              await historyApi.clear()
              this.historyList = []
              uni.showToast({ title: '已清空', icon: 'success' })
            } catch (e) {
              uni.showToast({ title: '清空失败', icon: 'none' })
            }
          }
        },
      })
    },
    loadMore() {},
  },
}
</script>

<style lang="scss" scoped>
.history-page {
  min-height: 100vh;
  background-color: #000000;
}
.status-bar { width: 100%; background-color: #000000; }
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background-color: #000000;
  border-bottom: 1rpx solid #1a1a1a;
  .nav-back { font-size: 48rpx; color: #ffffff; width: 60rpx; }
  .nav-title { font-size: 32rpx; font-weight: 600; color: #ffffff; }
  .nav-clear { font-size: 26rpx; color: #ff6b6b; padding: 8rpx 16rpx; }
}
.history-scroll {
  height: calc(100vh - 44px - v-bind(statusBarHeight) * 1px);
}
.history-list { padding: 20rpx 30rpx; }
.history-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background-color: #0a0a0a;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  border: 1rpx solid #1a1a1a;
  &:active { background-color: #111111; }
}
.item-image {
  width: 140rpx; height: 140rpx;
  border-radius: 16rpx;
  background-color: #1a1a1a;
  flex-shrink: 0;
}
.item-info {
  flex: 1; margin-left: 24rpx; overflow: hidden;
  .item-brand { font-size: 24rpx; color: #4ade80; margin-bottom: 8rpx; }
  .item-name {
    font-size: 30rpx; font-weight: 600; color: #ffffff;
    margin-bottom: 12rpx; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .item-time { font-size: 22rpx; color: #666666; }
}
.item-arrow { font-size: 36rpx; color: #444444; margin-left: 16rpx; }
.loading-state {
  display: flex; justify-content: center; padding-top: 80rpx;
  .loading-text { font-size: 26rpx; color: #666666; }
}
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  padding-top: 200rpx;
  .empty-icon { font-size: 120rpx; margin-bottom: 30rpx; opacity: 0.5; }
  .empty-text { font-size: 32rpx; color: #ffffff; margin-bottom: 12rpx; }
  .empty-sub { font-size: 26rpx; color: #666666; margin-bottom: 40rpx; }
  .empty-btn {
    padding: 24rpx 60rpx;
    background: linear-gradient(135deg, #4ade80, #22c55e);
    border-radius: 40rpx; font-size: 28rpx; font-weight: 600; color: #000000;
  }
}
</style>
