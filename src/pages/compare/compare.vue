<template>
  <view class="compare-page" :style="{ paddingTop: (statusBarHeight + 188) + 'rpx' }">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ top: statusBarHeight - 10 + 'rpx' }">
      <view class="nav-top">
        <view class="nav-left" @tap="goBack">
          <text class="icon">‹</text>
        </view>
        <text class="nav-title">机型对比</text>
        <view class="nav-right"></view>
      </view>
      <view class="nav-bottom">
        <view class="clear-btn" @tap="onClear">清空</view>
      </view>
    </view>

    <!-- 顶部机型卡片 -->
    <view class="phone-header">
      <view class="phone-cards">
        <view
          v-for="(phone, idx) in phones"
          :key="phone.id"
          class="phone-card"
          :style="{ background: phone.bgColor || '#1a1a2e' }"
        >
          <image
            v-if="phone.coverImage"
            class="phone-img"
            :src="phone.coverImage"
            mode="aspectFit"
          />
          <view v-else class="phone-img-placeholder">
            <text>{{ phone.brand?.charAt(0) || '?' }}</text>
          </view>
          <view class="phone-info">
            <text class="phone-name">{{ phone.brand }} {{ phone.name }}</text>
            <text class="phone-price" v-if="phone.price">￥{{ phone.price.toLocaleString() }}</text>
          </view>
          <view class="remove-btn" @tap="onRemove(phone.id)">
            <text>✕</text>
          </view>
          <view class="card-index">{{ idx + 1 }}</view>
        </view>

        <!-- 空槽位（始终显示到3个） -->
        <view
          v-for="n in emptySlots"
          :key="'empty-' + n"
          class="phone-card empty-slot"
          @tap="showPhonePicker = true"
        >
          <text class="slot-plus">+</text>
          <text class="slot-text">添加机型</text>
        </view>
      </view>
    </view>

      <!-- 选择机型弹窗 -->
      <view v-if="showPhonePicker" class="picker-mask" @tap="showPhonePicker = false">
        <view class="picker-panel" @tap.stop>
          <view class="picker-header">
            <text class="picker-title">选择机型</text>
            <view class="picker-close" @tap="showPhonePicker = false">✕</view>
          </view>
          <scroll-view scroll-y class="picker-list" :show-scrollbar="false">
            <view
              v-for="item in allPhoneList"
              :key="item.id"
              class="picker-item"
              :class="{ disabled: compareStore.isIn(item.id) }"
              @tap="onPickPhone(item)"
            >
              <view class="picker-phone-name">{{ item.brand }} {{ item.name }}</view>
              <text v-if="compareStore.isIn(item.id)" class="picker-tip">已添加</text>
            </view>
            <view v-if="allPhoneList.length === 0" class="picker-empty">暂无机型数据</view>
          </scroll-view>
        </view>
      </view>

      <!-- Tab 切换（有数据时显示） -->
      <view v-if="phones.length > 0" class="tab-bar">
        <view
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-item"
          :class="{ active: activeTab === tab.key }"
          @tap="activeTab = tab.key"
        >
          <text>{{ tab.label }}</text>
          <view v-if="activeTab === tab.key" class="tab-line" />
        </view>
      </view>

      <!-- 加载态 -->
      <view v-if="loading && phones.length > 0" class="loading-wrap">
        <view class="spinner" />
        <text>加载中…</text>
      </view>

      <!-- 对比表（有数据时显示） -->
      <scroll-view v-if="phones.length > 0" class="compare-scroll" scroll-x>
        <view class="compare-table">
          <!-- 基础参数 -->
          <template v-if="activeTab === 'basic'">
            <view class="section-title">📋 基础参数</view>
            <view class="table-row header-row">
              <view class="row-label" />
              <view v-for="phone in phones" :key="phone.id" class="cell phone-cell">
                <text class="cell-phonename">{{ phone.brand }} {{ phone.name }}</text>
              </view>
            </view>
            <block v-for="row in basicRows" :key="row.label">
              <view class="table-row">
                <view class="row-label">
                  <text>{{ row.label }}</text>
                </view>
                <view
                  v-for="phone in phones"
                  :key="phone.id"
                  class="cell"
                  :class="{ 'cell-best': isBest(row.values, row.getVal(phone)), 'cell-worst': isWorst(row.values, row.getVal(phone)) }"
                >
                  <text>{{ row.getVal(phone) || '—' }}</text>
                </view>
              </view>
            </block>
          </template>

          <!-- 游戏测试 -->
          <template v-if="activeTab === 'game'">
            <view class="section-title">🎮 游戏测试</view>
            <view class="table-row header-row">
              <view class="row-label" />
              <view v-for="phone in phones" :key="phone.id" class="cell phone-cell">
                <text class="cell-phonename">{{ phone.brand }} {{ phone.name }}</text>
              </view>
            </view>
            <block v-for="game in allGames" :key="game">
              <view class="table-row">
                <view class="row-label game-label">
                  <text>{{ game }}</text>
                </view>
                <view
                  v-for="phone in phones"
                  :key="phone.id"
                  class="cell"
                  :class="{ 'cell-best': isBestGame(phone, game, 'fps'), 'cell-worst': isWorstGame(phone, game, 'fps') }"
                >
                  <text>{{ getGameVal(phone, game, 'fps') }}</text>
                </view>
              </view>
              <view class="table-row sub-row">
                <view class="row-label sub-label"><text>帧率设置</text></view>
                <view v-for="phone in phones" :key="phone.id" class="cell sub-cell">
                  <text>{{ getGameVal(phone, game, 'settings') || '—' }}</text>
                </view>
              </view>
              <view class="table-row sub-row">
                <view class="row-label sub-label"><text>功耗</text></view>
                <view
                  v-for="phone in phones"
                  :key="phone.id"
                  class="cell sub-cell"
                  :class="{ 'cell-best': isBestGame(phone, game, 'power'), 'cell-worst': isWorstGame(phone, game, 'power') }"
                >
                  <text>{{ getGameVal(phone, game, 'power') }}</text>
                </view>
              </view>
            </block>
          </template>

          <!-- 屏幕参数 -->
          <template v-if="activeTab === 'screen'">
            <view class="section-title">📱 屏幕参数</view>
            <view class="table-row header-row">
              <view class="row-label" />
              <view v-for="phone in phones" :key="phone.id" class="cell phone-cell">
                <text class="cell-phonename">{{ phone.brand }} {{ phone.name }}</text>
              </view>
            </view>
            <block v-for="item in screenRows" :key="item.label">
              <view class="table-row">
                <view class="row-label"><text>{{ item.label }}</text></view>
                <view
                  v-for="phone in phones"
                  :key="phone.id"
                  class="cell"
                  :class="{ 'cell-best': isBest(item.values, item.getVal(phone)), 'cell-worst': item.values.length > 1 && isWorst(item.values, item.getVal(phone)) }"
                >
                  <text>{{ item.getVal(phone) || '—' }}</text>
                </view>
              </view>
            </block>
          </template>

          <!-- 续航测试 -->
          <template v-if="activeTab === 'battery'">
            <view class="section-title">🔋 电池测试</view>
            <view class="table-row header-row">
              <view class="row-label" />
              <view v-for="phone in phones" :key="phone.id" class="cell phone-cell">
                <text class="cell-phonename">{{ phone.brand }} {{ phone.name }}</text>
              </view>
            </view>
            <block v-for="scene in allScenes" :key="scene">
              <view class="table-row">
                <view class="row-label"><text>{{ scene }}</text></view>
                <view
                  v-for="phone in phones"
                  :key="phone.id"
                  class="cell"
                  :class="{ 'cell-best': isBestBattery(phone, scene), 'cell-worst': isWorstBattery(phone, scene) }"
                >
                  <text>{{ getBatteryVal(phone, scene) }}</text>
                </view>
              </view>
            </block>
          </template>

          <!-- 性能跑分 -->
          <template v-if="activeTab === 'benchmark'">
            <view class="section-title">🏆 性能跑分</view>
            <view class="table-row header-row">
              <view class="row-label" />
              <view v-for="phone in phones" :key="phone.id" class="cell phone-cell">
                <text class="cell-phonename">{{ phone.brand }} {{ phone.name }}</text>
              </view>
            </view>
            <block v-for="bName in allBenchmarks" :key="bName">
              <view class="table-row">
                <view class="row-label"><text>{{ bName }}</text></view>
                <view
                  v-for="phone in phones"
                  :key="phone.id"
                  class="cell"
                  :class="{ 'cell-best': isBestBenchmark(phone, bName), 'cell-worst': isWorstBenchmark(phone, bName) }"
                >
                  <text>{{ getBenchmarkVal(phone, bName) }}</text>
                </view>
              </view>
            </block>
          </template>
        </view>
      </scroll-view>

    <!-- 底部对比浮窗 -->
    <view
      v-if="storeRef.listSync.length > 0"
      class="compare-float"
      :class="{ expanded: floatExpanded }"
      @tap="floatExpanded = !floatExpanded"
    >
      <view class="float-main">
        <text class="float-badge">{{ storeRef.listSync.length }}</text>
        <text class="float-label">对比</text>
        <text class="float-arrow">{{ floatExpanded ? '▼' : '▲' }}</text>
      </view>
      <view v-if="floatExpanded" class="float-list">
        <view
          v-for="phone in storeRef.listSync"
          :key="phone.id"
          class="float-item"
          @tap.stop="onFloatRemove(phone.id)"
        >
          <image v-if="phone.coverImage" :src="phone.coverImage" class="float-img" mode="aspectFit" />
          <view v-else class="float-img-placeholder">{{ phone.brand?.charAt(0) }}</view>
          <text class="float-name">{{ phone.name }}</text>
          <text class="float-x">✕</text>
        </view>
        <view class="float-item go-btn" @tap.stop="goCompare">
          <text>开始对比 ⚖️</text>
        </view>
      </view>
    </view>

    <!-- 导航占位 -->
    <view style="height: 88rpx" />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { compareApi, api } from '@/utils/request.js'
