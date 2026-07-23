<template>
  <view
    class="pt-phone-card"
    :style="{ background: bgColor || defaultBg }"
    @tap="onTap"
  >
    <view class="card-image-wrap">
      <view class="card-image" :style="{ background: imageColor }">
        <view class="camera-dot"></view>
        <view class="camera-dot"></view>
        <view class="camera-dot"></view>
      </view>
    </view>
    <view class="card-info">
      <view class="card-name">{{ name }}</view>
      <view class="card-brand">{{ brand }}</view>
      <view class="card-tags" v-if="tags && tags.length">
        <text v-for="t in tags" :key="t" class="card-tag">{{ t }}</text>
      </view>
    </view>
    <view class="card-arrow" v-if="showArrow">
      <text>›</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'pt-phone-card',
  props: {
    id: { type: [Number, String], default: '' },
    name: { type: String, required: true },
    brand: { type: String, default: '' },
    tags: { type: Array, default: () => [] },
    bgColor: { type: String, default: '' },
    imageColor: { type: String, default: 'linear-gradient(135deg, #1a1a1a, #0a0a0a)' },
    showArrow: { type: Boolean, default: true }
  },
  emits: ['tap'],
  computed: {
    defaultBg() {
      return 'linear-gradient(135deg, #0d2e2e 0%, #1a4040 100%)'
    }
  },
  methods: {
    onTap() {
      this.$emit('tap', { id: this.id, name: this.name })
    }
  }
}
</script>

<style lang="scss" scoped>
.pt-phone-card {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-radius: 20rpx;
  border: 1rpx solid rgba(74, 222, 128, 0.15);
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}

.card-image-wrap {
  width: 100rpx;
  height: 130rpx;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.card-image {
  width: 100%;
  height: 100%;
  border-radius: 16rpx;
  position: relative;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.4);

  .camera-dot {
    position: absolute;
    top: 10rpx;
    left: 10rpx;
    width: 14rpx;
    height: 14rpx;
    background-color: #000000;
    border-radius: 50%;

    &:nth-child(2) { left: 30rpx; }
    &:nth-child(3) { left: 50rpx; }
  }
}

.card-info {
  flex: 1;
  overflow: hidden;
}

.card-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-brand {
  font-size: 22rpx;
  color: #999999;
  margin-bottom: 12rpx;
  letter-spacing: 1rpx;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.card-tag {
  font-size: 20rpx;
  color: #4ade80;
  background-color: rgba(74, 222, 128, 0.1);
  border: 1rpx solid rgba(74, 222, 128, 0.25);
  padding: 4rpx 12rpx;
  border-radius: 16rpx;
}

.card-arrow {
  font-size: 40rpx;
  color: rgba(255, 255, 255, 0.3);
  margin-left: 16rpx;
  line-height: 1;
}
</style>
