<template>
  <view class="home-page">
    <!-- 状态栏占位 -->
    <!-- <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view> -->

    <!-- 顶部导航栏 -->
    <!-- <view class="nav-bar">
      <view class="nav-title">百姓数码</view>
      <view class="nav-search" @tap="goSearch">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">搜索机型</text>
      </view>
      <view style="width:100rpx;"/>
    </view> -->

    <!-- 顶部轮播图 -->
    <view class="banner-section" :style="{ marginTop: statusBarHeight + 120 + 'rpx' }">
      <!-- 加载骨架屏 -->
      <view v-if="loading && bannerList.length === 0" class="banner-skeleton">
        <view class="skeleton-banner"/>
      </view>
      <swiper
        v-else
        class="banner-swiper"
        :indicator-dots="true"
        :autoplay="true"
        :interval="3000"
        :duration="500"
        :circular="true"
        indicator-color="rgba(255,255,255,0.4)"
        indicator-active-color="#4ade80"
      >
        <swiper-item v-for="item in bannerList" :key="item.id" @tap="onBannerTap(item)">
          <view class="banner-item" :style="{ background: item.bgGradient }">
            <view class="banner-content">
              <view class="banner-text">
                <view class="banner-brand">{{ item.brand }}</view>
                <view class="banner-model">{{ item.model }}</view>
                <view class="banner-tagline">{{ item.tagline }}</view>
                <view class="banner-price" v-if="item.price">¥{{ item.price.toLocaleString() }}</view>
                <view class="banner-score" v-if="item.score">
                  <text class="score-label">{{ item.scoreLabel }}</text>
                  <text class="score-value">{{ item.score }}</text>
                </view>
              </view>
              <view class="banner-image">
                <image v-if="item.coverImage" :src="item.coverImage" mode="aspectFit" class="banner-phone-img" :fade-show="true"/>
                <view v-else class="phone-mock" :style="{ background: item.phoneColor }">
                  <view class="phone-camera"></view>
                </view>
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>
    </view>

    <!-- 3x2 网格菜单 -->
    <view class="grid-section">
      <view class="grid-container">
        <view
          v-for="item in gridList"
          :key="item.id"
          class="grid-item"
          @tap="onGridTap(item)"
        >
          <view class="grid-icon" :style="{ background: item.iconBg }">
            <image v-if="item.id=='cpu'" :src="cpu2" mode="aspectFit" class="grid-icon-img" :fade-show="true"/>
            <text v-else class="grid-icon-text">{{ item.icon }}</text>
          </view>
          <view class="grid-label">{{ item.label }}</view>
        </view>
      </view>
    </view>

    <!-- 最新数据更新区域 -->
    <view class="data-section">
      <view class="section-header">
        <view class="section-title-wrap">
          <text class="section-icon">📊</text>
          <text class="section-title">最新数据更新</text>
        </view>
        <view class="section-more" @tap="goMorePhone">
          <text class="more-text">更多机型</text>
          <text class="more-arrow">›</text>
        </view>
      </view>

      <!-- 加载骨架屏 -->
      <view v-if="loading && phoneList.length === 0" class="phone-list">
        <view v-for="i in 4" :key="i" class="phone-card skeleton-card">
          <view class="skeleton-box" style="width:100rpx;height:130rpx;border-radius:16rpx"/>
          <view class="phone-info">
            <view class="skeleton-line" style="width:60%;height:30rpx"/>
            <view class="skeleton-line" style="width:40%;height:22rpx;margin-top:12rpx"/>
            <view class="skeleton-line" style="width:80%;height:20rpx;margin-top:12rpx"/>
          </view>
        </view>
      </view>

      <!-- 卡片列表 -->
      <view v-else class="phone-list">
        <view
          v-for="phone in phoneList"
          :key="phone.id"
          class="phone-card"
          :style="{ background: phone.bgColor || phone.bgGradient }"
          @tap="goPhoneDetail(phone)"
        >
          <view class="phone-image-wrap">
            <!-- 有封面图则显示图片，无则渲染 CSS 手机图形 -->
            <image
              v-if="phone.coverImage"
              class="hero-phone-img"
              :src="phone.coverImage"
              mode="aspectFit"
              :fade-show="true"
            />
            <view v-else class="phone-image" :style="{ background: phone.imageColor }">
              <view class="phone-camera-dot"></view>
              <view class="phone-camera-dot"></view>
              <view class="phone-camera-dot"></view>
            </view>
          </view>
          <view class="phone-info">
            <view class="phone-name">{{ getPhoneName(phone) }}</view>
            <view class="phone-brand">{{ phone.brand }}</view>
            <view class="phone-tags">
              <text v-for="tag in phone.tags" :key="tag" class="phone-tag">{{ tag }}</text>
            </view>
            <view class="phone-price" v-if="phone.price">¥{{ phone.price.toLocaleString() }}</view>
          </view>
          <view class="phone-arrow">
            <text>›</text>
          </view>
        </view>
      </view>

      <view class="list-footer" v-if="phoneList.length > 0">
        <text>— 已显示最新 {{ phoneList.length }} 款 —</text>
      </view>
    </view>

    <!-- 底部安全距离 -->
    <view class="safe-bottom"></view>
  </view>