import compareStore from '@/store/compare.js'

// 状态
const storeRef = ref(compareStore) // 响应式包装，每次 onShow 刷新引用
const loading = ref(false)
const phones = ref([])
const activeTab = ref('basic')
const floatExpanded = ref(false)
const statusBarHeight = ref(20)

const tabs = [
  { key: 'basic', label: '基础' },
  { key: 'game', label: '游戏' },
  { key: 'screen', label: '屏幕' },
  { key: 'battery', label: '续航' },
  { key: 'benchmark', label: '跑分' },
]

const emptySlots = computed(() => Math.max(0, 3 - phones.value.length))
const showPhonePicker = ref(false)
const allPhoneList = ref([])

// 加载轻量级机型选择列表（仅 id、brand、name）
async function loadAllPhones() {
  try {
    const list = await api.getPhoneSelectList()
    allPhoneList.value = (list || []).map(p => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
    }))
  } catch (e) {
    console.error('加载机型列表失败:', e)
  }
}

// 选择机型
function onPickPhone(item) {
  console.log('选择机型:', item)
  if (compareStore.isIn(item.id)) return
  const result = compareStore.add({ id: item.id, name: item.name, brand: item.brand })
  console.log('添加结果:', result)
  if (result.ok) {
    showPhonePicker.value = false
    loadData()
  } else {
    uni.showToast({ title: result.msg, icon: 'none' })
  }
}

