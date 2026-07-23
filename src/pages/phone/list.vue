<template>
  <view class="phone-list-page">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>

    <!-- 自定义导航栏 -->
    <view class="nav-bar">
      <view class="nav-back" @tap="goBack">
        <text>‹</text>
      </view>
      <view class="nav-title">更多机型</view>
      <view class="nav-search" @tap="goSearch">
        <text>🔍</text>
      </view>
    </view>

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
          @input="onInput"
        />
        <text v-if="keyword" class="search-clear" @tap="clearKeyword">✕</text>
      </view>
    </view>

    <!-- 筛选 Tab -->
    <view class="filter-tabs">
      <view class="filter-tab" @tap="showBrandFilter = !showBrandFilter">
        <text>{{ selectedBrand || '品牌' }}</text>
        <text class="filter-arrow">▾</text>
      </view>
      <view class="filter-tab" @tap="showSortFilter = !showSortFilter">
        <text>{{ sortLabel }}</text>
        <text class="filter-arrow">▾</text>
      </view>
      <view class="filter-tab" @tap="showPriceFilter = !showPriceFilter">
        <text>{{ selectedPrice || '价格' }}</text>
        <text class="filter-arrow">▾</text>
      </view>
    </view>

    <!-- 品牌下拉 -->
    <view v-if="showBrandFilter" class="dropdown-panel">
      <view
        v-for="brand in brands"
        :key="brand"
        class="dropdown-item"
        :class="{ active: selectedBrand === brand }"
        @tap="selectBrand(brand)"
      >
        {{ brand || '全部品牌' }}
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
    <scroll-view scroll-y class="phone-scroll">
      <view class="phone-grid">
        <view
          v-for="phone in filteredPhones"
          :key="phone.id"
          class="phone-item"
          @tap="goDetail(phone)"
        >
          <view class="phone-item-image" :style="{ background: phone.imageColor }">
            <view class="phone-camera-dot"></view>
            <view class="phone-camera-dot"></view>
            <view class="phone-camera-dot"></view>
          </view>
          <view class="phone-item-name">{{ phone.name }}</view>
          <view class="phone-item-brand">{{ phone.brand }}</view>
          <view class="phone-item-tags">
            <text v-for="tag in phone.tags.slice(0, 2)" :key="tag" class="phone-tag-sm">{{ tag }}</text>
          </view>
        </view>
      </view>

      <view class="list-footer" v-if="filteredPhones.length > 0">
        <text>— 共 {{ filteredPhones.length }} 款机型 —</text>
      </view>

      <view class="empty-state" v-else>
        <text class="empty-icon">📭</text>
        <text class="empty-text">未找到匹配的机型</text>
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
    const keyword = ref('')
    const showBrandFilter = ref(false)
    const showSortFilter = ref(false)
    const showPriceFilter = ref(false)
    const selectedBrand = ref('')
    const selectedPrice = ref('')
    const sortBy = ref('default')

    const sortOptions = ref([
      { label: '综合排序', value: 'default' },
      { label: '最新发布', value: 'newest' },
      { label: '价格升序', value: 'price-asc' },
      { label: '价格降序', value: 'price-desc' }
    ])
    const sortLabel = computed(() => {
      return sortOptions.value.find(s => s.value === sortBy.value)?.label || '排序'
    })

    const priceOptions = ref([
      { label: '全部价格', min: 0, max: 99999 },
      { label: '2000 以下', min: 0, max: 1999 },
      { label: '2000-3999', min: 2000, max: 3999 },
      { label: '4000-5999', min: 4000, max: 5999 },
      { label: '6000 以上', min: 6000, max: 99999 }
    ])

    const allPhones = ref([
      { id: 1, name: 'REDMI K90 至尊版', brand: 'REDMI', price: 2599, tags: ['天玑9400+', '5500mAh', 'IP68'], imageColor: 'linear-gradient(135deg, #2a4a4a, #1a3030)' },
      { id: 2, name: '荣耀 X80 Pro Max', brand: 'HONOR', price: 3499, tags: ['骁龙8 Gen4', '6000mAh', '100W'], imageColor: 'linear-gradient(135deg, #3a4a3a, #1a2a1a)' },
      { id: 3, name: 'iQOO Neo11 Pro', brand: 'iQOO', price: 2299, tags: ['天玑9300+', '5000mAh', '120W'], imageColor: 'linear-gradient(135deg, #4a3a4a, #2a1a2a)' },
      { id: 4, name: 'realme GT7 Pro', brand: 'realme', price: 3299, tags: ['骁龙8 Gen4', '5800mAh', '100W'], imageColor: 'linear-gradient(135deg, #3a3a4a, #1a1a2a)' },
      { id: 5, name: '小米 15 Ultra', brand: 'Xiaomi', price: 6499, tags: ['骁龙8 Gen4', '6000mAh', '徕卡四摄'], imageColor: 'linear-gradient(135deg, #1a1a1a, #000)' },
      { id: 6, name: 'OPPO Find X9 Ultra', brand: 'OPPO', price: 6999, tags: ['天玑9500', '5000mAh', '哈苏联名'], imageColor: 'linear-gradient(135deg, #4a3a2a, #2a1a1a)' },
      { id: 7, name: 'vivo X200 Pro+', brand: 'vivo', price: 5999, tags: ['天玑9400', '5400mAh', '蔡司'], imageColor: 'linear-gradient(135deg, #2a3a4a, #1a2a3a)' },
      { id: 8, name: '华为 Mate 70 Pro+', brand: 'HUAWEI', price: 7999, tags: ['麒麟9100', '5700mAh', 'XMAGE'], imageColor: 'linear-gradient(135deg, #3a2a2a, #1a1a1a)' },
      { id: 9, name: '一加 13', brand: 'OnePlus', price: 4499, tags: ['骁龙8 Gen4', '6000mAh', '哈苏'], imageColor: 'linear-gradient(135deg, #2a2a3a, #1a1a2a)' },
      { id: 10, name: 'iPhone 17 Pro', brand: 'Apple', price: 8999, tags: ['A19 Pro', '4500mAh', 'iOS 19'], imageColor: 'linear-gradient(135deg, #3a3a3a, #1a1a1a)' }
    ])

    const brands = computed(() => {
      return ['', ...new Set(allPhones.value.map(p => p.brand))]
    })

    const filteredPhones = computed(() => {
      let result = [...allPhones.value]
      if (keyword.value) {
        const kw = keyword.value.toLowerCase()
        result = result.filter(p => p.name.toLowerCase().includes(kw) || p.brand.toLowerCase().includes(kw))
      }
      if (selectedBrand.value) {
        result = result.filter(p => p.brand === selectedBrand.value)
      }
      if (selectedPrice.value) {
        const opt = priceOptions.value.find(o => o.label === selectedPrice.value)
        if (opt) result = result.filter(p => p.price >= opt.min && p.price <= opt.max)
      }
      // 排序
      if (sortBy.value === 'newest') {
        result = result.sort((a, b) => b.id - a.id)
      } else if (sortBy.value === 'price-asc') {
        result = result.sort((a, b) => a.price - b.price)
      } else if (sortBy.value === 'price-desc') {
        result = result.sort((a, b) => b.price - a.price)
      }
      return result
    })

    onLoad(() => {
      try {
        const sysInfo = uni.getSystemInfoSync()
        statusBarHeight.value = sysInfo.statusBarHeight || 20
      } catch (e) {
        console.warn(e)
      }
    })

    const goBack = () => {
      uni.navigateBack()
    }

    const goSearch = () => {
      uni.showToast({ title: '搜索功能开发中', icon: 'none' })
    }

    const clearKeyword = () => {
      keyword.value = ''
    }

    const onSearch = () => {
      uni.showToast({ title: `搜索: ${keyword.value}`, icon: 'none' })
    }

    const onInput = () => {
      // 实时过滤
    }

    const selectBrand = (brand) => {
      selectedBrand.value = brand
      showBrandFilter.value = false
    }

    const selectSort = (s) => {
      sortBy.value = s.value
      showSortFilter.value = false
    }

    const selectPrice = (p) => {
      selectedPrice.value = p.label
      showPriceFilter.value = false
    }

    const goDetail = (phone) => {
      uni.navigateTo({
        url: `/pages/phone/detail?id=${phone.id}&name=${encodeURIComponent(phone.name)}`
      })
    }

    return {
      statusBarHeight,
      keyword,
      showBrandFilter,
      showSortFilter,
      showPriceFilter,
      selectedBrand,
      selectedPrice,
      sortBy,
      sortLabel,
      brands,
      sortOptions,
      priceOptions,
      filteredPhones,
      goBack,
      goSearch,
      clearKeyword,
      onSearch,
      onInput,
      selectBrand,
      selectSort,
      selectPrice,
      goDetail
    }
  }
}
</script>

<style lang="scss" scoped>
.phone-list-page {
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
  justify-content: space-between;
  padding: 20rpx 30rpx;
  background-color: #000000;

  .nav-back {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 50rpx;
    color: #ffffff;
  }

  .nav-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #ffffff;
  }

  .nav-search {
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
  }
}

.search-bar {
  padding: 10rpx 30rpx 20rpx;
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
  transition: background-color 0.2s;

  &:active {
    background-color: #2a2a2a;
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
  z-index: 100;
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

.phone-scroll {
  height: calc(100vh - 320rpx);
  padding: 20rpx 30rpx;
}

.phone-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.phone-item {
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

    &:nth-child(2) {
      left: 50rpx;
    }

    &:nth-child(3) {
      left: 80rpx;
    }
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
</style>
