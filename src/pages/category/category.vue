<template>
  <view class="category-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

    <view class="nav-bar">
      <view class="nav-back" @tap="goBack">
        <text>‹</text>
      </view>
      <view class="nav-title">{{ categoryTitle }}</view>
      <view class="nav-placeholder"></view>
    </view>

    <view class="content-wrap">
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
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const categoryTitle = ref('分类')
    const categoryIcon = ref('📂')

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
    })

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