// 获取状态栏高度（px 转 rpx，1px ≈ 2rpx）
try {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = (sysInfo.statusBarHeight || 20) * 2
} catch (e) { /* ignore */ }

// 加载数据
async function loadData() {
  const list = compareStore.listSync
  console.log('loadData - 对比列表:', list)
  if (!list.length) return
  loading.value = true
  try {
    const ids = list.map(p => p.id)
    const res = await compareApi.get(ids)
    console.log('loadData - 获取到数据:', res?.length, '条')
    phones.value = res || []
  } catch (e) {
    console.error('对比数据加载失败', e)
  } finally {
    loading.value = false
  }
}

// 工具函数
function isBest(values, val) {
  if (!val || values.length < 2) return false
  const nums = values.filter(v => v != null && !isNaN(parseNum(v)))
  if (nums.length < 2) return false
  const max = Math.max(...nums.map(parseNum))
  return parseNum(val) === max
}

function isWorst(values, val) {
  if (!val || values.length < 2) return false
  const nums = values.filter(v => v != null && !isNaN(parseNum(v)))
  if (nums.length < 2) return false
  const min = Math.min(...nums.map(parseNum))
  return parseNum(val) === min
}

function parseNum(v) {
  const n = String(v).replace(/[^0-9.]/g, '')
  return parseFloat(n) || 0
}

