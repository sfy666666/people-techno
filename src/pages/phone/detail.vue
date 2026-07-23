<template>
  <view class="phone-detail-page">
    <!-- 状态栏占位（fixed nav 下方留空） -->
    <!-- <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view> -->

    <!-- Hero 区（被 fixed nav 遮住，用 padding-top 顶开） -->
    <view class="hero-section">
      <view class="hero-brand">{{ phone.brand }}</view>
      <view class="hero-name">{{ phone.name }}</view>
      <view class="hero-phone-wrap">
        <view class="hero-phone" :style="{ background: phone.imageColor }">
          <view class="phone-camera-large"></view>
        </view>
      </view>
    </view>

    <!-- 吸顶 Tab 栏（在 fixed nav 下方） -->
    <view class="sticky-tabs" :class="{ 'is-sticky': isSticky }">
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

    <!-- 各模块内容（使用 :id 锚点，点击 Tab 时滚动到此处） -->
    <view class="detail-section" id="section-basic">
      <view class="section-title"><text class="title-icon">📋</text><text>基础数据</text></view>
      <view class="basic-grid">
        <view v-for="item in basicItems" :key="item.label" class="basic-item">
          <view class="basic-label">{{ item.label }}</view>
          <view class="basic-value" :class="{ price: item.label === '起始价格' }">{{ item.value }}</view>
        </view>
      </view>
    </view>

    <view class="detail-section" id="section-game">
      <view class="section-title"><text class="title-icon">🎮</text><text>游戏测试</text></view>
      <view v-for="g in gameTests" :key="g.name" class="game-item">
        <view class="game-header">
          <text class="game-name">{{ g.name }}</text>
          <text class="game-fps">{{ g.avgFps }} fps</text>
        </view>
        <view class="game-meta"><text>{{ g.setting }}</text><text>功耗 {{ g.power }}</text></view>
        <view class="game-bar">
          <view class="game-bar-bg">
            <view class="game-bar-fill" :style="{ width: g.score + '%', background: g.color }"></view>
          </view>
          <text class="game-score">{{ g.score }}%</text>
        </view>
      </view>
    </view>

    <view class="detail-section" id="section-cpu">
      <view class="section-title"><text class="title-icon">🧠</text><text>处理器性能</text></view>
      <view v-for="b in benchmarks" :key="b.name" class="bench-item">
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

    <view class="detail-section" id="section-battery">
      <view class="section-title"><text class="title-icon">🔋</text><text>续航测试</text></view>
      <view class="battery-result">
        <view class="battery-score-num">5.0</view>
        <view class="battery-score-tag">小白数据库续航评分</view>
      </view>
      <view v-for="b in batteryTests" :key="b.name" class="battery-row">
        <view class="battery-icon">{{ b.icon }}</view>
        <view class="battery-info">
          <text class="battery-name">{{ b.name }}</text>
          <text class="battery-time">{{ b.duration }}</text>
        </view>
      </view>
    </view>

    <view class="detail-section" id="section-screen">
      <view class="section-title"><text class="title-icon">📱</text><text>屏幕</text></view>
      <view class="screen-grid">
        <view v-for="s in screenItems" :key="s.label" class="screen-item">
          <text class="screen-label">{{ s.label }}</text>
          <text class="screen-value">{{ s.value }}</text>
        </view>
      </view>
    </view>

    <view class="detail-section" id="section-other">
      <view class="section-title"><text class="title-icon">💡</text><text>其他</text></view>
      <view v-for="o in otherItems" :key="o.label" class="other-row">
        <text class="other-label">{{ o.label }}</text>
        <text class="other-value">{{ o.value }}</text>
      </view>
    </view>

    <view class="safe-bottom"></view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="bottom-action" @tap="toggleCollect">
        <text class="action-icon">{{ isCollected ? '⭐' : '☆' }}</text>
        <text class="action-label">{{ isCollected ? '已收藏' : '收藏' }}</text>
      </view>
      <view class="bottom-action" @tap="onCompare">
        <text class="action-icon">⚖️</text>
        <text class="action-label">对比</text>
      </view>
      <!-- <view class="bottom-btn" @tap="onBuy"><text>{{ phone.name }} </text></view> -->
      <view class="bottom-btn"><text>{{ phone.name }} </text></view>
    </view>
  </view>
