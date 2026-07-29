<template>
  <view class="news-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
    <view class="nav-bar">
      <view class="nav-title">热搜榜单</view>
    </view>

    <!-- 最新动态 -->
      <view class="news-section">
        <view class="section-header">
          <view class="section-title">
            <text class="title-icon">📰</text>
            <text>数据库动态</text>
          </view>
          <view class="more-link" @tap="goNews" v-if="!newsExpanded && newsList.length >= 4">更多 ›</view>
          <view class="more-link" @tap="collapseNews" v-if="newsExpanded">收起 ‹</view>
        </view>

        <view v-if="newsLoading" class="news-skeleton">
          <view v-for="i in 3" :key="i" class="news-skeleton-item">
            <view class="skeleton-dot"/>
            <view class="skeleton-content">
              <view class="skeleton-title"/>
              <view class="skeleton-date"/>
            </view>
          </view>
        </view>

        <view v-else class="news-timeline">
          <view
            v-for="(item, index) in newsList"
            :key="item.id"
            class="news-item"
            @tap="onNewsTap(item)"
          >
            <view class="news-dot" :class="{ first: index === 0 }"></view>
            <view class="news-content">
              <view class="news-header">
                <text class="news-title">{{ item.title }}</text>
                <text class="news-date">{{ formatDate(item.publishTime) }}</text>
              </view>
              <view class="news-summary" v-if="item.summary">{{ item.summary }}</view>
            </view>
          </view>
        </view>
      </view>

    <!-- 分类 Tab -->
    <view class="news-tabs">
      <view
        v-for="tab in tabs"
        :key="tab.id"
        class="tab-item"
        :class="{ active: currentTab === tab.id }"
        @tap="switchTab(tab.id)"
      >
        <text>{{ tab.label }}</text>
        <view v-if="currentTab === tab.id" class="tab-line"></view>
      </view>
    </view>

    <!-- 列表 -->
    <scroll-view scroll-y class="rank-scroll">
      <view v-if="loading" class="rank-list">
        <view v-for="i in 6" :key="i" class="rank-row skeleton-row">
          <view class="skeleton-rank"/>
          <view class="skeleton-name"/>
          <view class="skeleton-heat"/>
        </view>
      </view>

      <view v-else class="rank-list">
        <view
          v-for="item in rankList"
          :key="item.id"
          class="rank-row"
          :class="{ 'top-three': item.rankNo <= 3, 'has-detail': item.phoneId }"
          @tap="onItemTap(item)"
        >
          <!-- 排名数字 -->
          <view class="rank-no" :class="['rank-' + item.rankNo]">{{ item.rankNo }}</view>

          <!-- 火苗图标(前3) -->
          <view v-if="item.icon === 'fire'" class="rank-icon">🔥</view>
          <view v-else-if="item.icon === 'flame'" class="rank-icon">🟠</view>
          <view v-else class="rank-icon"></view>

          <!-- 机型名 -->
          <view class="rank-name">{{ item.brand + ' ' + item.phoneName }}</view>

          <!-- 热度 -->
          <view class="rank-heat">
            <text class="heat-icon">♨</text>
            <text class="heat-num">{{ formatHeat(item.heat) }}</text>
          </view>

          <!-- 跳转箭头 (仅可跳转的) -->
          <view v-if="item.phoneId" class="rank-arrow">›</view>
        </view>

        <view class="list-footer">
          <text>— 仅展示 Top {{ rankList.length }} —</text>
        </view>
      </view>

      

      <view class="safe-bottom"></view>
    </scroll-view>
  </view>
</template>