</template>

<script>
import { ref } from 'vue'
import { onLoad, onShow, onPullDownRefresh } from '@dcloudio/uni-app'
import { api } from '../../utils/request.js'
import cpu2 from '../../static/cpu2.svg'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const loading = ref(true)
    const bannerList = ref([])
    const phoneList = ref([])

    const gridList = ref([
      { id: 'perf', label: '综合性能', icon: '🚀', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/category/category', type: 'perf' },
      { id: 'battery', label: '续航', icon: '🔋', iconBg: 'rgba(255, 107, 53, 0.15)', path: '/pages/rank/battery' },
      { id: 'charge', label: '充电 屏幕', icon: '⚡', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/category/charge' },
      { id: 'phone', label: '机型', icon: '📱', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/phone/list' },
      { id: 'cpu', label: '处理器性能', icon: '🧠', iconBg: 'rgba(255, 107, 53, 0.15)', path: '/pages/rank/benchmark' },
      // { id: 'flash', label: '闪小白', icon: '⚙️', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/category/category', type: 'flash' }
    ])
    const getPhoneName = (phone) => {
      if(phone.brand === 'Apple') return phone.name
      return phone.name.includes(phone.brand) ? phone.name : (phone.brand + ' ' + phone.name)
    }
    // 加载首页数据
    const loadHomeData = async () => {
      loading.value = true
      try {
        const data = await api.getHome()
        // 轮播图
        bannerList.value = (data.banners || []).map(b => ({
          id: b.id,
          brand: b.brand,
          model: b.model,
          price: b.price,
          tagline: b.tagline || '',
          score: b.score || '',
          scoreLabel: b.scoreLabel || '评分',
          bgGradient: b.bgGradient || 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
          phoneColor: b.phoneColor || 'linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 100%)',
          phoneId: b.phoneId,
          coverImage: b.coverImage,
        }))
        // 机型卡片
        phoneList.value = (data.phoneList || []).map(p => {
          let tags = []
          if (Array.isArray(p.tags)) {
            tags = p.tags
          } else if (typeof p.tags === 'string' && p.tags) {
            tags = p.tags.split(',').filter(Boolean)
          }
          return {
            ...p,
            id: p.id,
            name: p.name,
            brand: p.brand,
            bgColor: p.bgColor || p.bgGradient || '#1a1a1a',
            imageColor: p.imageColor || '#2a2a2a',
            score: p.score || '',
            scoreLabel: p.scoreLabel || '',
            coverImage: p.coverImage,
            tags,
          }
        })
      } catch (e) {
        console.error('加载首页数据失败:', e)
        uni.showToast({ title: '加载失败，请下拉刷新', icon: 'none', duration: 2000 })
      } finally {
        loading.value = false
      }
    }

    onLoad(() => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn('获取系统信息失败:', e)
      }
      loadHomeData()
    })

    onShow(() => {
      console.log('首页显示')
    })

    onPullDownRefresh(() => {
      loadHomeData().finally(() => {
        uni.stopPullDownRefresh()
      })
    })

    // 事件处理
    const onBannerTap = (item) => {
      if (!item) return
      const id = item.phoneId || item.id
      uni.navigateTo({
        url: `/pages/phone/detail?id=${id}&name=${encodeURIComponent(item.model)}&brand=${encodeURIComponent(item.brand)}&price=${item.price || 0}`
      })
    }

    const onGridTap = (item) => {
      if (!item) return
      if (item.path) {
        const query = item.type
          ? `?type=${item.type}&title=${encodeURIComponent(item.label)}&icon=${encodeURIComponent(item.icon)}`
          : ''
        uni.navigateTo({ url: item.path + query })
      } else {
        uni.showToast({ title: `进入 ${item.label}`, icon: 'none' })
      }
    }

    const goMorePhone = () => {
      uni.navigateTo({ url: '/pages/phone/list' })
    }

    const goPhoneDetail = (phone) => {
      if (!phone) return
      uni.navigateTo({
        url: `/pages/phone/detail?id=${phone.id}&name=${encodeURIComponent(phone.name)}&brand=${encodeURIComponent(phone.brand)}&price=${phone.price || 0}`
      })
    }

    const goSearch = () => {
      uni.navigateTo({ url: '/pages/phone/list' })
    }

    return {
      cpu2,
      statusBarHeight,
      loading,
      bannerList,
      gridList,
      phoneList,
      onBannerTap,
      onGridTap,
      goMorePhone,
      goPhoneDetail,
      goSearch,
      getPhoneName
    }
  }
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  background-color: #000000;
  padding-bottom: 40rpx;
}

