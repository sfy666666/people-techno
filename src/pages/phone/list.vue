<template>
  <view class="phone-list-page">
    <!-- 搜索框 -->
    <view class="search-bar">
      <view class="search-input-wrap">
        <text class="search-icon">🔍</text>
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索机型名称/品牌"
          placeholder-class="search-placeholder"
          @confirm="onSearch"
        />
        <text v-if="keyword" class="search-clear" @tap="clearKeyword">✕</text>
      </view>
    </view>

    <!-- 筛选 Tab -->
    <view class="filter-tabs">
      <view class="filter-tab" :class="{ active: showBrandFilter }" @tap="toggleFilter('brand')">
        <text>{{ selectedBrand || '品牌' }}</text>
        <text class="filter-arrow">▾</text>
      </view>
      <view class="filter-tab" :class="{ active: showSortFilter }" @tap="toggleFilter('sort')">
        <text>{{ sortLabel }}</text>
        <text class="filter-arrow">▾</text>
      </view>
      <view class="filter-tab" :class="{ active: showPriceFilter }" @tap="toggleFilter('price')">
        <text>{{ selectedPrice || '价格' }}</text>
        <text class="filter-arrow">▾</text>
      </view>
    </view>

    <!-- 品牌下拉 -->
    <view v-if="showBrandFilter" class="dropdown-panel">
      <view
        class="dropdown-item"
        :class="{ active: !selectedBrand }"
        @tap="selectBrand('')"
      >
        全部品牌
      </view>
      <view
        v-for="brand in brandOptions"
        :key="brand"
        class="dropdown-item"
        :class="{ active: selectedBrand === brand }"
        @tap="selectBrand(brand)"
      >
        {{ brand }}
      </view>
    </view>

    <!-- 排序下拉 -->
    <view v-if="showSortFilter" class="dropdown-panel">
      <view
        v-for="s in sortOptions"
        :key="s.value"
        class="dropdown-item"
        :class="{ active: sortBy === s.value }"
        @tap="selectSort(s)"
      >
        {{ s.label }}
      </view>
    </view>

    <!-- 价格下拉 -->
    <view v-if="showPriceFilter" class="dropdown-panel">
      <view
        v-for="p in priceOptions"
        :key="p.label"
        class="dropdown-item"
        :class="{ active: selectedPrice === p.label }"
        @tap="selectPrice(p)"
      >
        {{ p.label }}
      </view>
    </view>

    <!-- 机型列表 -->
    <scroll-view
      scroll-y
      class="phone-scroll"
      lower-threshold="80"
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      refresher-default-style="none"
      @refresherrefresh="onPullDown"
      @scrolltolower="loadMore"
    >

      <!-- 骨架屏 -->
      <view v-if="loading && phoneList.length === 0" class="phone-grid">
        <view v-for="i in 8" :key="i" class="phone-item skeleton-item">
          <view class="skeleton-img"/>
          <view class="skeleton-line" style="width:70%;height:28rpx;margin:16rpx 0 8rpx"/>
          <view class="skeleton-line" style="width:40%;height:22rpx"/>
        </view>
      </view>

      <!-- 数据列表 -->
      <view v-else class="phone-grid">
        <view
          v-for="phone in phoneList"
          :key="phone.id"
          class="phone-item"
          @tap="goDetail(phone)"
        >
          <image
              v-if="phone.coverImage"
              class="phone-item-image"
              :src="phone.coverImage"
              mode="aspectFit"
          />
          <view v-else class="phone-item-image" :style="{ background: phone.imageColor || phone.bgColor || '#1a1a1a' }">
            <view class="phone-camera-dot"></view>
            <view class="phone-camera-dot"></view>
            <view class="phone-camera-dot"></view>
          </view>
          <view class="phone-item-name">
            <text>{{getPhoneName(phone)}} </text>
          </view>
          <view class="phone-item-brand">{{ phone.brand }}</view>
          <view class="phone-item-tags">
            <text v-for="tag in (phone.tags || []).slice(0, 2)" :key="tag" class="phone-tag-sm">{{ tag }}</text>
          </view>
          <view class="phone-item-price" v-if="phone.price">¥{{ phone.price.toLocaleString() }}</view>
        </view>
      </view>

      <view class="list-footer" v-if="!loading && phoneList.length > 0 && !keyword">
        <text>— 共 {{ total }} 款机型 —</text>
      </view>

      <view class="list-footer" v-if="!loading && phoneList.length > 0 && keyword">
        <text>— 搜索到 {{ total }} 款 —</text>
      </view>

      <view class="list-footer" v-if="loadingMore">
        <text>加载中...</text>
      </view>

      <view class="empty-state" v-if="!loading && phoneList.length === 0">
        <text class="empty-icon">📭</text>
        <text class="empty-text">未找到匹配的机型</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { ref, computed } from 'vue'
import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app'
import { api } from '../../utils/request.js'

