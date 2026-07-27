<template>
  <view class="battery-rank-page">

    <!-- 榜单列表 -->
    <scroll-view scroll-y class="rank-list" :style="{ height: 'calc(100vh - ' + (10) + 'px)' }">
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

          <!-- 信息图标 -->
          <view class="info-btn" @tap.stop="showInfo(item)">
            <text class="info-icon">ℹ</text>
          </view>
        </view>
        <!-- 续航时长进度条 -->
        <view class="battery-bar">
          <view class="bar-bg">
            <view class="bar-fill" :style="{
              width: (item.duration / maxDuration * 100) + '%',
              background: getBarColor(index)
            }">
              <text class="duration-text">{{ item.duration }}小时</text>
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
    const rankList = ref([])
    const loading = ref(false)

    // 计算最大续航时长用于进度条
    const maxDuration = computed(() => {
      if (rankList.value.length === 0) return 10
      return Math.max(...rankList.value.map(item => item.duration))
    })

    // 获取进度条颜色
    const getBarColor = (index) => {
      if (index === 0) return 'linear-gradient(90deg, #8B5CF6, #A78BFA)'
      if (index === 1) return 'linear-gradient(90deg, #6366F1, #818CF8)'
      if (index === 2) return 'linear-gradient(90deg, #3B82F6, #60A5FA)'
      return 'linear-gradient(90deg, #4ADE80, #86EFAC)'
    }

    // 加载续航排行数据（真实数据库：按视频播放时长降序）
    const loadRankData = async () => {
      loading.value = true
      try {
        const list = await api.getBatteryRank()
        rankList.value = (list || []).map((phone) => ({
          id: phone.id,
          name: phone.name,
          spec: phone.spec || '',
          duration: phone.duration,
          bgColor: phone.bgColor || phone.imageColor,
          coverImage: phone.coverImage
        }))
      } catch (err) {
        console.error('加载续航排行失败:', err)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        loading.value = false
      }
    }

    // 返回上一页
    const goBack = () => {
      uni.navigateBack()
    }

    // 跳转到详情页
    const goDetail = (item) => {
      uni.navigateTo({
        url: `/pages/phone/detail?id=${item.id}&name=${encodeURIComponent(item.name)}&brand=${encodeURIComponent(item.brand)}`
      })
    }

    // 显示信息
    const showInfo = (item) => {
      uni.showModal({
        title: item.name,
        content: `续航时长: ${item.duration}小时\n${item.spec}`,
        showCancel: false
      })
    }

    onLoad(() => {
      // 获取状态栏高度
      const sysInfo = uni.getSystemInfoSync()
      statusBarHeight.value = sysInfo.statusBarHeight || 20

      loadRankData()
    })

    return {
      statusBarHeight,
      rankList,
      loading,
      maxDuration,
      getBarColor,
      goBack,
      goDetail,
      showInfo
    }
  }
}
</script>

<style lang="scss" scoped>
.battery-rank-page {
  min-height: 100vh;
  background-color: #0a0a0a;
}

.nav-bar {
  background-color: #0a0a0a;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-content {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}

.back-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  color: #fff;
  font-size: 20px;
}

.nav-title {
  color: #fff;
  font-size: 17px;
  font-weight: 600;
}

.nav-right {
  min-width: 60px;
  text-align: right;
}

.unit-label {
  color: #888;
  font-size: 12px;
}

.rank-list {
  padding: 0 12px 20px;
}

.rank-item {
  // background-color: #141414;
  // border-radius: 12px;
  // padding: 12px 16px;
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

.battery-bar {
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

.duration-text {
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
