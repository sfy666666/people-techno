<template>
  <view class="home-page">
    <!-- 状态栏占位（自定义导航栏时使用） -->
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

    <!-- 顶部导航栏 -->
    <view class="nav-bar">
      <view class="nav-title">百姓数码</view>
      <view class="nav-search" @tap="goSearch">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">搜索机型</text>
      </view>
      <view style="width:100rpx;"/>
    </view>

    <!-- 顶部轮播图 -->
    <view class="banner-section" :style="{ marginTop: statusBarHeight + 120 + 'rpx' }">
      <swiper
        class="banner-swiper"
        :indicator-dots="true"
        :autoplay="true"
        :interval="3000"
        :duration="500"
        :circular="true"
        indicator-color="rgba(255,255,255,0.4)"
        indicator-active-color="#4ade80"
      >
        <swiper-item v-for="(item, index) in bannerList" :key="index" @tap="onBannerTap(item)">
          <view class="banner-item" :style="{ background: item.bgGradient }">
            <view class="banner-content">
              <view class="banner-text">
                <view class="banner-brand">{{ item.brand }}</view>
                <view class="banner-model">{{ item.model }}</view>
                <view class="banner-tagline">{{ item.tagline }}</view>
                <view class="banner-score" v-if="item.score">
                  <text class="score-label">{{ item.scoreLabel }}</text>
                  <text class="score-value">{{ item.score }}</text>
                </view>
              </view>
              <view class="banner-image">
                <view class="phone-mock" :style="{ background: item.phoneColor }">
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
          v-for="(item, index) in gridList"
          :key="index"
          class="grid-item"
          @tap="onGridTap(item)"
        >
          <view class="grid-icon" :style="{ background: item.iconBg }">
            <text class="grid-icon-text">{{ item.icon }}</text>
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

      <!-- 卡片列表 -->
      <view class="phone-list">
        <view
          v-for="(phone, idx) in phoneList"
          :key="phone.id"
          class="phone-card"
          :style="{ background: phone.bgColor }"
          @tap="goPhoneDetail(phone)"
        >
          <view class="phone-image-wrap">
            <view class="phone-image" :style="{ background: phone.imageColor }">
              <view class="phone-camera-dot"></view>
              <view class="phone-camera-dot"></view>
              <view class="phone-camera-dot"></view>
            </view>
          </view>
          <view class="phone-info">
            <view class="phone-name">{{ phone.name }}</view>
            <view class="phone-brand">{{ phone.brand }}</view>
            <view class="phone-tags">
              <text v-for="tag in phone.tags" :key="tag" class="phone-tag">{{ tag }}</text>
            </view>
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

