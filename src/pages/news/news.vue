<template>
  <view class="news-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
    <view class="nav-bar">
      <view class="nav-title">热搜榜单</view>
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
          <view class="rank-name">{{ item.phoneName }}</view>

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

    onShow(() => {
      loadRank()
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
    }
  },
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
</style>