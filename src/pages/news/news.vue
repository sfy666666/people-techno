<template>
  <view class="news-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

    <view class="nav-bar">
      <view class="nav-title">最新动态</view>
    </view>

    <!-- 顶部 Tab 分类 -->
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
    <scroll-view scroll-y class="news-scroll">
      <view class="news-list">
        <view
          v-for="item in filteredNews"
          :key="item.id"
          class="news-item"
          @tap="onNewsTap(item)"
        >
          <view class="news-thumb" :style="{ background: item.thumbColor }">
            <text class="news-thumb-icon">{{ item.icon }}</text>
          </view>
          <view class="news-content">
            <view class="news-title">{{ item.title }}</view>
            <view class="news-summary">{{ item.summary }}</view>
            <view class="news-meta">
              <text class="news-time">{{ item.time }}</text>
              <text class="news-views">👁 {{ item.views }}</text>
            </view>
          </view>
        </view>

        <view class="empty-tip" v-if="filteredNews.length === 0">
          <text>暂无数据</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const currentTab = ref('all')

    const tabs = ref([
      { id: 'all', label: '全部' },
      { id: 'new', label: '新机' },
      { id: 'test', label: '测评' },
      { id: 'news', label: '资讯' }
    ])

    const newsList = ref([
      { id: 1, type: 'new', icon: '📱', title: 'REDMI K90 至尊版发布：天玑 9400+ 加持', summary: 'REDMI 正式发布 K90 至尊版，搭载天玑 9400+ 处理器，配备 5500mAh 大电池...', time: '2 小时前', views: '12.3k', thumbColor: 'linear-gradient(135deg, #0d2e2e, #1a4040)' },
      { id: 2, type: 'test', icon: '🔋', title: '小米 15 Ultra 续航测试结果出炉', summary: '经过 5 小时重度使用测试，小米 15 Ultra 剩余电量 47%，表现优秀...', time: '5 小时前', views: '8.7k', thumbColor: 'linear-gradient(135deg, #1a2e1a, #2a4a2a)' },
      { id: 3, type: 'new', icon: '🚀', title: '骁龙 8 Gen4 跑分曝光：性能再创新高', summary: '高通骁龙 8 Gen4 在 GeekBench 6 中单核跑分 3200+，多核 10500+...', time: '昨天', views: '23.5k', thumbColor: 'linear-gradient(135deg, #2e1a2e, #4a2a4a)' },
      { id: 4, type: 'news', icon: '📢', title: 'iPhone 17 Pro 系列或将采用全新散热设计', summary: '据供应链消息，苹果将在 iPhone 17 Pro 上首次采用双层石墨烯散热...', time: '昨天', views: '15.2k', thumbColor: 'linear-gradient(135deg, #2a2a1a, #4a4a2a)' },
      { id: 5, type: 'test', icon: '⚡', title: '200W 快充实测：15 分钟充满 5000mAh', summary: '我们测试了某品牌最新 200W 快充方案，从 0 到 100% 仅需 14 分 38 秒...', time: '2 天前', views: '9.8k', thumbColor: 'linear-gradient(135deg, #1a2a2a, #2a3a3a)' },
      { id: 6, type: 'new', icon: '✨', title: '华为 Mate 70 系列入网：麒麟 9100 回归', summary: '华为 Mate 70 系列已通过工信部入网认证，预计 11 月正式发布...', time: '3 天前', views: '45.6k', thumbColor: 'linear-gradient(135deg, #2a1a1a, #4a2a2a)' },
      { id: 7, type: 'news', icon: '💎', title: '三星 Galaxy S25 Ultra 渲染图曝光', summary: 'OnLeaks 曝光了三星 Galaxy S25 Ultra 的高清渲染图，机身更加方正...', time: '3 天前', views: '18.9k', thumbColor: 'linear-gradient(135deg, #1a1a2e, #2a2a4a)' }
    ])

    const filteredNews = computed(() => {
      if (currentTab.value === 'all') return newsList.value
      return newsList.value.filter(n => n.type === currentTab.value)
    })

    onLoad(() => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn(e)
      }
    })

    const onNewsTap = (item) => {
      uni.showToast({ title: `查看: ${item.title.substring(0, 12)}...`, icon: 'none' })
    }

    return {
      statusBarHeight,
      currentTab,
      tabs,
      newsList,
      filteredNews,
      onNewsTap
    }
  }
}
</script>

<style lang="scss" scoped>
.news-page {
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
  justify-content: center;
  padding: 20rpx 30rpx;
  background-color: #000000;

  .nav-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #ffffff;
  }
}

.news-tabs {
  display: flex;
  align-items: center;
  padding: 0 30rpx;
  background-color: #000000;
  border-bottom: 1rpx solid #1a1a1a;
  position: sticky;
  top: 0;
  z-index: 10;
}

.tab-item {
  position: relative;
  padding: 24rpx 0;
  margin-right: 40rpx;
  font-size: 28rpx;
  color: #666666;
  transition: color 0.2s;

  &.active {
    color: #4ade80;
    font-weight: 600;
  }

  .tab-line {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 40rpx;
    height: 4rpx;
    background-color: #4ade80;
    border-radius: 2rpx;
  }
}

.news-scroll {
  height: calc(100vh - 200rpx);
  padding: 20rpx 30rpx;
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.news-item {
  display: flex;
  background-color: #0a0a0a;
  border-radius: 20rpx;
  padding: 24rpx;
  border: 1rpx solid #1a1a1a;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}

.news-thumb {
  width: 160rpx;
  height: 160rpx;
  border-radius: 16rpx;
  margin-right: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  .news-thumb-icon {
    font-size: 60rpx;
  }
}

.news-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.news-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 10rpx;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-summary {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 12rpx;
}

.news-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .news-time, .news-views {
    font-size: 22rpx;
    color: #666666;
  }
}

.empty-tip {
  text-align: center;
  padding: 100rpx 0;
  color: #666666;
  font-size: 26rpx;
}
</style>