export default {
  setup() {
    const statusBarHeight = ref(20)
    const loading = ref(true)
    const loadingMore = ref(false)
    const refreshing = ref(false)
    const phoneList = ref([])          // 当前页数据
    const total = ref(0)               // 总数
    const page = ref(1)                 // 当前页
    const pageSize = ref(10)           // 每页条数
    const keyword = ref('')
    const showBrandFilter = ref(false)
    const showSortFilter = ref(false)
    const showPriceFilter = ref(false)
    const selectedBrand = ref('')
    const selectedPrice = ref('')
    const sortBy = ref('default')

    const sortOptions = [
      { label: '最新发布', value: 'newest' },
      { label: '价格升序', value: 'price-asc' },
      { label: '价格降序', value: 'price-desc' },
      { label: '综合排序', value: 'default' },
    ]

    const sortLabel = computed(() => {
      return sortOptions.find(s => s.value === sortBy.value)?.label || '排序'
    })

    const priceOptions = [
      { label: '全部价格', min: 0, max: 99999 },
      { label: '2000 以下', min: 0, max: 1999 },
      { label: '2000-3999', min: 2000, max: 3999 },
      { label: '4000-5999', min: 4000, max: 5999 },
      { label: '6000 以上', min: 6000, max: 99999 },
    ]

    // 解析响应(兼容 {list} / {records} / [array] 三种格式)
    const parseList = (raw) => {
      const arr = Array.isArray(raw) ? raw : (raw && (raw.list || raw.records) ? (raw.list || raw.records) : [])
      return arr.map(p => ({
        ...p,
        id: p.id,
        name: p.name,
        brand: p.brand,
        price: p.price || 0,
        bgColor: p.bgColor || '#1a1a1a',
        imageColor: p.imageColor || '#2a2a2a',
        score: p.score || '',
        scoreLabel: p.scoreLabel || '',
        processor: p.processor || '',
        tags: Array.isArray(p.tags) ? p.tags : (typeof p.tags === 'string' && p.tags ? p.tags.split(',').filter(Boolean) : []),
      }))
    }

    const getPhoneName = (phone) => {
      if(phone.brand === 'Apple') return phone.name
      return phone.name.includes(phone.brand) ? phone.name : (phone.brand + ' ' + phone.name)
    }

    // 是否有更多数据
    const hasMore = computed(() => phoneList.value.length < total.value)

    // 从 API 拉取列表
    const loadPhones = async (reset = false) => {
      if (reset) {
        page.value = 1
        phoneList.value = []
      }
      loading.value = reset && !refreshing.value
      loadingMore.value = !reset
      // 价格区间
      let minPrice, maxPrice
      if (selectedPrice.value) {
        const opt = priceOptions.find(o => o.label === selectedPrice.value)
        if (opt) { minPrice = opt.min || undefined; maxPrice = opt.max < 99999 ? opt.max : undefined }
      }
      try {
        const data = await api.getPhoneList({
          page: page.value,
          pageSize: pageSize.value,
          keyword: keyword.value.trim() || undefined,
          brand: selectedBrand.value || undefined,
          sortBy: sortBy.value !== 'default' ? sortBy.value : undefined,
          minPrice,
          maxPrice,
        })
        const items = parseList(data)
        if (reset) {
          phoneList.value = items
        } else {
          phoneList.value.push(...items)
        }
        total.value = data.total || 0
      } catch (e) {
        console.error('加载机型列表失败:', e)
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        if (!refreshing.value) loading.value = false
        loadingMore.value = false
      }
    }

    // 加载更多
    const loadMore = () => {
      if (loadingMore.value || !hasMore.value) return
      page.value++
      loadPhones(false)
    }

    // 关闭所有下拉
    const closeAll = () => {
      showBrandFilter.value = false
      showSortFilter.value = false
      showPriceFilter.value = false
    }

    const toggleFilter = (type) => {
      const wasOpen = (type === 'brand' && showBrandFilter.value)
        || (type === 'sort' && showSortFilter.value)
        || (type === 'price' && showPriceFilter.value)
      closeAll()
      if (!wasOpen) {
        if (type === 'brand') showBrandFilter.value = true
        else if (type === 'sort') showSortFilter.value = true
        else if (type === 'price') showPriceFilter.value = true
      }
    }

    const selectBrand = (brand) => {
      selectedBrand.value = brand
      closeAll()
      loadPhones(true)
    }

    const selectSort = (s) => {
      sortBy.value = s.value
      closeAll()
      loadPhones(true)
    }

    const selectPrice = (p) => {
      selectedPrice.value = p.label
      closeAll()
      loadPhones(true)
    }

    // 品牌选项：固定常用品牌
    const brandOptions = ['iPhone', '三星', '华为', 'OPPO', 'vivo', '小米', '一加', 'iQOO', '真我', '红米', '荣耀', '中兴', '联想']

    // 下拉刷新
    const onPullDown = () => {
      refreshing.value = true
      loadPhones(true).finally(() => {
        refreshing.value = false
        uni.stopPullDownRefresh()
      })
    }

    // 上拉加载更多（scroll-view 内通过 @scrolltolower 触发）

    onLoad(() => {
      loadPhones(true)
    })

    const goDetail = (phone) => {
      if (!phone) return
      uni.navigateTo({
        url: `/pages/phone/detail?id=${phone.id}&name=${encodeURIComponent(phone.name)}&brand=${encodeURIComponent(phone.brand)}&price=${phone.price || 0}`,
      })
    }

    const onSearch = () => {
      loadPhones(true)
    }

    const clearKeyword = () => {
      keyword.value = ''
    }

    return {
      statusBarHeight,
      loading,
      loadingMore,
      refreshing,
      phoneList,
      total,
      hasMore,
      keyword,
      showBrandFilter,
      showSortFilter,
      showPriceFilter,
      selectedBrand,
      selectedPrice,
      sortBy,
      sortLabel,
      sortOptions,
      priceOptions,
      brandOptions,
      goDetail,
      onSearch,
      clearKeyword,
      toggleFilter,
      selectBrand,
      selectSort,
      selectPrice,
      loadMore,
      onPullDown,
      getPhoneName
    }
  },
}
</script>