<script>
import { ref } from 'vue'
import { onShow ,onLoad} from '@dcloudio/uni-app'
import { api } from '../../utils/request.js'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const loading = ref(true)
    const currentTab = ref('today')
    const rankList = ref([])
    const newsLoading = ref(false)
    const newsList = ref([])
    const newsExpanded = ref(false)

    const tabs = [
      { id: 'today', label: '本日热搜' },
      { id: 'week', label: '本周热搜' },
    ]

    onLoad(() => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn(e)
      }
    })

    const loadRank = async () => {
      loading.value = true
      try {
        const data = await api.getHotRank(currentTab.value)
        rankList.value = (data || []).map(x => ({
          id: x.id,
          phoneId: x.phoneId,
          phoneName: x.phoneName,
          brand: x.brand,
          rankNo: x.rankNo,
          heat: x.heat,
          icon: x.icon || '',
          period: x.period,
        }))
      } catch (e) {
        console.error('加载热搜榜失败:', e)
        uni.showToast({ title: '加载失败', icon: 'none' })
        rankList.value = []
      } finally {
        loading.value = false
      }
    }

    const switchTab = (id) => {
      if (currentTab.value === id) return
      currentTab.value = id
      loadRank()
    }

    // 热度数字格式化: 7424 -> "7424", 42180 -> "4.2w"
    const formatHeat = (n) => {
      if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w'
      return String(n)
    }

    const onItemTap = (item) => {
      if (item.phoneId) {
        uni.navigateTo({ url: `/pages/phone/detail?id=${item.phoneId}&name=${encodeURIComponent(item.phoneName)}&brand=${encodeURIComponent(item.brand)}` })
      } else {
        uni.showToast({ title: `${item.phoneName} 详情即将上线`, icon: 'none' })
      }
    }

    // 加载最新动态（默认4条）
    const loadNews = async () => {
      newsLoading.value = true
      try {
        const list = await api.getNews({ limit: 4 })
        newsList.value = list || []
      } catch (e) {
        console.error('加载动态失败:', e)
        newsList.value = []
      } finally {
        newsLoading.value = false
      }
    }

    // 格式化日期
    const formatDate = (dateStr) => {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      const now = new Date()
      const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
      if (diffDays === 0) return '今天'
      if (diffDays === 1) return '昨天'
      if (diffDays < 7) return `${diffDays}天前`
      return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
    }

    // 点击动态
    const onNewsTap = (item) => {
      if (item.url) {
        uni.navigateTo({ url: `/pages/news/detail?id=${item.id}` })
      }
    }

    // 展开全部动态
    const goNews = async () => {
      if (newsExpanded.value) return
      newsLoading.value = true
      try {
        const list = await api.getNews({ limit: 100 })
        newsList.value = list || []
        newsExpanded.value = true
      } catch (e) {
        console.error('加载全部动态失败:', e)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        newsLoading.value = false
      }
    }

    // 收起动态（回到4条）
    const collapseNews = () => {
      newsList.value = newsList.value.slice(0, 4)
      newsExpanded.value = false
    }

    onShow(() => {
      loadRank()
      loadNews()
    })

    return {
      statusBarHeight,
      loading,
      currentTab,
      tabs,
      rankList,
      switchTab,
      formatHeat,
      onItemTap,
      newsLoading,
      newsList,
      newsExpanded,
      collapseNews,
      formatDate,
      onNewsTap,
      goNews,
    }
  },
}
</script>

<style lang="scss" scoped>
.news-page {
  min-height: 100vh;
  background-color: #000000;
  overflow-x: hidden;
  width: 100%;
  box-sizing: border-box;
}

.status-bar {
  width: 100%;
  background-color: #000000;
}