// ===== 基础参数 =====
const basicRows = computed(() => {
  const rows = []
  const labelMap = {}

  phones.value.forEach(p => {
    ;(p.basicItems || []).forEach(item => {
      if (!labelMap[item.label]) labelMap[item.label] = []
      labelMap[item.label].push(item.value)
    })
  })

  Object.entries(labelMap).forEach(([label, vals]) => {
    rows.push({
      label,
      values: vals,
      getVal: (phone) => (phone.basicItems || []).find(i => i.label === label)?.value || null,
    })
  })

  return rows
})

// ===== 游戏测试 =====
const allGames = computed(() => {
  const set = new Set()
  phones.value.forEach(p => (p.gameTests || []).forEach(g => set.add(g.gameName)))
  return [...set]
})

function getGameVal(phone, gameName, field) {
  const g = (phone.gameTests || []).find(g => g.gameName === gameName)
  if (!g) return '—'
  if (field === 'fps') return g.avgFps != null ? g.avgFps.toFixed(2) + ' fps' : '—'
  if (field === 'settings') return g.settings || null
  if (field === 'power') return g.power != null ? g.power + ' W' : null
  return '—'
}

function isBestGame(phone, gameName, field) {
  const vals = phones.value.map(p => {
    const g = (p.gameTests || []).find(g => g.gameName === gameName)
    if (!g) return null
    if (field === 'fps') return g.avgFps != null ? parseFloat(g.avgFps) : null
    if (field === 'power') return g.power != null ? parseFloat(g.power) : null
    return null
  }).filter(v => v !== null)
  if (vals.length < 2) return false
  const g = (phone.gameTests || []).find(g => g.gameName === gameName)
  if (!g) return false
  const val = field === 'fps' ? g.avgFps : g.power
  if (val == null) return false
  return parseFloat(val) === Math.max(...vals)
}

function isWorstGame(phone, gameName, field) {
  const vals = phones.value.map(p => {
    const g = (p.gameTests || []).find(g => g.gameName === gameName)
    if (!g) return null
    if (field === 'fps') return g.avgFps != null ? parseFloat(g.avgFps) : null
    if (field === 'power') return g.power != null ? parseFloat(g.power) : null
    return null
  }).filter(v => v !== null)
  if (vals.length < 2) return false
  const g = (phone.gameTests || []).find(g => g.gameName === gameName)
  if (!g) return false
  const val = field === 'fps' ? g.avgFps : g.power
  if (val == null) return false
  return parseFloat(val) === Math.min(...vals)
}

// ===== 屏幕参数 =====
const screenRows = computed(() => {
  const rows = []
  const labelMap = {}

  phones.value.forEach(p => {
    ;(p.screenItems || []).forEach(item => {
      const label = item.label?.trim() || ''
      if (!labelMap[label]) labelMap[label] = []
      labelMap[label].push(item.value)
    })
  })

  Object.entries(labelMap).forEach(([label, vals]) => {
    rows.push({
      label,
      values: vals,
      getVal: (phone) => (phone.screenItems || []).find(i => (i.label?.trim() || '') === label)?.value || null,
    })
  })

  return rows
})

// ===== 续航测试 =====
const allScenes = computed(() => {
  const set = new Set()
  phones.value.forEach(p => (p.batteryTests || []).forEach(b => set.add(b.scene)))
  return [...set]
})

function getBatteryVal(phone, scene) {
  const b = (phone.batteryTests || []).find(b => b.scene === scene)
  if (!b) return '—'
  return b.duration || (b.dischargeRate != null ? b.dischargeRate + '%' : '—')
}

function isBestBattery(phone, scene) {
  const vals = phones.value.map(p => {
    const b = (p.batteryTests || []).find(b => b.scene === scene)
    if (!b || !b.duration) return null
    const n = parseDur(b.duration)
    return n
  }).filter(v => v !== null)
  if (vals.length < 2) return false
  const b = (phone.batteryTests || []).find(b => b.scene === scene)
  if (!b || !b.duration) return false
  return parseDur(b.duration) === Math.max(...vals)
}