<style lang="scss" scoped>
.phone-list-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #000000;
}

.search-bar {
  padding: 10rpx 30rpx 20rpx;
  background-color: #000000;
  flex-shrink: 0;
}

.search-input-wrap {
  display: flex;
  align-items: center;
  background-color: #1a1a1a;
  border-radius: 32rpx;
  padding: 16rpx 24rpx;

  .search-icon {
    font-size: 26rpx;
    margin-right: 12rpx;
  }

  .search-input {
    flex: 1;
    font-size: 26rpx;
    color: #ffffff;
  }

  .search-placeholder {
    color: #666666;
  }

  .search-clear {
    font-size: 24rpx;
    color: #999999;
    padding: 8rpx;
  }
}

.filter-tabs {
  display: flex;
  padding: 0 30rpx 20rpx;
  gap: 20rpx;
  background-color: #000000;
  flex-shrink: 0;
}

.filter-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 0;
  background-color: #1a1a1a;
  border-radius: 16rpx;
  font-size: 26rpx;
  color: #cccccc;
  transition: all 0.2s;

  &:active {
    background-color: #2a2a2a;
  }

  &.active {
    color: #4ade80;
    background-color: rgba(74, 222, 128, 0.1);
    border: 1rpx solid rgba(74, 222, 128, 0.3);
  }

  .filter-arrow {
    font-size: 20rpx;
    margin-left: 8rpx;
  }
}

.dropdown-panel {
  position: absolute;
  left: 30rpx;
  right: 30rpx;
  background-color: #1a1a1a;
  border-radius: 16rpx;
  margin-top: -10rpx;
  z-index: 200;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.5);
  max-height: 500rpx;
  overflow-y: auto;
}

.dropdown-item {
  padding: 24rpx 30rpx;
  font-size: 26rpx;
  color: #cccccc;
  border-bottom: 1rpx solid #0a0a0a;
  transition: background-color 0.2s;

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background-color: #2a2a2a;
  }

  &.active {
    color: #4ade80;
    font-weight: 600;
  }
}

.refresh-tip {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20rpx 0;
  font-size: 24rpx;
  color: #666;
  &.active { color: #4ade80; }
}

.phone-scroll {
  flex: 1;
  padding: 0 30rpx 60rpx;
  box-sizing: border-box;
  overflow-y: auto;
}

.phone-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
  padding-top: 10rpx;
  padding-bottom: 80rpx;
  width: 100%;
}

.phone-item {
  width: 340rpx;
  background-color: #0a0a0a;
  border-radius: 20rpx;
  padding: 24rpx;
  border: 1rpx solid #1a1a1a;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}

.phone-item-image {
  width: 100%;
  height: 260rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  position: relative;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.3);

  .phone-camera-dot {
    position: absolute;
    top: 20rpx;
    left: 20rpx;
    width: 22rpx;
    height: 22rpx;
    background-color: #000000;
    border-radius: 50%;

    &:nth-child(2) { left: 50rpx; }
    &:nth-child(3) { left: 80rpx; }
  }
}

.phone-item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 6rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.phone-item-brand {
  font-size: 22rpx;
  color: #999999;
  margin-bottom: 16rpx;
  letter-spacing: 1rpx;
}

.phone-item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6rpx;
}

.phone-tag-sm {
  font-size: 20rpx;
  color: #4ade80;
  background-color: rgba(74, 222, 128, 0.1);
  border: 1rpx solid rgba(74, 222, 128, 0.25);
  padding: 4rpx 12rpx;
  border-radius: 14rpx;
}

.phone-item-price {
  font-size: 26rpx;
  font-weight: 600;
  color: #4ade80;
  margin-top: 10rpx;
}

.list-footer {
  text-align: center;
  padding: 40rpx 0 20rpx;
  font-size: 22rpx;
  color: #555555;
}

.empty-state {
  text-align: center;
  padding: 200rpx 0;

  .empty-icon {
    font-size: 100rpx;
    display: block;
    margin-bottom: 30rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #666666;
  }
}

/* 骨架屏 */
.skeleton-item {
  pointer-events: none;
}

.skeleton-img {
  width: 100%;
  height: 260rpx;
  border-radius: 16rpx;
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