.nav-bar {
  display: flex; align-items: center; justify-content: center;
  padding: 20rpx 30rpx;
  background-color: #000000;
  .nav-title { font-size: 32rpx; font-weight: 600; color: #ffffff; }
}

.news-tabs {
  display: flex; align-items: center;
  padding: 0 30rpx;
  background-color: #000000;
  border-bottom: 1rpx solid #1a1a1a;
  position: sticky; top: 0; z-index: 10;
}

.tab-item {
  position: relative;
  padding: 24rpx 0;
  margin-right: 40rpx;
  font-size: 28rpx;
  color: #666666;
  transition: color 0.2s;
  &.active { color: #4ade80; font-weight: 600; }
  .tab-line {
    position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
    width: 40rpx; height: 4rpx;
    background-color: #4ade80; border-radius: 2rpx;
  }
}

.rank-scroll {
  height: calc(100vh - 180rpx);
  padding: 20rpx 30rpx;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

.rank-list {
  display: flex; flex-direction: column;
}

.rank-row {
  display: flex; align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #1a1a1a;
  transition: background-color 0.2s;
  &:active { background-color: #0a0a0a; }
}

.rank-arrow {
  flex-shrink: 0;
  margin-left: 12rpx;
  font-size: 32rpx; line-height: 1;
  color: #555555;
  font-weight: 300;
}

.has-detail {
  .rank-name { color: #ffffff; }
}

.rank-no {
  width: 60rpx;
  font-size: 30rpx; font-weight: 700;
  text-align: center;
  flex-shrink: 0;
  color: #666666;
  font-family: 'DIN Alternate', sans-serif;
}

.rank-1 { color: #ef4444; }   /* 红 */
.rank-2 { color: #f97316; }   /* 橙 */
.rank-3 { color: #eab308; }   /* 黄 */

.rank-icon {
  width: 40rpx;
  text-align: center;
  font-size: 28rpx;
  flex-shrink: 0;
}

.rank-name {
  flex: 1;
  font-size: 28rpx; color: #ffffff;
  margin-left: 16rpx;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.rank-heat {
  display: flex; align-items: center;
  flex-shrink: 0;
  font-size: 24rpx;
  color: #999999;
  .heat-icon { color: #f97316; margin-right: 6rpx; font-size: 22rpx; }
  .heat-num { color: #999999; font-weight: 500; }
}

.list-footer {
  text-align: center;
  padding: 60rpx 0 40rpx;
  font-size: 22rpx;
  color: #555555;
}

/* 骨架屏 */
.skeleton-row {
  pointer-events: none;
  .skeleton-rank, .skeleton-name, .skeleton-heat {
    background: linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 8rpx;
  }
  .skeleton-rank { width: 40rpx; height: 32rpx; margin-right: 20rpx; }
  .skeleton-name { flex: 1; height: 30rpx; margin-right: 20rpx; }
  .skeleton-heat { width: 100rpx; height: 26rpx; }
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* 最新动态 */
.news-section {
  margin-top: 40rpx;
  padding: 0 10rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  .title-icon {
    margin-right: 12rpx;
    font-size: 32rpx;
  }
}

.more-link {
  font-size: 24rpx;
  color: #4ade80;
  padding: 8rpx 16rpx;
}

/* 动态骨架屏 */
.news-skeleton {
  padding-left: 20rpx;
}
.news-skeleton-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 32rpx;
  .skeleton-dot {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    background: #1a1a1a;
    margin-right: 20rpx;
    margin-top: 8rpx;
    flex-shrink: 0;
  }
  .skeleton-content {
    flex: 1;
  }
  .skeleton-title {
    height: 28rpx;
    width: 70%;
    background: #1a1a1a;
    border-radius: 4rpx;
    margin-bottom: 12rpx;
  }
  .skeleton-date {
    height: 22rpx;
    width: 120rpx;
    background: #1a1a1a;
    border-radius: 4rpx;
  }
}

/* 时间线 */
.news-timeline {
  position: relative;
  padding-left: 20rpx;
  &::before {
    content: '';
    position: absolute;
    left: 27rpx;
    top: 16rpx;
    bottom: 20rpx;
    width: 2rpx;
    background: linear-gradient(180deg, #4ade80 0%, #1a1a1a 100%);
  }
}

.news-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 32rpx;
  &:active {
    opacity: 0.7;
  }
}

.news-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #333333;
  margin-right: 20rpx;
  margin-top: 8rpx;
  flex-shrink: 0;
  position: relative;
  z-index: 1;
  &.first {
    background: #4ade80;
    box-shadow: 0 0 8rpx rgba(74, 222, 128, 0.5);
  }
}

.news-content {
  flex: 1;
  padding-right: 20rpx;
}

.news-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.news-title {
  font-size: 28rpx;
  color: #ffffff;
  font-weight: 500;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 20rpx;
}

.news-date {
  font-size: 22rpx;
  color: #666666;
  flex-shrink: 0;
}

.news-summary {
  font-size: 24rpx;
  color: #888888;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.safe-bottom {
  height: 40rpx;
}
</style>