function isWorstBattery(phone, scene) {
  const vals = phones.value.map(p => {
    const b = (p.batteryTests || []).find(b => b.scene === scene)
    if (!b || !b.duration) return null
    const n = parseDur(b.duration)
    return n
  }).filter(v => v !== null)
  if (vals.length < 2) return false
  const b = (phone.batteryTests || []).find(b => b.scene === scene)
  if (!b || !b.duration) return false
  return parseDur(b.duration) === Math.min(...vals)
}

function parseDur(dur) {
  // "18小时" -> 18, "1.8天" -> 43.2, "35分钟充满" -> 0
  if (!dur) return 0
  if (dur.includes('天')) return parseFloat(dur) * 24
  if (dur.includes('小时')) return parseFloat(dur.replace(/[^0-9.]/g, ''))
  return 0
}

// ===== 跑分 =====
const allBenchmarks = computed(() => {
  const set = new Set()
  phones.value.forEach(p => (p.benchmarks || []).forEach(b => set.add(b.name)))
  return [...set]
})

function getBenchmarkVal(phone, benchName) {
  const b = (phone.benchmarks || []).find(b => b.name === benchName)
  if (!b) return '—'
  if (b.score == null) return '—'
  if (b.score >= 1000000) return (b.score / 1000000).toFixed(2) + 'M'
  if (b.score >= 10000) return (b.score / 1000).toFixed(1) + 'K'
  return b.score.toLocaleString()
}

function isBestBenchmark(phone, benchName) {
  const vals = phones.value.map(p => {
    const b = (p.benchmarks || []).find(b => b.name === benchName)
    return b?.score != null ? b.score : null
  }).filter(v => v !== null)
  if (vals.length < 2) return false
  const b = (phone.benchmarks || []).find(b => b.name === benchName)
  if (!b || b.score == null) return false
  return b.score === Math.max(...vals)
}

function isWorstBenchmark(phone, benchName) {
  const vals = phones.value.map(p => {
    const b = (p.benchmarks || []).find(b => b.name === benchName)
    return b?.score != null ? b.score : null
  }).filter(v => v !== null)
  if (vals.length < 2) return false
  const b = (phone.benchmarks || []).find(b => b.name === benchName)
  if (!b || b.score == null) return false
  return b.score === Math.min(...vals)
}

// 操作
function onRemove(id) {
  compareStore.remove(id)
  phones.value = phones.value.filter(p => p.id !== id)
  storeRef.value = compareStore // 刷新响应式引用
  floatExpanded.value = false
}

function onFloatRemove(id) {
  onRemove(id)
}

function onClear() {
  uni.showModal({
    title: '清空对比',
    content: '确定清空所有对比机型吗？',
    confirmColor: '#4ade80',
    success: (res) => {
      if (res.confirm) {
        compareStore.clear()
        phones.value = []
        floatExpanded.value = false
      }
    },
  })
}

function goBack() {
  uni.navigateBack()
}

function goList() {
  uni.switchTab({ url: '/pages/index/index' })
}

function goCompare() {
  floatExpanded.value = false
  uni.navigateTo({ url: '/pages/compare/compare' })
}

onMounted(() => {
  loadData()
  loadAllPhones()
})

// 每次页面显示时刷新对比数据（对比列表可能被详情页追加）
onShow(() => {
  storeRef.value = compareStore // 刷新引用
  const list = compareStore.listSync
  if (!list.length) {
    phones.value = []
    return
  }
  const ids = list.map(p => p.id)
  const loadedIds = phones.value.map(p => p.id)
  // 只有列表变化了才重新请求
  if (JSON.stringify(ids.sort()) !== JSON.stringify(loadedIds.sort())) {
    loadData()
  }
})
</script>

<style lang="scss" scoped>
.compare-page {
  min-height: 100vh;
  background: #0a0a0a;
  padding-bottom: 120rpx;
}