export default {
  setup() {
    const statusBarHeight = ref(20)
    const bannerList = ref([
      {
        id: 1,
        brand: 'OPPO',
        model: 'Find X9 Ultra',
        price: 7499,
        tagline: '小白测评 数据库',
        score: '5.0',
        scoreLabel: '数据库',
        bgGradient: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
        phoneColor: 'linear-gradient(135deg, #4a3a2a 0%, #2a1a1a 100%)',
        link: '/pages/phone/detail'
      },
      {
        id: 2,
        brand: 'HUAWEI',
        model: 'Mate 70 Pro+',
        price: 7999,
        tagline: '麒麟 9100 旗舰芯',
        score: '4.9',
        scoreLabel: '数据库',
        bgGradient: 'linear-gradient(135deg, #1a2a3a 0%, #0a1a2a 100%)',
        phoneColor: 'linear-gradient(135deg, #2a3a4a 0%, #1a2a3a 100%)',
        link: '/pages/phone/detail'
      },
      {
        id: 3,
        brand: 'Xiaomi',
        model: '15 Ultra',
        price: 6499,
        tagline: '徕卡四摄 影像旗舰',
        score: '4.8',
        scoreLabel: '数据库',
        bgGradient: 'linear-gradient(135deg, #2a1a1a 0%, #1a0a0a 100%)',
        phoneColor: 'linear-gradient(135deg, #1a1a1a 0%, #000000 100%)',
        link: '/pages/phone/detail'
      }
    ])

    const gridList = ref([
      { id: 'perf', label: '综合性能', icon: '🚀', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/category/category' },
      { id: 'battery', label: '续航', icon: '🔋', iconBg: 'rgba(255, 107, 53, 0.15)', path: '/pages/category/category' },
      { id: 'charge', label: '充电 屏幕', icon: '⚡', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/category/category' },
      { id: 'phone', label: '机型', icon: '📱', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/phone/list' },
      { id: 'cpu', label: '处理器性能', icon: '🧠', iconBg: 'rgba(255, 107, 53, 0.15)', path: '/pages/category/category' },
      { id: 'flash', label: '闪小白', icon: '⚙️', iconBg: 'rgba(74, 222, 128, 0.15)', path: '/pages/category/category' }
    ])

    const phoneList = ref([
      {
        id: 1,
        name: 'REDMI K90 至尊版',
        brand: 'REDMI',
        tags: ['天玑9400+', '5500mAh', 'IP68'],
        bgColor: 'linear-gradient(135deg, #0d2e2e 0%, #1a4040 100%)',
        imageColor: 'linear-gradient(135deg, #2a4a4a 0%, #1a3030 100%)'
      },
      {
        id: 2,
        name: '荣耀 X80 Pro Max',
        brand: 'HONOR',
        tags: ['骁龙8 Gen4', '6000mAh', '100W'],
        bgColor: 'linear-gradient(135deg, #1a2e1a 0%, #2a4a2a 100%)',
        imageColor: 'linear-gradient(135deg, #3a4a3a 0%, #1a2a1a 100%)'
      },
      {
        id: 3,
        name: 'iQOO Neo11 Pro',
        brand: 'iQOO',
        tags: ['天玑9300+', '5000mAh', '120W'],
        bgColor: 'linear-gradient(135deg, #2e1a2e 0%, #4a2a4a 100%)',
        imageColor: 'linear-gradient(135deg, #4a3a4a 0%, #2a1a2a 100%)'
      },
      {
        id: 4,
        name: 'realme GT7 Pro',
        brand: 'realme',
        tags: ['骁龙8 Gen4', '5800mAh', '100W'],
        bgColor: 'linear-gradient(135deg, #1a1a2e 0%, #2a2a4a 100%)',
        imageColor: 'linear-gradient(135deg, #3a3a4a 0%, #1a1a2a 100%)'
      }
    ])

    onLoad(() => {
      // 获取系统信息
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn('获取系统信息失败:', e)
      }
    })

    onShow(() => {
      console.log('首页显示')
    })

    onPullDownRefresh(() => {
      console.log('下拉刷新')
      setTimeout(() => {
        uni.stopPullDownRefresh()
        uni.showToast({ title: '已刷新', icon: 'success', duration: 1500 })
      }, 800)
    })

    // 事件处理
    const onBannerTap = (item) => {
      if (!item) return
      // 跳转到详情页
      uni.navigateTo({
        url: `/pages/phone/detail?id=${item.id}&name=${encodeURIComponent(item.model)}&brand=${encodeURIComponent(item.brand)}&price=${item.price || 0}`
      })
    }

    const onGridTap = (item) => {
      if (!item) return
      if (item.path) {
        uni.navigateTo({ url: item.path })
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
        url: `/pages/phone/detail?id=${phone.id}&name=${encodeURIComponent(phone.name)}`
      })
    }

    const goSearch = () => {
      // uni.showToast({ title: '搜索功能开发中', icon: 'none' })
      uni.navigateTo({ url: '/pages/phone/list' })
    }

    return {
      statusBarHeight,
      bannerList,
      gridList,
      phoneList,
      onBannerTap,
      onGridTap,
      goMorePhone,
      goPhoneDetail,
      goSearch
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
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background-color: #000000;
  position: fixed;
  top: 100rpx;
  left: 0;
  right: 0;
  z-index: 1000;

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

/* 轮播图 */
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
  margin-bottom: 20rpx;
}

.banner-score {
  display: flex;
  align-items: center;
  background-color: rgba(255, 107, 53, 0.2);
  border: 1rpx solid rgba(255, 107, 53, 0.4);
  border-radius: 30rpx;
  padding: 8rpx 20rpx;
  align-self: flex-start;
  display: inline-flex;
  width: auto;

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

/* 3x2 网格菜单 */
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
}

.grid-label {
  font-size: 24rpx;
  color: #cccccc;
  text-align: center;
}

/* 最新数据更新区域 */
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

/* 卡片列表 */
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
</style>