.status-bar {
  width: 100%;
  background-color: #000000;
  // position: fixed;
  // top: 0;
  // left: 0;
  // right: 0;
  // z-index: 1000;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background-color: #000000;
  // position: fixed;
  // top: 100rpx;
  // left: 0;
  // right: 0;
  // z-index: 1000;

  .nav-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #ffffff;
    letter-spacing: 1rpx;
  }

  .nav-search {
    display: flex;
    align-items: center;
    background-color: #1a1a1a;
    border-radius: 32rpx;
    padding: 12rpx 24rpx;
    width: 380rpx;

    .search-icon {
      font-size: 24rpx;
      margin-right: 12rpx;
    }

    .search-placeholder {
      font-size: 24rpx;
      color: #666666;
    }
  }
}

.banner-section {
  padding: 20rpx 30rpx 10rpx;
}

.banner-swiper {
  width: 100%;
  height: 380rpx;
  border-radius: 24rpx;
  overflow: hidden;
}

.banner-item {
  width: 100%;
  height: 100%;
  position: relative;
  padding: 30rpx 40rpx;
  display: flex;
  align-items: center;
}

.banner-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.banner-text {
  flex: 1;
}

.banner-brand {
  font-size: 36rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8rpx;
  letter-spacing: 2rpx;
}

.banner-model {
  font-size: 56rpx;
  font-weight: 800;
  color: #ffffff;
  margin-bottom: 16rpx;
  line-height: 1.1;
}

.banner-tagline {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 12rpx;
}

.banner-price {
  font-size: 32rpx;
  font-weight: 700;
  color: #4ade80;
  margin-bottom: 12rpx;
}

.banner-score {
  display: inline-flex;
  align-items: center;
  background-color: rgba(255, 107, 53, 0.2);
  border: 1rpx solid rgba(255, 107, 53, 0.4);
  border-radius: 30rpx;
  padding: 8rpx 20rpx;

  .score-label {
    font-size: 22rpx;
    color: #ff6b35;
    margin-right: 10rpx;
  }

  .score-value {
    font-size: 28rpx;
    font-weight: 700;
    color: #ff6b35;
    background-color: rgba(255, 107, 53, 0.2);
    padding: 2rpx 12rpx;
    border-radius: 20rpx;
  }
}

