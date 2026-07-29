<template>
  <view class="favorite-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 20 + 'px' }"></view>

    <view class="nav-bar">
      <view class="nav-back" @tap="goBack">‹</view>
      <view class="nav-title">我的收藏</view>
      <view class="nav-right" @tap="clearAll" v-if="list.length >= 0">清空</view>
    </view>

    <!-- 未登录状态 -->
    <view class="empty-state" v-if="!isLogin">
      <view class="empty-icon">🔒</view>
      <view class="empty-text">请先登录</view>
      <view class="empty-sub">登录后即可查看收藏</view>
      <view class="login-btn" @tap="goLogin">去登录</view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-else-if="list.length === 0">
      <view class="empty-icon">⭐</view>
      <view class="empty-text">暂无收藏</view>
      <view class="empty-sub">点击机型详情页的收藏按钮添加</view>
      <view class="login-btn" @tap="goHome">去逛逛</view>
    </view>

    <!-- 收藏列表 -->
    <scroll-view v-else class="favorite-list" scroll-y @scrolltolower="loadMore">
      <view
        class="favorite-item"
        v-for="(item, index) in list"
        :key="index"
        @tap="goDetail(item)"
      >
        <image class="item-image" :src="item.coverImage" mode="aspectFill" />
        <view class="item-info">
          <view class="item-name">{{ item.brand }} {{ item.name }}</view>
          <view class="item-price" v-if="item.price">¥{{ item.price }}</view>
          <view class="item-time">{{ formatTime(item.createTime) }}</view>
        </view>
        <view class="item-action" @tap.stop="removeFavorite(item, index)">
          <text class="remove-icon">✕</text>
        </view>
      </view>

      <view class="load-more" v-if="loading">加载中...</view>
      <view class="load-more" v-else-if="noMore">没有更多了</view>
    </scroll-view>
  </view>
</template>

<script>
import { favoriteApi } from '@/utils/request.js'

export default {
  data() {
    return {
      statusBarHeight: 20,
      isLogin: false,
      list: [],
      loading: false,
      noMore: false,
    }
  },
  onShow() {
    this.checkLogin()
  },
  methods: {
    checkLogin() {
      const token = uni.getStorageSync('pt_token')
      this.isLogin = !!token
      if (this.isLogin) {
        this.loadList()
      }
    },
    async loadList() {
      this.loading = true
      try {
        const list = await favoriteApi.list()
        this.list = list || []
      } catch (e) {
        console.error('加载收藏失败:', e)
      } finally {
        this.loading = false
      }
    },
    async removeFavorite(item, index) {
      uni.showModal({
        title: '取消收藏',
        content: '确定取消收藏该机型？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await favoriteApi.remove(item.phoneId)
              this.list.splice(index, 1)
              uni.showToast({ title: '已取消收藏', icon: 'success' })
            } catch (e) {
              uni.showToast({ title: '操作失败', icon: 'none' })
            }
          }
        },
      })
    },
    clearAll() {
      uni.showModal({
        title: '清空收藏',
        content: '确定清空所有收藏？',
        success: async (res) => {
          if (res.confirm) {
            // 逐个删除（后端无批量接口）
            for (const item of [...this.list]) {
              try {
                await favoriteApi.remove(item.phoneId)
              } catch (e) {}
            }
            this.list = []
            uni.showToast({ title: '已清空', icon: 'success' })
          }
        },
      })
    },
    goDetail(item) {
      uni.navigateTo({ url: `/pages/phone/detail?id=${item.phoneId}&name=${encodeURIComponent(item.name || '')}&brand=${encodeURIComponent(item.brand || '')}` })
    },
    goBack() {
      uni.navigateBack()
    },
    goLogin() {
      uni.navigateTo({ url: '/pages/user/login' })
    },
    goHome() {
      uni.switchTab({ url: '/pages/index/index' })
    },
    formatTime(timeStr) {
      if (!timeStr) return ''
      const date = new Date(timeStr)
      return `${date.getMonth() + 1}月${date.getDate()}日`
    },
    loadMore() {
      // 暂无分页
    },
  },
}
</script>

<style lang="scss" scoped>
.favorite-page {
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
}

.nav-back {
  font-size: 48rpx;
  color: #ffffff;
  padding: 0 20rpx;
}

.nav-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
}

.nav-right {
  font-size: 28rpx;
  color: #f87171;
  padding: 10rpx 20rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #ffffff;
  margin-bottom: 16rpx;
}

.empty-sub {
  font-size: 26rpx;
  color: #666666;
  margin-bottom: 40rpx;
}

.login-btn {
  padding: 20rpx 60rpx;
  background: linear-gradient(135deg, #0d2e2e 0%, #1a4040 100%);
  border: 1rpx solid rgba(74, 222, 128, 0.3);
  border-radius: 40rpx;
  font-size: 28rpx;
  color: #4ade80;
}

.favorite-list {
  height: calc(100vh - 88rpx - var(--status-bar-height, 0px));
  padding: 20rpx;
}

.favorite-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #0a0a0a;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  border: 1rpx solid #1a1a1a;
}

.item-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #1a1a1a;
  margin-right: 20rpx;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 30rpx;
  color: #ffffff;
  font-weight: 500;
  margin-bottom: 12rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-price {
  font-size: 28rpx;
  color: #4ade80;
  margin-bottom: 8rpx;
}

.item-time {
  font-size: 24rpx;
  color: #666666;
}

.item-action {
  padding: 20rpx;
}

.remove-icon {
  font-size: 32rpx;
  color: #666666;
}

.load-more {
  text-align: center;
  padding: 30rpx;
  font-size: 24rpx;
  color: #666666;
}
</style>