// 导航栏
.nav-bar {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  padding: 0 30rpx;
  background: rgba(10, 10, 10, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #1a1a1a;

  .nav-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 88rpx;
  }

  .nav-left {
    width: 80rpx;
    flex-shrink: 0;
  }

  .nav-title {
    font-size: 34rpx;
    font-weight: 600;
    color: #fff;
    flex: 1;
    text-align: center;
  }

  .nav-right {
    width: 80rpx;
    flex-shrink: 0;
    height: 88rpx;
  }

  .icon {
    font-size: 48rpx;
    color: #fff;
    line-height: 1;
  }

  .nav-bottom {
    display: flex;
    justify-content: center;
    padding-bottom: 16rpx;
  }

  .clear-btn {
    font-size: 26rpx;
    color: #4ade80;
    padding: 8rpx 24rpx;
    border: 1rpx solid #4ade80;
    border-radius: 20rpx;
  }
}

// 空白提示
.empty-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 200rpx;

  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 30rpx;
  }

  .empty-text {
    font-size: 32rpx;
    color: #fff;
    margin-bottom: 16rpx;
  }

  .empty-sub {
    font-size: 26rpx;
    color: #666;
    margin-bottom: 60rpx;
  }

  .empty-btn {
    background: linear-gradient(135deg, #4ade80, #22c55e);
    color: #000;
    font-size: 30rpx;
    font-weight: 600;
    padding: 20rpx 60rpx;
    border-radius: 50rpx;
  }
}

// 机型卡片
.phone-header {
  padding: 24rpx 24rpx 0;
}

.phone-cards {
  display: flex;
  gap: 16rpx;
  overflow-x: auto;
  padding-bottom: 4rpx;

  &::-webkit-scrollbar {
    display: none;
  }
}

.phone-card {
  position: relative;
  flex-shrink: 0;
  width: 220rpx;
  border-radius: 24rpx;
  padding: 20rpx 16rpx 16rpx;
  overflow: hidden;

  .phone-img {
    width: 160rpx;
    height: 160rpx;
    object-fit: contain;
    margin: 0 auto 12rpx;
    display: block;
  }

  .phone-img-placeholder {
    width: 160rpx;
    height: 160rpx;
    background: rgba(255,255,255,0.08);
    border-radius: 20rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 12rpx;
    font-size: 60rpx;
    color: rgba(255,255,255,0.3);
  }

  .phone-info {
    .phone-name {
      display: block;
      font-size: 24rpx;
      color: rgba(255,255,255,0.85);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 4rpx;
    }

    .phone-price {
      display: block;
      font-size: 24rpx;
      color: #4ade80;
      font-weight: 600;
    }
  }

  .remove-btn {
    position: absolute;
    top: 8rpx;
    right: 8rpx;
    width: 40rpx;
    height: 40rpx;
    background: rgba(0,0,0,0.5);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22rpx;
    color: #fff;
  }

  .card-index {
    position: absolute;
    top: 8rpx;
    left: 8rpx;
    width: 36rpx;
    height: 36rpx;
    background: rgba(74, 222, 128, 0.9);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22rpx;
    font-weight: 700;
    color: #000;
  }

  &.empty-slot {
    border: 2px dashed #333;
    background: transparent;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 280rpx;

    .slot-plus {
      font-size: 60rpx;
      color: #333;
      line-height: 1;
      margin-bottom: 8rpx;
    }

    .slot-text {
      font-size: 22rpx;
      color: #444;
    }
  }
}

// Tab
.tab-bar {
  display: flex;
  padding: 0 24rpx;
  margin-top: 24rpx;
  border-bottom: 1px solid #1a1a1a;

  .tab-item {
    position: relative;
    padding: 16rpx 24rpx;
    font-size: 28rpx;
    color: #666;
    flex-shrink: 0;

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
      background: #4ade80;
      border-radius: 4rpx;
    }
  }
}

