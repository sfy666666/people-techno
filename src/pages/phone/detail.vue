<template>
  <view class="phone-detail-page">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-wrap">
      <text class="loading-text">加载中...</text>
    </view>

    <!-- Hero 区 -->
    <view class="hero-section" :style="{ paddingTop: (statusBarHeight + 160) + 'rpx' }">
      <view class="hero-brand">{{ phone.brand }}</view>
      <view class="hero-name">{{ phone.name }}</view>
      <!-- <view class="hero-favorite" @tap="toggleFavorite">
        <text class="favorite-icon">{{ isFavorite ? '★' : '☆' }}</text>
        <text class="favorite-text">{{ isFavorite ? '已收藏' : '收藏' }}</text>
      </view> -->
      <view class="hero-phone-wrap">
        <!-- 有封面图则显示图片，无则渲染 CSS 手机图形 -->
        <image
          v-if="phone.coverImage"
          class="hero-phone-img"
          :src="phone.coverImage"
          mode="aspectFit"
          :fade-show="true"
        />
        <view v-else class="hero-phone" :style="{ background: phone.imageColor || '#2a2a2a' }">
          <view class="phone-camera-large"></view>
        </view>
      </view>
    </view>

    <!-- 吸顶 Tab 栏 -->
    <view class="sticky-tabs" :class="{ 'is-sticky': isSticky }">
      <!-- <view class="nav-bar">
        <view class="nav-back" @tap="goBack">‹</view>
        <view class="nav-title">{{ phone.name }}</view>
        <view class="nav-action" @tap="refreshData">↻</view>
      </view> -->
      <scroll-view scroll-x class="tabs-scroll" :show-scrollbar="false">
        <view class="tabs-container">
          <view
            v-for="tab in tabs"
            :key="tab.id"
            class="tab-item"
            :class="{ active: activeTab === tab.id }"
            @tap="switchTab(tab.id)"
          >
            <view class="tab-icon"><text>{{ tab.icon }}</text></view>
            <text class="tab-label">{{ tab.label }}</text>
            <view v-if="activeTab === tab.id" class="tab-line"></view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 基础数据 -->
    <view class="detail-section" id="section-basic">
      <view class="section-title"><text class="title-icon">📋</text><text>基础数据</text></view>
      <view class="basic-grid">
        <view v-for="item in basicItems" :key="item.label" class="basic-item">
          <view class="basic-label">{{ item.label }}</view>
          <view class="basic-value" :class="{ price: item.highlight }">{{ item.value }}</view>
        </view>
      </view>
    </view>

    <!-- 游戏测试 -->
    <view class="detail-section" id="section-game">
      <view class="section-title"><text class="title-icon">🎮</text><text>游戏测试</text></view>
      <view v-for="(g, idx) in gameTests" :key="idx" class="game-item">
        <view class="game-header">
          <text class="game-name">{{ g.name }}</text>
          <text class="game-fps">{{ g.avgFps }} fps</text>
        </view>
        <view class="game-meta">
          <text>{{ g.settings }}</text>
          <text>功耗 {{ g.power }}W</text>
        </view>
        <view class="game-bar">
          <view class="game-bar-bg">
            <view class="game-bar-fill" :style="{ width: g.progress + '%', background: g.color }"></view>
          </view>
          <text class="game-score">{{ g.progress }}%</text>
        </view>
      </view>
    </view>

    <!-- 处理器 -->
    <view class="detail-section" id="section-cpu">
      <view class="section-title"><text class="title-icon">🧠</text><text>处理器性能</text></view>
      <view v-for="(b, idx) in benchmarks" :key="idx" class="bench-item">
        <view class="bench-header">
          <text>{{ b.name }}</text>
          <text class="bench-score">{{ b.score }}</text>
        </view>
        <view class="bench-bar"><view class="bench-progress" :style="{ width: b.percent + '%' }"></view></view>
        <view class="bench-extra">{{ b.detail }}</view>
      </view>
      <view class="cpu-summary">
        <view v-for="s in cpuSummary" :key="s.label" class="summary-item">
          <text class="summary-label">{{ s.label }}</text>
          <text class="summary-value" :class="{ highlight: s.highlight }">{{ s.value }}</text>
        </view>
      </view>
    </view>

    <!-- 续航 -->
    <view class="detail-section" id="section-battery">
      <view class="section-title"><text class="title-icon">🔋</text><text>续航测试</text></view>
      <view class="battery-result">
        <view class="battery-score-num">{{ batteryScore }}</view>
        <view class="battery-score-tag">续航评分</view>
      </view>
      <view v-for="(b, idx) in batteryTests" :key="idx" class="battery-row">
        <view class="battery-icon">{{ b.icon }}</view>
        <view class="battery-info">
          <text class="battery-name">{{ b.name }}</text>
          <text class="battery-time">{{ b.duration }}</text>
        </view>
      </view>
    </view>

    <!-- 屏幕 -->
    <view class="detail-section" id="section-screen">
      <view class="section-title"><text class="title-icon">📱</text><text>屏幕</text></view>
      <view class="screen-grid">
        <view v-for="(s, idx) in screenItems" :key="idx" class="screen-item">
          <text class="screen-label">{{ s.label }}</text>
          <text class="screen-value">{{ s.value }}</text>
        </view>
      </view>
    </view>

    <!-- 其他 -->
    <view class="detail-section" id="section-other">
      <view class="section-title"><text class="title-icon">💡</text><text>其他</text></view>
      <view v-for="(o, idx) in otherItems" :key="idx" class="other-row">
        <text class="other-label">{{ o.label }}</text>
        <text class="other-value">{{ o.value }}</text>
      </view>
    </view>

    <view class="safe-bottom"></view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="bottom-action" @tap="toggleFavorite">
        <text class="action-icon">{{ isFavorite ? '⭐' : '☆' }}</text>
        <text class="action-label">{{ isFavorite ? '已收藏' : '收藏' }}</text>
      </view>
      <view class="bottom-action" @tap="onCompare">
        <text class="action-icon">⚖️</text>
        <text class="action-label">对比</text>
      </view>
      <!-- <view class="bottom-btn" @tap="onBuy"> -->
      <view class="bottom-btn">
        <text>{{ getPhoneName(phone) }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { ref } from 'vue'
import { onLoad, onPageScroll } from '@dcloudio/uni-app'
import { api, historyApi, favoriteApi } from '../../utils/request.js'
import compareStore from '../../store/compare.js'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const isSticky = ref(false)
    const isScrolled = ref(false)
    const activeTab = ref('basic')
    const isCollected = ref(false)
    const isFavorite = ref(false)
    const loading = ref(false)
    const batteryScore = ref('5.0')

    const phone = ref({
      id: 1,
      name: '',
      brand: '',
      price: 0,
      imageColor: '#2a2a2a',
    })

    const tabs = [
      { id: 'basic', label: '基础数据', icon: '📋' },
      { id: 'game', label: '游戏', icon: '🎮' },
      { id: 'cpu', label: '处理器', icon: '🧠' },
      { id: 'battery', label: '续航', icon: '🔋' },
      { id: 'screen', label: '屏幕', icon: '📱' },
      { id: 'other', label: '其他', icon: '💡' },
    ]

    const basicItems = ref([])
    const gameTests = ref([])
    const benchmarks = ref([])
    const cpuSummary = ref([
      { label: '综合性能', value: '—', highlight: true },
      { label: '能效比', value: '—', highlight: false },
      { label: '发热控制', value: '—', highlight: false },
    ])
    const batteryTests = ref([])
    const screenItems = ref([])
    const otherItems = ref([])
    const getPhoneName = (phone) => {
      if(phone.brand === 'Apple') return phone.name
      return phone.name.includes(phone.brand) ? phone.name : (phone.brand + ' ' + phone.name)
    }

    // 加载详情数据
    const loadDetail = async (id) => {
      loading.value = true
      try {
        const data = await api.getPhoneDetail(id)
        console.log('加载机型详情成功:', data)
        // 基本信息
        phone.value = {
          id: data.id,
          name: data.name || '',
          brand: data.brand || '',
          price: data.price || 0,
          imageColor: data.imageColor || '#2a2a2a',
          coverImage: data.coverImage || '',
        }

        // 动态设置导航栏标题为手机名
        if (data.name) {
          const title = data.brand=='Apple' ? data.name : data.brand + ' ' + data.name
          uni.setNavigationBarTitle({ title })
        }

        // 记录浏览历史（需要登录，后端存储）
        const token = uni.getStorageSync('pt_token')
        if (token) {
          historyApi.add(data.id).catch(() => {})
          // 检查是否已收藏
          favoriteApi.check(data.id).then(res => {
            isFavorite.value = res?.isFavorite || false
          }).catch(() => {})
        }

        // 基础数据
        basicItems.value = (data.basicItems || []).map(item => ({
          label: item.label || '',
          value: item.value || '—',
          highlight: item.highlight || false,
        }))

        // 游戏测试
        const gameColors = [
          'linear-gradient(90deg, #4ade80, #22c55e)',
          'linear-gradient(90deg, #4ade80, #16a34a)',
          'linear-gradient(90deg, #facc15, #eab308)',
          'linear-gradient(90deg, #facc15, #ca8a04)',
          'linear-gradient(90deg, #4ade80, #16a34a)',
        ]
        gameTests.value = (data.gameTests || []).map((g, idx) => {
          const maxFps = 120
          const fps = parseFloat(g.avgFps) || 0
          const progress = Math.min(Math.round((fps / maxFps) * 100), 100)
          return {
            name: g.gameName || g.name || '',
            avgFps: fps.toFixed(1),
            settings: g.settings || '',
            power: parseFloat(g.power || 0).toFixed(1),
            progress,
            color: gameColors[idx % gameColors.length],
          }
        })

        // 处理器跑分
        benchmarks.value = (data.benchmarks || []).map(b => ({
          name: b.name || '',
          score: typeof b.score === 'number' ? b.score.toLocaleString() : (b.score || '—'),
          percent: b.percentile || b.percent || 0,
          detail: `领先 ${b.percentile || b.percent || 0}% 设备`,
        }))

        // 更新 CPU 综合评分
        if (benchmarks.value.length > 0) {
          const avg = benchmarks.value.reduce((sum, b) => sum + (b.percent || 0), 0) / benchmarks.value.length
          cpuSummary.value = [
            { label: '综合性能', value: Math.round(avg), highlight: true },
            { label: '能效比', value: avg >= 90 ? '优秀' : avg >= 80 ? '良好' : '一般', highlight: false },
            { label: '发热控制', value: avg >= 85 ? '良好' : '一般', highlight: false },
          ]
        }

        // 续航（后端字段：scene, duration）
        batteryTests.value = (data.batteryTests || []).map((b, idx) => ({
          name: b.scene || b.name || '',
          duration: b.duration || '—',
          icon: ['🎮', '📺', '🌐', '📞', '⏱️'][idx % 5],
        }))
        batteryScore.value = data.batteryScore || data.score || '5.0'

        // 屏幕（后端字段：label, value）
        screenItems.value = (data.screenItems || []).map(s => ({
          label: s.label || '',
          value: s.value || '—',
        }))

        // 其他（后端字段：label, value）
        otherItems.value = (data.otherItems || []).map(o => ({
          label: o.label || '',
          value: o.value || '—',
        }))

      } catch (e) {
        console.error('加载机型详情失败:', e)
        uni.showToast({ title: '加载失败，请下拉刷新', icon: 'none' })
      } finally {
        loading.value = false
      }
    }

    onLoad((options = {}) => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) { /* ignore */ }

      if (options.id) {
        phone.value.id = Number(options.id)
        loadDetail(phone.value.id)
      }
      if (options.name) {
        const name = decodeURIComponent(options.name || '')
        const brand = decodeURIComponent(options.brand || '')
        phone.value.name = name
        uni.setNavigationBarTitle({ title: brand + ' ' + name })
      }
      if (options.brand) phone.value.brand = decodeURIComponent(options.brand)
      if (options.price) phone.value.price = Number(options.price)
    })

    onPageScroll((e) => {
      const scrollTop = e.scrollTop || 0
      isSticky.value = scrollTop > 5
      isScrolled.value = scrollTop > 60
      const offsets = [350, 660, 1180, 1630, 2030, 2430]
      const ids = ['basic', 'game', 'cpu', 'battery', 'screen', 'other']
      for (let i = offsets.length - 1; i >= 0; i--) {
        if (scrollTop >= offsets[i]) { activeTab.value = ids[i]; break }
      }
    })

    const switchTab = (id) => {
      activeTab.value = id
      const map = { basic: 350, game: 660, cpu: 1180, battery: 1630, screen: 2030, other: 2430 }
      uni.pageScrollTo({ scrollTop: map[id] || 0, duration: 300 })
    }

    const goBack = () => { uni.navigateBack() }

    const refreshData = () => {
      uni.showLoading({ title: '刷新中...' })
      loadDetail(phone.value.id).finally(() => {
        uni.hideLoading()
        uni.showToast({ title: '已是最新数据', icon: 'success' })
      })
    }

    const toggleCollect = () => {
      isCollected.value = !isCollected.value
      uni.showToast({ title: isCollected.value ? '已收藏' : '已取消', icon: 'success' })
    }

    const toggleFavorite = async () => {
      const token = uni.getStorageSync('pt_token')
      if (!token) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        setTimeout(() => uni.navigateTo({ url: '/pages/user/login' }), 500)
        return
      }
      try {
        if (isFavorite.value) {
          await favoriteApi.remove(phone.value.id)
          isFavorite.value = false
          uni.showToast({ title: '已取消收藏', icon: 'success' })
        } else {
          await favoriteApi.add(phone.value.id)
          isFavorite.value = true
          uni.showToast({ title: '已收藏', icon: 'success' })
        }
      } catch (e) {
        uni.showToast({ title: '操作失败', icon: 'none' })
      }
    }

    const onCompare = () => {
      const p = phone.value
      if (!p || !p.id) return
      const result = compareStore.add({ id: p.id, name: p.name, brand: p.brand, coverImage: p.coverImage, bgColor: p.bgColor, price: p.price })
      if (result.ok) {
        uni.showToast({ title: '已加入对比', icon: 'success' })
      } else {
        uni.showToast({ title: result.msg, icon: 'none' })
      }
    }

    const onBuy = () => {
      uni.showModal({ title: '购买提示', content: '购买功能开发中，敬请期待', showCancel: false })
    }

    return {
      statusBarHeight,
      loading,
      isSticky,
      isScrolled,
      activeTab,
      isCollected,
      isFavorite,
      batteryScore,
      phone,
      tabs,
      basicItems,
      gameTests,
      benchmarks,
      cpuSummary,
      batteryTests,
      screenItems,
      otherItems,
      switchTab,
      goBack,
      refreshData,
      toggleCollect,
      toggleFavorite,
      onCompare,
      onBuy,
      getPhoneName,
    }
  }
}
</script>

