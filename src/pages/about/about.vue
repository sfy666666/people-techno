<template>
  <view class="about-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

    <view class="nav-bar">
      <view class="nav-title">个人中心</view>
    </view>

    <!-- 用户信息卡片 -->
    <view class="user-card" @tap="onUserCard">
      <view class="user-avatar" :style="isLogin ? '' : 'background:#1a1a1a'">
        <text class="avatar-text">{{ userInitial }}</text>
      </view>
      <view class="user-info">
        <view class="user-name">{{ isLogin ? userInfo.nickname : '点击登录' }}</view>
        <view class="user-desc">{{ isLogin ? '已加入百姓数码' : '登录以体验更多功能' }}</view>
      </view>
      <view class="user-action">
        <text>{{ isLogin ? '›' : '登录' }}</text>
      </view>
    </view>

    <!-- 数据统计 -->
    <view class="stats-section">
      <view class="stat-item" @tap="goFavorite">
        <view class="stat-value">{{ stats.collected }}</view>
        <view class="stat-label">收藏机型</view>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item" @tap="goCompare">
        <view class="stat-value">{{ compareCount }}</view>
        <view class="stat-label">{{ comparedLabel }}</view>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item" @tap="goHistory">
        <view class="stat-value">{{ stats.viewed }}</view>
        <view class="stat-label">浏览历史</view>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section">
      <view class="menu-group">
        <view class="menu-item" v-for="(item, idx) in menuList" :key="idx" @tap="onMenuTap(item)">
          <view class="menu-left">
            <text class="menu-icon">{{ item.icon }}</text>
            <text class="menu-label">{{ item.label }}</text>
          </view>
          <view class="menu-right">
            <text v-if="item.badge" class="menu-badge">{{ item.badge }}</text>
            <text class="menu-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-btn" v-if="isLogin" @tap="handleLogout">
      退出登录
    </view>

    <view class="version-info">v1.0.0 · 百姓数码</view>
  </view>
</template>

<script>
import { historyApi } from '@/utils/request.js'
import { favoriteApi } from '@/utils/request.js'
import compareStore from '@/store/compare.js'