// 加载
.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 100rpx;
  color: #666;
  font-size: 28rpx;
  gap: 20rpx;

  .spinner {
    width: 60rpx;
    height: 60rpx;
    border: 4rpx solid #333;
    border-top-color: #4ade80;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// 对比表
.compare-scroll {
  padding: 0 24rpx 24rpx;
}

.compare-table {
  display: inline-block;
  min-width: 100%;
}

.section-title {
  font-size: 26rpx;
  color: #888;
  padding: 24rpx 0 12rpx;
  font-weight: 600;
  letter-spacing: 1px;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #1a1a1a;
  min-height: 72rpx;
  align-items: stretch;

  &.header-row {
    position: sticky;
    top: 0;
    background: #0a0a0a;
    z-index: 10;
  }

  &.sub-row {
    min-height: 60rpx;
    background: #0d0d0d;
  }
}

.row-label {
  width: 200rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 0 16rpx 0 0;
  font-size: 24rpx;
  color: #888;
  border-right: 1px solid #1a1a1a;

  &.sub-label {
    width: 200rpx;
    font-size: 22rpx;
    color: #555;
    padding-left: 24rpx;
  }
}

.cell {
  width: 240rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12rpx 8rpx;
  font-size: 24rpx;
  color: rgba(255,255,255,0.85);
  text-align: center;
  border-right: 1px solid #1a1a1a;
  word-break: break-all;

  &.phone-cell {
    font-size: 22rpx;
    color: #aaa;
    font-weight: 600;
  }

  &.sub-cell {
    font-size: 22rpx;
    color: #777;
  }

  &.cell-best {
    color: #4ade80;
    font-weight: 600;
    background: rgba(74, 222, 128, 0.05);
  }

  &.cell-worst {
    color: #f87171;
    background: rgba(248, 113, 113, 0.05);
  }

  &:last-child {
    border-right: none;
  }
}

// 浮窗
.compare-float {
  position: fixed;
  right: 24rpx;
  bottom: 40rpx;
  z-index: 999;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12rpx;

  .float-main {
    display: flex;
    align-items: center;
    gap: 8rpx;
    background: linear-gradient(135deg, #4ade80, #22c55e);
    color: #000;
    font-size: 26rpx;
    font-weight: 700;
    padding: 16rpx 28rpx;
    border-radius: 50rpx;
    box-shadow: 0 8rpx 32rpx rgba(74, 222, 128, 0.4);

    .float-badge {
      background: #000;
      color: #4ade80;
      border-radius: 50%;
      width: 36rpx;
      height: 36rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22rpx;
    }
  }

  .float-list {
    background: #1a1a1a;
    border-radius: 24rpx;
    padding: 16rpx;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    min-width: 320rpx;
    box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.5);
    border: 1px solid #2a2a2a;
  }

  .float-item {
    display: flex;
    align-items: center;
    gap: 12rpx;
    padding: 12rpx 16rpx;
    border-radius: 16rpx;
    background: #111;

    .float-img {
      width: 60rpx;
      height: 60rpx;
      border-radius: 12rpx;
    }

    .float-img-placeholder {
      width: 60rpx;
      height: 60rpx;
      background: #222;
      border-radius: 12rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28rpx;
      color: #555;
    }

    .float-name {
      flex: 1;
      font-size: 26rpx;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .float-x {
      font-size: 24rpx;
      color: #555;
    }

    &.go-btn {
      background: linear-gradient(135deg, rgba(74,222,128,0.15), rgba(34,197,94,0.1));
      border: 1px solid rgba(74,222,128,0.3);
      justify-content: center;
      color: #4ade80;
      font-size: 28rpx;
      font-weight: 600;
      margin-top: 8rpx;
    }
  }
}

// 选择机型弹窗
.picker-mask {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 200;
  display: flex;
  align-items: flex-end;
}

.picker-panel {
  width: 100%;
  height: 70vh;
  max-height: 900rpx;
  background: #111;
  border-radius: 24rpx 24rpx 0 0;
  display: flex;
  flex-direction: column;
}

.picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #1a1a1a;

  .picker-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #fff;
  }

  .picker-close {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    color: #666;
  }
}

.picker-list {
  flex: 1;
  height: 0;
  padding: 0 30rpx;
}

.picker-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #1a1a1a;

  &:active {
    opacity: 0.7;
  }

  &.disabled {
    opacity: 0.4;
  }

  .picker-phone-name {
    font-size: 28rpx;
    color: #fff;
  }

  .picker-tip {
    font-size: 22rpx;
    color: #4ade80;
  }
}

.picker-empty {
  text-align: center;
  padding: 80rpx 0;
  font-size: 26rpx;
  color: #666;
}
</style>