<style lang="scss" scoped>
.phone-detail-page {
  min-height: 100vh;
  background-color: #000000;
  padding-bottom: env(safe-area-inset-bottom);
}

.loading-wrap {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background-color: #000; z-index: 999;
  display: flex; align-items: center; justify-content: center;
  .loading-text { font-size: 28rpx; color: #999; }
}

/* ========== Hero ========== */
.hero-section {
  display: flex; flex-direction: column; align-items: center;
  padding-bottom: 50rpx;
  background: linear-gradient(180deg, #0a0a0a 0%, #000000 100%);
}
.hero-brand { font-size: 26rpx; color: rgba(255,255,255,0.5); letter-spacing: 4rpx; margin-bottom: 12rpx; }
.hero-name { font-size: 40rpx; font-weight: 700; color: #ffffff; margin-bottom: 20rpx; text-align: center; }
.hero-favorite {
  display: flex; align-items: center; gap: 8rpx;
  padding: 12rpx 24rpx;
  background-color: rgba(255,255,255,0.05);
  border: 1rpx solid rgba(255,255,255,0.1);
  border-radius: 32rpx;
  margin-bottom: 30rpx;
}
.favorite-icon { font-size: 28rpx; color: #facc15; }
.favorite-text { font-size: 24rpx; color: #ffffff; }
.hero-phone-wrap { width: 360rpx; height: 480rpx; display: flex; align-items: center; justify-content: center; }
.hero-phone-img { width: 100%; height: 100%; border-radius: 24rpx; }
.hero-phone {
  width: 280rpx; height: 440rpx; border-radius: 36rpx;
  box-shadow: 0 30rpx 60rpx rgba(0,0,0,0.6), 0 0 0 2rpx rgba(255,255,255,0.05) inset;
  position: relative; overflow: hidden;
}
.phone-camera-large {
  position: absolute; top: 30rpx; left: 30rpx;
  width: 140rpx; height: 140rpx;
  background-color: #000000; border-radius: 50%;
  box-shadow: inset 0 0 30rpx rgba(74,222,128,0.2), 0 0 20rpx rgba(0,0,0,0.5);
  &::before {
    content: ''; position: absolute; top: 50%; left: 50%;
    transform: translate(-50%,-50%);
    width: 80rpx; height: 80rpx;
    background-color: #0a0a0a; border-radius: 50%;
    border: 2rpx solid rgba(74,222,128,0.3);
  }
}

/* ========== 吸顶 Tab ========== */
.sticky-tabs {
  position: sticky; top: 0; z-index: 200;
  background-color: rgba(0,0,0,0.92);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
  transition: box-shadow 0.3s;
  &.is-sticky { box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.5); }
}

.nav-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16rpx 20rpx;
}
.nav-back, .nav-action {
  width: 60rpx; height: 60rpx; display: flex; align-items: center; justify-content: center;
  font-size: 56rpx; color: #ffffff; line-height: 1;
}
.nav-title {
  font-size: 28rpx; font-weight: 600; color: #ffffff;
  flex: 1; text-align: center;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  padding: 0 16rpx;
}

.tabs-scroll { width: 100%; white-space: nowrap; }
.tabs-container {width: 100%; display: flex; padding: 0 16rpx; flex: 1; justify-content: space-around; }
.tab-item {
  position: relative; display: inline-flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 16rpx 18rpx 22rpx; flex-shrink: 0; transition: all 0.2s;
}
.tab-icon {
  width: 76rpx; height: 76rpx; border-radius: 50%;
  background-color: rgba(255,255,255,0.05);
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 8rpx; transition: all 0.2s;
  text { font-size: 36rpx; line-height: 1; }
}
.tab-label { font-size: 22rpx; color: #999999; transition: color 0.2s; white-space: nowrap; }
.tab-item.active {
  .tab-icon { background-color: rgba(74,222,128,0.15); box-shadow: 0 0 0 2rpx rgba(74,222,128,0.3); }
  .tab-label { color: #4ade80; font-weight: 600; }
}
.tab-line { position: absolute; bottom: 4rpx; left: 50%; transform: translateX(-50%); width: 32rpx; height: 4rpx; background-color: #4ade80; border-radius: 2rpx; }

/* ========== 内容区 ========== */
.detail-section {
  margin: 20rpx 30rpx;
  background-color: #0a0a0a; border-radius: 20rpx;
  border: 1rpx solid #1a1a1a;
  padding: 30rpx 24rpx;
}
.section-title {
  display: flex; align-items: center;
  font-size: 30rpx; font-weight: 700; color: #ffffff;
  margin-bottom: 24rpx; padding-bottom: 16rpx;
  border-bottom: 1rpx solid #1a1a1a;
  .title-icon { font-size: 32rpx; margin-right: 12rpx; }
}

/* 基础数据 */
.basic-grid { display: grid; grid-template-columns: repeat(2, 1fr); }
.basic-item {
  padding: 20rpx 16rpx;
  border-bottom: 1rpx solid #1a1a1a;
  &:nth-last-child(-n+2) { border-bottom: none; }
  &:nth-child(odd) { border-right: 1rpx solid #1a1a1a; }
}
.basic-label { font-size: 24rpx; color: #999999; margin-bottom: 8rpx; }
.basic-value { font-size: 26rpx; color: #ffffff; font-weight: 500; &.price { color: #ff6b35; font-weight: 700; } }

/* 游戏 */
.game-item { background-color: #1a1a1a; border-radius: 16rpx; padding: 20rpx; margin-bottom: 16rpx; &:last-child { margin-bottom: 0; } }
.game-header { display: flex; justify-content: space-between; margin-bottom: 8rpx; }
.game-name { font-size: 28rpx; font-weight: 600; color: #ffffff; }
.game-fps { font-size: 24rpx; font-weight: 700; color: #4ade80; }
.game-meta { display: flex; justify-content: space-between; font-size: 22rpx; color: #888888; margin-bottom: 16rpx; }
.game-bar { display: flex; align-items: center; gap: 16rpx; }
.game-bar-bg { flex: 1; height: 12rpx; background-color: #0a0a0a; border-radius: 6rpx; overflow: hidden; }
.game-bar-fill { height: 100%; border-radius: 6rpx; transition: width 0.5s; }
.game-score { font-size: 22rpx; color: #ffffff; font-weight: 600; min-width: 60rpx; text-align: right; }

/* 处理器 */
.bench-item { background-color: #1a1a1a; border-radius: 16rpx; padding: 18rpx 20rpx; margin-bottom: 16rpx; &:last-child { margin-bottom: 0; } }
.bench-header { display: flex; justify-content: space-between; font-size: 26rpx; color: #cccccc; margin-bottom: 12rpx; }
.bench-score { color: #4ade80; font-weight: 700; }
.bench-bar { height: 10rpx; background-color: #0a0a0a; border-radius: 5rpx; overflow: hidden; margin-bottom: 8rpx; }
.bench-progress { height: 100%; background: linear-gradient(90deg, #4ade80, #22c55e); border-radius: 5rpx; transition: width 0.5s; }
.bench-extra { font-size: 20rpx; color: #888888; }
.cpu-summary {
  display: flex; align-items: center;
  background: linear-gradient(135deg, rgba(74,222,128,0.1), rgba(34,197,94,0.05));
  border: 1rpx solid rgba(74,222,128,0.2);
  border-radius: 16rpx; padding: 20rpx; margin-top: 20rpx;
}
.summary-item {
  flex: 1; display: flex; flex-direction: column; align-items: center;
  position: relative;
  &:not(:last-child)::after { content: ''; position: absolute; right: 0; top: 20%; height: 60%; width: 1rpx; background-color: rgba(74,222,128,0.2); }
}
.summary-label { font-size: 22rpx; color: #999999; margin-bottom: 8rpx; }
.summary-value { font-size: 30rpx; color: #ffffff; font-weight: 600; &.highlight { color: #4ade80; } }

/* 续航 */
.battery-result {
  background: linear-gradient(135deg, rgba(255,107,53,0.15), rgba(255,107,53,0.05));
  border: 1rpx solid rgba(255,107,53,0.3);
  border-radius: 16rpx; padding: 30rpx; margin-bottom: 24rpx; text-align: center;
}
.battery-score-num { font-size: 80rpx; font-weight: 800; color: #ff6b35; line-height: 1; margin-bottom: 12rpx; text-shadow: 0 0 20rpx rgba(255,107,53,0.3); }
.battery-score-tag { font-size: 24rpx; color: rgba(255,107,53,0.8); letter-spacing: 2rpx; }
.battery-row { display: flex; align-items: center; padding: 16rpx 20rpx; background-color: #1a1a1a; border-radius: 16rpx; margin-bottom: 12rpx; &:last-child { margin-bottom: 0; } }
.battery-icon { width: 70rpx; height: 70rpx; background-color: rgba(74,222,128,0.1); border-radius: 14rpx; display: flex; align-items: center; justify-content: center; font-size: 36rpx; margin-right: 20rpx; }
.battery-info { flex: 1; display: flex; justify-content: space-between; align-items: center; }
.battery-name { font-size: 26rpx; color: #ffffff; }
.battery-time { font-size: 26rpx; color: #4ade80; font-weight: 600; }

/* 屏幕 */
.screen-grid { display: grid; grid-template-columns: repeat(2, 1fr); }
.screen-item {
  padding: 20rpx 16rpx; border-bottom: 1rpx solid #1a1a1a;
  &:nth-last-child(-n+2) { border-bottom: none; }
  &:nth-child(odd) { border-right: 1rpx solid #1a1a1a; }
  .screen-label { font-size: 24rpx; color: #999999; margin-bottom: 8rpx; display: block; }
  .screen-value { font-size: 26rpx; color: #ffffff; font-weight: 500; }
}

/* 其他 */
.other-row {
  display: flex; justify-content: space-between; align-items: flex-start;
  padding: 20rpx 0; border-bottom: 1rpx solid #1a1a1a;
  &:last-child { border-bottom: none; }
  .other-label { font-size: 26rpx; color: #999999; flex-shrink: 0; }
  .other-value { font-size: 26rpx; color: #ffffff; text-align: right; max-width: 65%; }
}

.safe-bottom { height: 180rpx; }

/* ========== 底部操作栏 ========== */
.bottom-bar {
  position: fixed; bottom: 0; left: 0; right: 0;
  display: flex; align-items: center;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background-color: #0a0a0a;
  border-top: 1rpx solid #1a1a1a;
  z-index: 200;
}
.bottom-action {
  display: flex; flex-direction: column; align-items: center; margin-right: 30rpx; padding: 8rpx 16rpx;
  .action-icon { font-size: 36rpx; margin-bottom: 4rpx; }
  .action-label { font-size: 20rpx; color: #999999; }
}
.bottom-btn {
  flex: 1; background: linear-gradient(90deg, #4ade80, #22c55e);
  color: #000000; text-align: center;
  padding: 24rpx 0; border-radius: 40rpx;
  font-size: 28rpx; font-weight: 700; margin-left: auto;
}
</style>
