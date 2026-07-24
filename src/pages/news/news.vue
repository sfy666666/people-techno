<template>
  <view class="news-page">
    <view class="nav-bar">
      <view class="nav-title">最新动态</view>
    </view>

    <!-- 分类 Tab -->
    <view class="news-tabs">
      <view
        v-for="tab in tabs"
        :key="tab.id"
        class="tab-item"
        :class="{ active: currentTab === tab.id }"
        @tap="currentTab = tab.id"
      >
        <text>{{ tab.label }}</text>
        <view v-if="currentTab === tab.id" class="tab-line"></view>
      </view>
    </view>

    <!-- 动态列表 -->
    <scroll-view scroll-y class="news-scroll" @scrolltolower="loadMore">
      <!-- 骨架屏 -->
      <view v-if="loading && newsList.length === 0" class="news-list">
        <view v-for="i in 5" :key="i" class="news-item skeleton-item">
          <view class="skeleton-thumb"/>
          <view class="news-content">
            <view class="skeleton-line" style="width:90%;height:30rpx;margin-bottom:12rpx"/>
            <view class="skeleton-line" style="width:70%;height:24rpx;margin-bottom:12rpx"/>
            <view class="skeleton-line" style="width:50%;height:22rpx"/>
          </view>
        </view>
      </view>

      <!-- 数据列表 -->
      <view v-else class="news-list">
        <view
          v-for="item in filteredNews"
          :key="item.id"
          class="news-item"
          @tap="onNewsTap(item)"
        >
          <view class="news-thumb" :style="{ background: item.bgColor || '#1a1a1a' }">
            <text class="news-thumb-icon">{{ item.icon || '📱' }}</text>
          </view>
          <view class="news-content">
            <view class="news-title">{{ item.title }}</view>
            <view class="news-summary">{{ item.summary || item.content }}</view>
            <view class="news-meta">
              <text class="news-time">{{ item.time || item.createTime || '' }}</text>
              <text class="news-views">👁 {{ item.views || 0 }}</text>
            </view>
          </view>
        </view>

        <view class="empty-tip" v-if="!loading && filteredNews.length === 0">
          <text>暂无数据</text>
        </view>
      </view>

      <view class="list-footer" v-if="!loading && newsList.length > 0">
        <text>— 共 {{ filteredNews.length }} 条 —</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '../../utils/request.js'

export default {
  setup() {
    const loading = ref(true)
    const currentTab = ref('all')
    const newsList = ref([])

    const tabs = [
      { id: 'all', label: '全部' },
      { id: 'new', label: '新机' },
      { id: 'test', label: '测评' },
      { id: 'news', label: '资讯' },
    ]

    const loadNews = async () => {
      loading.value = true
      try {
        const data = await api.getNews({ page: 1, size: 50 })
        newsList.value = (data.records || []).map(n => ({
          id: n.id,
          title: n.title || '',
          content: n.content || '',
          summary: n.summary || (n.content || '').substring(0, 60),
          type: n.type || 'news',
          icon: getIconByType(n.type),
          time: formatTime(n.createTime),
          views: n.views || 0,
          bgColor: n.bgColor || '#1a1a1a',
        }))
      } catch (e) {
        console.error('加载新闻失败:', e)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        loading.value = false
      }
    }

    const getIconByType = (type) => {
      const map = { new: '📱', test: '🔋', news: '📢' }
      return map[type] || '📰'
    }

    const formatTime = (time) => {
      if (!time) return ''
      const d = new Date(time)
      const now = new Date()
      const diff = Math.floor((now - d) / 1000)
      if (diff < 60) return '刚刚'
      if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`
      if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`
      if (diff < 172800) return '昨天'
      return `${d.getMonth() + 1}月${d.getDate()}日`
    }

    const filteredNews = computed(() => {
      if (currentTab.value === 'all') return newsList.value
      return newsList.value.filter(n => n.type === currentTab.value)
    })

    const loadMore = () => {
      // 预留分页扩展
    }

    onLoad(() => {
      loadNews()
    })

    const onNewsTap = (item) => {
      uni.showModal({
        title: item.title,
        content: item.content || item.summary,
        showCancel: false,
        confirmText: '我知道了',
      })
    }

    return {
      loading,
      currentTab,
      tabs,
      newsList,
      filteredNews,
      onNewsTap,
      loadMore,
    }
  },
}
</script>

<style lang="scss" scoped>
.news-page {
  min-height: 100vh;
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

.news-scroll {
  height: calc(100vh - 180rpx);
  padding: 20rpx 30rpx;
}

.news-list {
  display: flex; flex-direction: column; gap: 24rpx;
}

.news-item {
  display: flex;
  background-color: #0a0a0a;
  border-radius: 20rpx;
  padding: 24rpx;
  border: 1rpx solid #1a1a1a;
  transition: transform 0.2s;
  &:active { transform: scale(0.98); }
}

.news-thumb {
  width: 160rpx; height: 160rpx;
  border-radius: 16rpx; margin-right: 24rpx;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  .news-thumb-icon { font-size: 60rpx; }
}

.news-content {
  flex: 1; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden;
}

.news-title {
  font-size: 30rpx; font-weight: 600; color: #ffffff;
  margin-bottom: 10rpx;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}

.news-summary {
  font-size: 24rpx; color: #999999; line-height: 1.5;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  margin-bottom: 12rpx;
}

.news-meta {
  display: flex; align-items: center; justify-content: space-between;
  .news-time, .news-views { font-size: 22rpx; color: #666666; }
}

.empty-tip {
  text-align: center; padding: 100rpx 0;
  color: #666666; font-size: 26rpx;
}

.list-footer {
  text-align: center; padding: 40rpx 0 20rpx;
  font-size: 22rpx; color: #555555;
}

/* 骨架屏 */
.skeleton-item {
  pointer-events: none;
}

.skeleton-thumb {
  width: 160rpx; height: 160rpx; border-radius: 16rpx; margin-right: 24rpx; flex-shrink: 0;
  background: linear-gradient(90deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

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