</template>

<script>
import { ref, reactive } from 'vue'
import { onLoad, onPageScroll } from '@dcloudio/uni-app'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const isSticky = ref(false)
    const isScrolled = ref(false)
    const activeTab = ref('basic')
    const isCollected = ref(false)

    const phone = reactive({
      id: 1,
      name: 'OPPO Find X9 Ultra',
      brand: 'OPPO',
      price: 7499,
      imageColor: 'linear-gradient(135deg, #1a1a1a 0%, #2a1a0a 100%)'
    })

    // Tab 列表
    const tabs = [
      { id: 'basic', label: '基础数据', icon: '📋' },
      { id: 'game', label: '游戏', icon: '🎮' },
      { id: 'cpu', label: '处理器', icon: '🧠' },
      { id: 'battery', label: '续航', icon: '🔋' },
      { id: 'screen', label: '屏幕', icon: '📱' },
      { id: 'other', label: '其他', icon: '💡' }
    ]

    // 基础数据
    const basicItems = [
      { label: '测试机型', value: 'OPPO Find X9 Ultra' },
      { label: '上市时间', value: '2026-04-21' },
      { label: '处理器', value: '骁龙8 Elite Gen5' },
      { label: '内存组合', value: '16G+1T' },
      { label: '起始价格', value: '¥7499' },
      { label: '测试版本', value: 'PMA120.11.A.03' },
      { label: '电池容量', value: '7050mAh' },
      { label: '屏幕尺寸', value: '6.82"' }
    ]

    // 游戏测试
    const gameTests = [
      { name: '原神 (须弥)', setting: '极高画质 60帧', avgFps: '59.6', power: '5.2W', score: 95, color: 'linear-gradient(90deg, #4ade80, #22c55e)' },
      { name: '王者荣耀', setting: '极致画质 120帧', avgFps: '119.8', power: '4.1W', score: 98, color: 'linear-gradient(90deg, #4ade80, #16a34a)' },
      { name: '和平精英', setting: 'HDR 90帧', avgFps: '89.4', power: '4.5W', score: 92, color: 'linear-gradient(90deg, #facc15, #eab308)' },
      { name: '崩坏：星穹铁道', setting: '高画质 60帧', avgFps: '58.3', power: '6.0W', score: 88, color: 'linear-gradient(90deg, #facc15, #ca8a04)' },
      { name: '逆水寒手游', setting: '高画质 60帧', avgFps: '59.1', power: '5.6W', score: 90, color: 'linear-gradient(90deg, #4ade80, #16a34a)' }
    ]

    // 处理器跑分
    const benchmarks = [
      { name: '安兔兔 V11 综合', score: '2,165,000', percent: 92, detail: '领先 92% 设备' },
      { name: 'GeekBench 6 单核', score: '2,650', percent: 88, detail: '多任务性能优秀' },
      { name: 'GeekBench 6 多核', score: '7,150', percent: 90, detail: '并行计算强劲' },
      { name: '3DMark Wild Life', score: '18,200', percent: 85, detail: 'GPU 渲染能力出色' },
      { name: 'AI Bench Mark', score: '3,820', percent: 87, detail: 'AI 算力突出' }
    ]

    const cpuSummary = [
      { label: '综合性能', value: '92', highlight: true },
      { label: '能效比', value: '优秀', highlight: false },
      { label: '发热控制', value: '良好', highlight: false }
    ]

    // 续航
    const batteryTests = [
      { icon: '🎮', name: '游戏 (原神)', duration: '5.2 小时' },
      { icon: '📺', name: '视频播放', duration: '14.5 小时' },
      { icon: '🌐', name: '网页浏览', duration: '12.8 小时' },
      { icon: '📞', name: '语音通话', duration: '32 小时' },
      { icon: '⏱️', name: '待机电耗', duration: '1.2%/天' }
    ]

    // 屏幕参数
    const screenItems = [
      { label: '分辨率', value: '3168×1440 (2K+)' },
      { label: '刷新率', value: '1-120Hz LTPO' },
      { label: '峰值亮度', value: '4500 nit' },
      { label: '触控采样', value: '480Hz' },
      { label: 'PWM 调光', value: '2160Hz 高频' },
      { label: '色域', value: 'DCI-P3 100%' }
    ]

    // 其他参数
    const otherItems = [
      { label: '重量', value: '223g' },
      { label: '厚度', value: '8.49mm' },
      { label: '充电', value: '100W 有线 / 50W 无线' },
      { label: '主摄', value: '5000W 一英寸主摄' },
      { label: '防水', value: 'IP68/69' },
      { label: '系统', value: 'ColorOS 16 (Android 16)' },
      { label: '解锁方式', value: '超声波指纹 + 3D 人脸' },
      { label: '马达', value: 'X 轴线性马达' },
      { label: '扬声器', value: '立体声双扬声器' },
      { label: '红外', value: '支持' },
      { label: 'NFC', value: '支持' },
      { label: '中框材质', value: '铝合金' },
      { label: '后盖材质', value: '玻璃' },
    ]

    onLoad((options = {}) => {
      // 读取状态栏高度
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn(e)
      }

      // 接收跳转参数
      if (options.id) phone.id = Number(options.id)
      if (options.name) phone.name = decodeURIComponent(options.name)
      if (options.brand) phone.brand = decodeURIComponent(options.brand)
      if (options.price) phone.price = Number(options.price)
    })

    // 页面滚动：吸顶 + Tab 联动
    onPageScroll((e) => {
      const scrollTop = e.scrollTop || 0
      isSticky.value = scrollTop > 5
      isScrolled.value = scrollTop > 60

      // Hero区 padding-top=160rpx 约=80px
      const sectionOffsets = [350, 660, 1180, 1630, 2030, 2430]
      const sectionIds = ['basic', 'game', 'cpu', 'battery', 'screen', 'other']
      for (let i = sectionOffsets.length - 1; i >= 0; i--) {
        if (scrollTop >= sectionOffsets[i]) {
          activeTab.value = sectionIds[i]
          break
        }
      }
    })

    // 点击 Tab，滚动到对应模块
    const switchTab = (id) => {
      activeTab.value = id
      const targetMap = { basic: 350, game: 660, cpu: 1180, battery: 1630, screen: 2030, other: 2430 }
      const target = targetMap[id] || 0
      uni.pageScrollTo({ scrollTop: target, duration: 300 })
    }

    const goBack = () => { uni.navigateBack() }

    const refreshData = () => {
      uni.showLoading({ title: '数据更新中...' })
      setTimeout(() => {
        uni.hideLoading()
        uni.showToast({ title: '已是最新数据', icon: 'success' })
      }, 1000)
    }

    const toggleCollect = () => {
      isCollected.value = !isCollected.value
      uni.showToast({ title: isCollected.value ? '已收藏' : '已取消', icon: 'success' })
    }

    const onCompare = () => {
      uni.showToast({ title: '请选择对比机型', icon: 'none' })
    }

    const onBuy = () => {
      uni.showModal({ title: '购买提示', content: '购买功能开发中，敬请期待', showCancel: false })
    }

    return {
      statusBarHeight,
      isSticky,
      isScrolled,
      activeTab,
      isCollected,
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
      onCompare,
      onBuy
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

.status-bar { width: 100%; background-color: #000000; }

/* ========== 固定导航栏 ========== */
.fixed-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 300;
  background-color: rgba(0, 0, 0, 0.6);
  transition: background-color 0.3s;
}
.fixed-nav.nav-blur {
  background-color: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
}

/* ========== Hero ========== */
.hero-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 160rpx 30rpx 50rpx; /* 顶开 fixed nav + tabs 高度 */
  background: linear-gradient(180deg, #0a0a0a 0%, #000000 100%);
}

.hero-brand { font-size: 26rpx; color: rgba(255,255,255,0.5); letter-spacing: 4rpx; margin-bottom: 12rpx; }
.hero-name { font-size: 40rpx; font-weight: 700; color: #ffffff; margin-bottom: 40rpx; text-align: center; }
.hero-phone-wrap { width: 360rpx; height: 480rpx; display: flex; align-items: center; justify-content: center; }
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

/* ========== 吸顶 Tab 栏 ========== */
.sticky-tabs {
  position: sticky;
  top: 0;
  z-index: 200;
  background-color: rgba(0, 0, 0, 0.92);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
  transition: box-shadow 0.3s;
}
.sticky-tabs.is-sticky {
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.5);
}

.nav-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16rpx 30rpx;
}
.nav-back, .nav-action {
  width: 60rpx; height: 60rpx; display: flex; align-items: center; justify-content: center;
  font-size: 56rpx; color: #ffffff; line-height: 1;
}
.nav-title { font-size: 30rpx; font-weight: 600; color: #ffffff; flex: 1; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 20rpx; }

/* Tabs */
.tabs-scroll { width: 100%; white-space: nowrap; }
.tabs-container { display: inline-flex; padding: 0 20rpx; }
.tab-item {
  position: relative; display: inline-flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: 16rpx 20rpx 24rpx; flex-shrink: 0; transition: all 0.2s;
}
.tab-icon {
  width: 80rpx; height: 80rpx; border-radius: 50%;
  background-color: rgba(255,255,255,0.05);
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 8rpx; transition: all 0.2s;
  text { font-size: 38rpx; line-height: 1; }
}
.tab-label { font-size: 22rpx; color: #999999; transition: color 0.2s; white-space: nowrap; }
.tab-item.active {
  .tab-icon { background-color: rgba(74,222,128,0.15); box-shadow: 0 0 0 2rpx rgba(74,222,128,0.3); }
  .tab-label { color: #4ade80; font-weight: 600; }
}
.tab-line { position: absolute; bottom: 4rpx; left: 50%; transform: translateX(-50%); width: 36rpx; height: 4rpx; background-color: #4ade80; border-radius: 2rpx; }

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
.game-list { display: flex; flex-direction: column; gap: 20rpx; }
.game-item { background-color: #1a1a1a; border-radius: 16rpx; padding: 20rpx; }
.game-header { display: flex; justify-content: space-between; margin-bottom: 8rpx; }
.game-name { font-size: 28rpx; font-weight: 600; color: #ffffff; }
.game-fps { font-size: 24rpx; font-weight: 700; color: #4ade80; }
.game-meta { display: flex; justify-content: space-between; font-size: 22rpx; color: #888888; margin-bottom: 16rpx; }
.game-bar { display: flex; align-items: center; gap: 16rpx; }
.game-bar-bg { flex: 1; height: 12rpx; background-color: #0a0a0a; border-radius: 6rpx; overflow: hidden; }
.game-bar-fill { height: 100%; border-radius: 6rpx; transition: width 0.5s; }
.game-score { font-size: 22rpx; color: #ffffff; font-weight: 600; min-width: 60rpx; text-align: right; }

/* 处理器 */
.cpu-bench { display: flex; flex-direction: column; gap: 20rpx; margin-bottom: 24rpx; }
.bench-item { background-color: #1a1a1a; border-radius: 16rpx; padding: 18rpx 20rpx; }
.bench-header { display: flex; justify-content: space-between; font-size: 26rpx; color: #cccccc; margin-bottom: 12rpx; }
.bench-score { color: #4ade80; font-weight: 700; }
.bench-bar { height: 10rpx; background-color: #0a0a0a; border-radius: 5rpx; overflow: hidden; margin-bottom: 8rpx; }
.bench-progress { height: 100%; background: linear-gradient(90deg, #4ade80, #22c55e); border-radius: 5rpx; transition: width 0.5s; }
.bench-extra { font-size: 20rpx; color: #888888; }
.cpu-summary {
  display: flex; align-items: center;
  background: linear-gradient(135deg, rgba(74,222,128,0.1), rgba(34,197,94,0.05));
  border: 1rpx solid rgba(74,222,128,0.2);
  border-radius: 16rpx; padding: 20rpx;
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
.battery-list { display: flex; flex-direction: column; gap: 16rpx; }
.battery-row { display: flex; align-items: center; padding: 16rpx 20rpx; background-color: #1a1a1a; border-radius: 16rpx; }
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
.other-list { display: flex; flex-direction: column; }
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
