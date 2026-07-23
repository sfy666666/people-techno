<template>
  <view class="about-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

    <view class="nav-bar">
      <view class="nav-title">个人中心</view>
    </view>

    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-avatar">
        <text class="avatar-text">{{ userInitial }}</text>
      </view>
      <view class="user-info">
        <view class="user-name">{{ isLogin ? userInfo.nickname : '未登录' }}</view>
        <view class="user-desc">{{ isLogin ? userInfo.desc : '点击登录以体验更多功能' }}</view>
      </view>
      <view class="user-action" @tap="onLogin">
        <text>{{ isLogin ? '›' : '登录' }}</text>
      </view>
    </view>

    <!-- 数据统计 -->
    <view class="stats-section">
      <view class="stat-item">
        <view class="stat-value">{{ stats.collected }}</view>
        <view class="stat-label">收藏机型</view>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <view class="stat-value">{{ stats.compared }}</view>
        <view class="stat-label">对比记录</view>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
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

    <view class="version-info">v1.0.0 · 百姓数码</view>
  </view>
</template>

<script>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const isLogin = ref(false)

    const userInfo = ref({
      nickname: '测评爱好者',
      desc: '已加入 30 天'
    })

    const stats = ref({
      collected: 12,
      compared: 5,
      viewed: 87
    })

    const menuList = ref([
      { id: 'collect', label: '我的收藏', icon: '⭐', badge: '12' },
      { id: 'history', label: '浏览历史', icon: '📜', badge: '' },
      { id: 'compare', label: '机型对比', icon: '⚖️', badge: '5' },
      { id: 'note', label: '我的笔记', icon: '📝', badge: '' },
      { id: 'feedback', label: '意见反馈', icon: '💬', badge: '' },
      { id: 'about', label: '关于应用', icon: 'ℹ️', badge: 'v1.0.0' },
      { id: 'clear', label: '清除缓存', icon: '🗑️', badge: '2.3M' }
    ])

    const userInitial = computed(() => {
      return isLogin.value ? userInfo.value.nickname.charAt(0) : '👤'
    })

    onLoad(() => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn(e)
      }
    })

    const onLogin = () => {
      if (isLogin.value) return
      uni.showModal({
        title: '登录提示',
        content: '登录功能开发中，敬请期待',
        showCancel: false
      })
    }

    const onMenuTap = (item) => {
      if (item.id === 'clear') {
        uni.showModal({
          title: '清除缓存',
          content: '确定要清除缓存数据吗？',
          success: (res) => {
            if (res.confirm) {
              uni.showToast({ title: '已清除', icon: 'success' })
            }
          }
        })
        return
      }
      uni.showToast({ title: `${item.label} 功能开发中`, icon: 'none' })
    }

    return {
      statusBarHeight,
      isLogin,
      userInfo,
      stats,
      menuList,
      userInitial,
      onLogin,
      onMenuTap
    }
  }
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

/* 用户卡片 */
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

/* 统计 */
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

/* 菜单 */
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
  transition: background-color 0.2s;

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

.version-info {
  text-align: center;
  margin-top: 60rpx;
  font-size: 22rpx;
  color: #444444;
}
</style>