.banner-image {
  width: 240rpx;
  height: 320rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.phone-mock {
  width: 200rpx;
  height: 280rpx;
  border-radius: 24rpx;
  position: relative;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.5);

  .phone-camera {
    position: absolute;
    top: 16rpx;
    left: 16rpx;
    width: 60rpx;
    height: 60rpx;
    background-color: #000000;
    border-radius: 50%;
    box-shadow: inset 0 0 10rpx rgba(74, 222, 128, 0.3);
  }
}

.banner-phone-img {
  width: 240rpx;
  height: 320rpx;
  // border-radius: 24rpx;
  // box-shadow: 0 3rpx 3rpx rgba(0, 0, 0, 0.5);
}

.grid-section {
  padding: 30rpx 20rpx;
  background-color: #000000;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30rpx 20rpx;
}

.grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.95);
  }
}

.grid-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
  background-color: rgba(74, 222, 128, 0.1);
  border: 1rpx solid rgba(74, 222, 128, 0.2);

  .grid-icon-text {
    font-size: 48rpx;
  }

  .grid-icon-img {
    width: 56rpx;
    height: 56rpx;
  }
}

.grid-label {
  font-size: 24rpx;
  color: #cccccc;
  text-align: center;
}

.data-section {
  padding: 20rpx 30rpx 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0 24rpx;
}

.section-title-wrap {
  display: flex;
  align-items: center;

  .section-icon {
    font-size: 32rpx;
    margin-right: 12rpx;
  }

  .section-title {
    font-size: 32rpx;
    font-weight: 700;
    color: #ffffff;
  }
}

.section-more {
  display: flex;
  align-items: center;

  .more-text {
    font-size: 24rpx;
    color: #999999;
    margin-right: 6rpx;
  }

  .more-arrow {
    font-size: 32rpx;
    color: #999999;
    line-height: 1;
  }
}

.phone-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.phone-card {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-radius: 20rpx;
  position: relative;
  border: 1rpx solid rgba(74, 222, 128, 0.15);
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}

.phone-image-wrap {
  width: 100rpx;
  height: 130rpx;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.hero-phone-img { width: 100%; height: 100%; border-radius: 24rpx; }
.phone-image {
  width: 100%;
  height: 100%;
  border-radius: 16rpx;
  position: relative;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.4);

  .phone-camera-dot {
    position: absolute;
    top: 10rpx;
    left: 10rpx;
    width: 14rpx;
    height: 14rpx;
    background-color: #000000;
    border-radius: 50%;

    &:nth-child(2) {
      left: 30rpx;
    }

    &:nth-child(3) {
      left: 50rpx;
    }
  }
}

.phone-info {
  flex: 1;
  overflow: hidden;
}

.phone-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.phone-brand {
  font-size: 22rpx;
  color: #999999;
  margin-bottom: 12rpx;
  letter-spacing: 1rpx;
}

.phone-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.phone-tag {
  font-size: 20rpx;
  color: #4ade80;
  background-color: rgba(74, 222, 128, 0.1);
  border: 1rpx solid rgba(74, 222, 128, 0.25);
  padding: 4rpx 12rpx;
  border-radius: 16rpx;
}

.phone-price {
  font-size: 26rpx;
  font-weight: 600;
  color: #4ade80;
  margin-top: 8rpx;
}

.phone-arrow {
  font-size: 40rpx;
  color: rgba(255, 255, 255, 0.3);
  margin-left: 16rpx;
  line-height: 1;
}

.list-footer {
  text-align: center;
  padding: 30rpx 0 20rpx;
  font-size: 22rpx;
  color: #555555;
}

.safe-bottom {
  height: 40rpx;
}

/* ====== 骨架屏 ====== */
.skeleton-banner {
  width: 100%;
  height: 380rpx;
  border-radius: 24rpx;
  background: linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-card {
  pointer-events: none;
}

.skeleton-box,
.skeleton-line {
  background: linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 8rpx;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
