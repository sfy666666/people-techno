<template>
  <view class="benchmark-rank-page">

    <!-- 排序 Tab -->
    <view class="sort-tabs">
      <view
        v-for="tab in sortTabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: currentSort === tab.value }"
        @tap="changeSort(tab.value)"
      >
        <text class="tab-text">{{ tab.label }}</text>
      </view>
    </view>

    <!-- 榜单列表 -->
    <scroll-view scroll-y class="rank-list" :style="{ height: 'calc(100vh - ' + (navHeight - 50) + 'px)' }">
      <view v-for="(item, index) in rankList" :key="item.id" @tap="goDetail(item)">
        <view class="rank-item">
          <!-- 排名数字 -->
          <view class="rank-num" :class="{ 'top3': index < 3 }">
            <text v-if="index < 3" class="rank-icon">{{ ['🥇', '🥈', '🥉'][index] }}</text>
            <text v-else>{{ String(index + 1).padStart(2, '0') }}</text>
          </view>

          <!-- 手机信息 -->
          <view class="phone-info">
            <image v-if="item.coverImage" :src="item.coverImage" class="phone-img" mode="aspectFill" />
            <view v-else class="phone-img-placeholder" :style="{ background: item.bgColor || '#1a1a1a' }">
              <view class="camera-dots">
                <view class="dot"></view>
                <view class="dot"></view>
                <view class="dot"></view>
              </view>
            </view>
            <view class="phone-detail">
              <text class="phone-name">{{ item.name }}</text>
              <text class="phone-spec">{{ item.spec }}</text>
            </view>
          </view>

          <!-- 分数 -->
          <view class="score-wrap">
            <text class="score-value">{{ formatScore(item.currentScore) }}</text>
            <text class="score-unit">分</text>
          </view>

          <!-- 信息图标 -->
          <view class="info-btn" @tap.stop="showInfo(item)">
            <text class="info-icon">ℹ</text>
          </view>
        </view>
        <!-- 分数进度条 -->
        <view class="score-bar">
          <view class="bar-bg">
            <view class="bar-fill" :style="{
              width: (item.currentScore / maxScore * 100) + '%',
              background: getBarColor(index)
            }">
              <text class="bar-score-text">{{ formatScore(item.currentScore) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部提示 -->
      <view class="list-footer">
        <text>— 共 {{ rankList.length }} 款机型 —</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { api } from '../../utils/request.js'

export default {
  setup() {
    const statusBarHeight = ref(44)
    const navHeight = computed(() => statusBarHeight.value + 50)
    const rankList = ref([])
    const loading = ref(false)
    const currentSort = ref('single_core') // single_core | multi_core | antutu

    const sortTabs = [
      { label: '单核', value: 'single_core' },
      { label: '多核', value: 'multi_core' },
      { label: '安兔兔', value: 'antutu' }
    ]

    // 计算当前排序字段下的最大分数
    const maxScore = computed(() => {
      if (rankList.value.length === 0) return 1
      return Math.max(...rankList.value.map(item => item.currentScore))
    })

    // 格式化分数（加千分位）
    const formatScore = (score) => {
      if (!score && score !== 0) return '--'
      return Number(score).toLocaleString()
    }

    // 获取进度条颜色
    const getBarColor = (index) => {
      if (index === 0) return 'linear-gradient(90deg, #FF6B6B, #FF8E8E)'
      if (index === 1) return 'linear-gradient(90deg, #FFA500, #FFB347)'
      if (index === 2) return 'linear-gradient(90deg, #FFD700, #FFE44D)'
      return 'linear-gradient(90deg, #4ADE80, #86EFAC)'
    }

    // 加载处理器排行数据
    const loadRankData = async () => {
      loading.value = true
      try {
        const list = await api.getBenchmarkRank(currentSort.value)
        rankList.value = (list || []).map((phone) => {
          // 取当前排序字段对应的分数（后端返回 camelCase）
          const scoreMap = {
            single_core: phone.singleCore,
            multi_core: phone.multiCore,
            antutu: phone.antutu
          }
          return {
            id: phone.id,
            name: phone.name,
            spec: phone.spec || '',
            singleCore: phone.singleCore || 0,
            multiCore: phone.multiCore || 0,
            antutu: phone.antutu || 0,
            currentScore: scoreMap[currentSort.value] || 0,
            processor: phone.processor || '',
            memoryConfig: phone.memoryConfig || '',
            bgColor: phone.bgColor || phone.imageColor,
            coverImage: phone.coverImage
          }
        })
      } catch (err) {
        console.error('加载处理器排行失败:', err)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        loading.value = false
      }
    }

    // 切换排序
    const changeSort = (sortType) => {
      currentSort.value = sortType
      loadRankData()
    }

    // 跳转到详情页
    const goDetail = (item) => {
      uni.navigateTo({
        url: `/pages/phone/detail?id=${item.id}&name=${encodeURIComponent(item.name)}&brand=${encodeURIComponent(item.brand)}`
      })
    }

    // 显示信息
    const showInfo = (item) => {
      const lines = [
        `处理器: ${item.processor || '未知'}`,
        `内存: ${item.memoryConfig || '未知'}`,
        `单核: ${formatScore(item.singleCore)}`,
        `多核: ${formatScore(item.multiCore)}`,
        `安兔兔: ${formatScore(item.antutu)}`
      ]
      uni.showModal({
        title: item.name,
        content: lines.join('\n'),
        showCancel: false
      })
    }

    onLoad(() => {
      const sysInfo = uni.getSystemInfoSync()
      statusBarHeight.value = sysInfo.statusBarHeight || 20
      loadRankData()
    })

    return {
      statusBarHeight,
      navHeight,
      rankList,
      loading,
      sortTabs,
      currentSort,
      maxScore,
      formatScore,
      getBarColor,
      changeSort,
      goDetail,
      showInfo
    }
  }
}
</script>

<style lang="scss" scoped>
.benchmark-rank-page {
  min-height: 100vh;
  background-color: #0a0a0a;
}

.sort-tabs {
  display: flex;
  background-color: #141414;
  padding: 8px 12px;
  gap: 8px;
  position: sticky;
  top: 0;
  z-index: 90;
}

.tab-item {
  flex: 1;
  height: 32px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1a1a1a;
  transition: all 0.2s;
}

.tab-item.active {
  background: linear-gradient(135deg, #FF6B6B, #FF8E8E);
  .tab-text {
    color: #fff;
    font-weight: 600;
  }
}

.tab-text {
  color: #888;
  font-size: 13px;
}

.rank-list {
  padding: 0 12px 20px;
}

.rank-item {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.rank-num {
  width: 32px;
  text-align: center;
  color: #666;
  font-size: 14px;
  font-weight: 600;
}

.rank-num.top3 {
  font-size: 16px;
}

.rank-icon {
  font-size: 18px;
}

.phone-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.phone-img,
.phone-img-placeholder {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  flex-shrink: 0;
}

.phone-img-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.camera-dots {
  display: flex;
  gap: 3px;
}

.dot {
  width: 4px;
  height: 4px;
  background-color: #333;
  border-radius: 50%;
}

.phone-detail {
  flex: 1;
  min-width: 0;
}

.phone-name {
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.phone-spec {
  color: #888;
  font-size: 11px;
  display: block;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.score-wrap {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin-right: 4px;
  flex-shrink: 0;
}

.score-value {
  color: #FF6B6B;
  font-size: 16px;
  font-weight: 700;
}

.score-unit {
  color: #FF6B6B;
  font-size: 11px;
  opacity: 0.7;
}

.info-btn {
  width: 20px;
  height: 20px;
  border: 1px solid #666;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-icon {
  color: #888;
  font-size: 11px;
}

.score-bar {
  width: 100%;
  flex-shrink: 0;
  text-align: right;
}

.bar-bg {
  height: 20px;
  background-color: #1a1a1a;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 6px;
  box-sizing: border-box;
  overflow: visible;
}

.bar-score-text {
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.list-footer {
  text-align: center;
  padding: 20px 0;
  color: #666;
  font-size: 12px;
}
</style>