export default {
  data() {
    return {
      statusBarHeight: 20,
      isLogin: false,
      userInfo: { nickname: '', username: '', avatar: '' },
      stats: { collected: 0, compared: 0, viewed: 0 },
      compareCount: 0,
      menuList: [
        { id: 'collect', label: '我的收藏', icon: '⭐' },
        { id: 'history', label: '浏览历史', icon: '📜' },
        { id: 'compare', label: '机型对比', icon: '⚖️' },
        { id: 'note', label: '我的笔记', icon: '📝' },
        { id: 'feedback', label: '意见反馈', icon: '💬' },
        { id: 'clear', label: '清除缓存', icon: '🗑️' },
      ],
    }
  },
  computed: {
    userInitial() {
      if (!this.isLogin) return '👤'
      const name = this.userInfo.nickname || this.userInfo.username || ''
      return name ? name.charAt(0).toUpperCase() : '?'
    },
    comparedLabel() {
      return this.compareCount > 0 ? `${this.compareCount}款对比中` : '未开始'
    },
  },
  onShow() {
    try {
      const sysInfo = uni.getSystemInfoSync()
      this.statusBarHeight = sysInfo.statusBarHeight || 20
    } catch (e) {}
    this.checkLogin()
    this.compareCount = compareStore.listSync.length
    try {
      const sysInfo = uni.getSystemInfoSync()
      this.statusBarHeight = sysInfo.statusBarHeight || 20
    } catch (e) {}
    this.compareCount = compareStore.listSync.length
  },
  methods: {
    checkLogin() {
      const token = uni.getStorageSync('pt_token')
      const stored = uni.getStorageSync('pt_user')
      if (token && stored) {
        this.isLogin = true
        this.userInfo = stored
        this.loadStats()
      } else {
        this.isLogin = false
        this.userInfo = { nickname: '', username: '', avatar: '' }
        this.stats = { collected: 0, compared: 0, viewed: 0 }
      }
    },
    async loadStats() {
      try {
        const [historyList, favCount] = await Promise.all([
          historyApi.list().catch(() => []),
          favoriteApi.count().catch(() => ({ count: 0 }))
        ])
        this.stats.viewed = (historyList || []).length
        this.stats.collected = favCount?.count || 0
      } catch (e) {
        console.error('加载统计失败:', e)
      }
    },
    goHistory() {
      uni.navigateTo({ url: '/pages/user/history' })
    },
    goFavorite() {
      uni.navigateTo({ url: '/pages/user/favorite' })
    },
    onUserCard() {
      if (!this.isLogin) {
        uni.navigateTo({ url: '/pages/user/login' })
      }
    },
    goCompare() {
      if (compareStore.listSync.length === 0) {
        uni.showToast({ title: '请先在详情页添加对比机型', icon: 'none' })
        return
      }
      uni.navigateTo({ url: '/pages/compare/compare' })
    },
    onMenuTap(item) {
      if (item.id === 'history') {
        uni.navigateTo({ url: '/pages/user/history' })
        return
      }
      if (item.id === 'collect') {
        uni.navigateTo({ url: '/pages/user/favorite' })
        return
      }
      if (item.id === 'compare') {
        if (compareStore.listSync.length === 0) {
          uni.showToast({ title: '请先在详情页添加对比机型', icon: 'none' })
          return
        }
        uni.navigateTo({ url: '/pages/compare/compare' })
        return
      }
      if (!this.isLogin) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        setTimeout(() => uni.navigateTo({ url: '/pages/user/login' }), 500)
        return
      }
      if (item.id === 'clear') {
        uni.showModal({
          title: '清除缓存',
          content: '确定要清除缓存数据吗？',
          success: (res) => {
            if (res.confirm) uni.showToast({ title: '已清除', icon: 'success' })
          },
        })
        return
      }
      uni.showToast({ title: `${item.label} 功能开发中`, icon: 'none' })
    },
    handleLogout() {
      uni.showModal({
        title: '退出登录',
        content: '确定要退出当前账号吗？',
        success: (res) => {
          if (res.confirm) {
            uni.removeStorageSync('pt_token')
            uni.removeStorageSync('pt_user')
            this.isLogin = false
            this.userInfo = { nickname: '', username: '', avatar: '' }
            uni.showToast({ title: '已退出', icon: 'success' })
          }
        },
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.about-page {
  min-height: 100vh;
  background-color: #000000;
  padding-bottom: 40rpx;
}

.status-bar {
  width: 100%;
  background-color: #000000;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20rpx 30rpx;
  background-color: #000000;
  .nav-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #ffffff;
  }
}

.user-card {
  display: flex;
  align-items: center;
  margin: 30rpx;
  padding: 40rpx 30rpx;
  background: linear-gradient(135deg, #0d2e2e 0%, #1a4040 100%);
  border-radius: 24rpx;
  border: 1rpx solid rgba(74, 222, 128, 0.2);
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background-color: #4ade80;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
  flex-shrink: 0;
  .avatar-text {
    font-size: 48rpx;
    color: #000000;
    font-weight: 700;
  }
}

.user-info {
  flex: 1;
  .user-name {
    font-size: 34rpx;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 10rpx;
  }
  .user-desc {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.6);
  }
}

.user-action {
  font-size: 28rpx;
  color: #4ade80;
  padding: 12rpx 24rpx;
  background-color: rgba(74, 222, 128, 0.1);
  border-radius: 32rpx;
  border: 1rpx solid rgba(74, 222, 128, 0.3);
}

.stats-section {
  display: flex;
  align-items: center;
  margin: 0 30rpx 30rpx;
  padding: 30rpx 0;
  background-color: #0a0a0a;
  border-radius: 20rpx;
  border: 1rpx solid #1a1a1a;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  .stat-value {
    font-size: 40rpx;
    font-weight: 700;
    color: #4ade80;
    margin-bottom: 8rpx;
  }
  .stat-label {
    font-size: 24rpx;
    color: #999999;
  }
}

.stat-divider {
  width: 1rpx;
  height: 60rpx;
  background-color: #1a1a1a;
}

.menu-section {
  margin: 0 30rpx;
}

.menu-group {
  background-color: #0a0a0a;
  border-radius: 20rpx;
  overflow: hidden;
  border: 1rpx solid #1a1a1a;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 30rpx;
  border-bottom: 1rpx solid #1a1a1a;
  &:last-child {
    border-bottom: none;
  }
  &:active {
    background-color: #1a1a1a;
  }
}

.menu-left {
  display: flex;
  align-items: center;
  .menu-icon {
    font-size: 36rpx;
    margin-right: 20rpx;
  }
  .menu-label {
    font-size: 28rpx;
    color: #ffffff;
  }
}

.menu-right {
  display: flex;
  align-items: center;
  .menu-badge {
    font-size: 24rpx;
    color: #4ade80;
    background-color: rgba(74, 222, 128, 0.1);
    padding: 4rpx 16rpx;
    border-radius: 20rpx;
    margin-right: 16rpx;
  }
  .menu-arrow {
    font-size: 36rpx;
    color: #666666;
    line-height: 1;
  }
}

.logout-btn {
  margin: 40rpx 30rpx 0;
  height: 96rpx;
  background: #1a0a0a;
  border: 1rpx solid rgba(248, 113, 113, 0.3);
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  color: #f87171;
}

.version-info {
  text-align: center;
  margin-top: 40rpx;
  font-size: 22rpx;
  color: #444444;
}
</style>
