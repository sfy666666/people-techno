<template>
  <view class="login-page">
    <!-- 背景光效 -->
    <view class="bg-glow"></view>

    <!-- Logo + 标题 -->
    <view class="header">
      <view class="logo-wrap">
        <text class="logo-icon">📱</text>
      </view>
      <text class="app-name">百姓数码</text>
      <text class="app-slogan">专注手机评测与对比</text>
    </view>

    <!-- 表单 -->
    <view class="form-card">
      <view class="form-title">登录账号</view>

      <view class="input-group">
        <text class="input-icon">👤</text>
        <input class="input-field" v-model="form.username" type="text" placeholder="用户名 / 手机号" maxlength="32"
          confirm-type="next" />
      </view>

      <view class="input-group">
        <text class="input-icon">🔒</text>
        <input class="input-field" v-model="form.password" :password="!showPwd" placeholder="密码" maxlength="32"
          confirm-type="done" @confirm="handleLogin" />
        <text class="eye-btn" @click="showPwd = !showPwd">{{ showPwd ? '👁️' : '👁️‍🗨️' }}</text>
      </view>

      <!-- 错误提示 -->
      <view class="error-msg" v-if="errorMsg">{{ errorMsg }}</view>

      <!-- 登录按钮 -->
      <button class="login-btn" :loading="loading" @click="handleLogin">
        {{ loading ? '登录中...' : '登录' }}
      </button>

      <!-- 注册链接 -->
      <view class="register-link">
        还没有账号？
        <text class="link-text" @click="goRegister">立即注册</text>
      </view>
      <view></view>

    </view>
  </view>
</template>

<script>
import { saveLogin } from '@/store/user.js'
import { BASE_URL } from '@/utils/request.js'

export default {
  data() {
    return {
      form: {
        username: '',
        password: '',
      },
      showPwd: false,
      loading: false,
      errorMsg: '',
    }
  },
  onLoad() {
    const token = uni.getStorageSync('pt_token')
    if (token) {
      uni.switchTab({ url: '/pages/index/index' })
    }
  },
  methods: {
    async handleLogin() {
      this.errorMsg = ''
      if (!this.form.username.trim()) {
        this.errorMsg = '请输入用户名'
        return
      }
      if (!this.form.password) {
        this.errorMsg = '请输入密码'
        return
      }
      this.loading = true
      try {
        const res = await new Promise((resolve, reject) => {
          uni.request({
            url: BASE_URL + '/api/app-user/login',
            method: 'POST',
            data: this.form,
            header: { 'Content-Type': 'application/json' },
            success: (r) => {
              debugger
              // 兼容 uni.request 自动解析后的数据结构
              const resp = r.data || {}
              const isSuccess = resp.code === 200 || resp.code === 0
              const payload = resp.data // 有的情况下 data 字段就是直接返回的数据
              if (isSuccess && payload) {
                resolve(payload)
              } else {
                reject(new Error(resp.message || '登录失败'))
              }
            },
            fail: (e) => reject(new Error('网络请求失败')),
          })
        })
        debugger
        // 保存 token + 用户信息
        saveLogin({
          token: res.token,
          userInfo: {
            userId: res.userId,
            username: res.username,
            nickname: res.nickname,
            avatar: res.avatar || '',
          },
        })
        uni.showToast({ title: '登录成功', icon: 'success' })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/index/index' })
        }, 800)

      } catch (e) {
        this.errorMsg = e.message
      } finally {
        this.loading = false
      }
    },

    goRegister() {
      uni.navigateTo({ url: '/pages/user/register' })
    },
  },
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #0a0a0a;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 40rpx;
  position: relative;
  overflow: hidden;
}

.bg-glow {
  position: absolute;
  top: -200rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 600rpx;
  height: 600rpx;
  background: radial-gradient(circle, rgba(74, 222, 128, 0.12) 0%, transparent 70%);
  pointer-events: none;
}

.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 120rpx;
  margin-bottom: 60rpx;
}

.logo-wrap {
  width: 140rpx;
  height: 140rpx;
  background: linear-gradient(135deg, #1a1a1a, #2a2a2a);
  border-radius: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(74, 222, 128, 0.2);
  box-shadow: 0 0 40rpx rgba(74, 222, 128, 0.1);
  margin-bottom: 24rpx;
}

.logo-icon {
  font-size: 72rpx;
}

.app-name {
  font-size: 44rpx;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2rpx;
}

.app-slogan {
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
}

.form-card {
  width: 100%;
  background: linear-gradient(145deg, #141414, #1a1a1a);
  border-radius: 24rpx;
  padding: 48rpx 40rpx;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.form-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
  margin-bottom: 40rpx;
}

.input-group {
  display: flex;
  align-items: center;
  background: #0f0f0f;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16rpx;
  padding: 0 28rpx;
  height: 96rpx;
  margin-bottom: 24rpx;
  transition: border-color 0.2s;
}

.input-group:focus-within {
  border-color: rgba(74, 222, 128, 0.4);
}

.input-icon {
  font-size: 32rpx;
  margin-right: 16rpx;
  flex-shrink: 0;
}

.input-field {
  flex: 1;
  font-size: 30rpx;
  color: #fff;
  height: 100%;
}

.input-field::placeholder {
  color: #444;
}

.eye-btn {
  font-size: 32rpx;
  padding: 8rpx;
  flex-shrink: 0;
}

.error-msg {
  color: #ff6b6b;
  font-size: 24rpx;
  margin-bottom: 20rpx;
  text-align: center;
}

.login-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #4ade80, #22c55e);
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #0a0a0a;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 16rpx;
  border: none;
}

.login-btn:active {
  opacity: 0.85;
}

.register-link {
  text-align: center;
  font-size: 26rpx;
  color: #555;
  margin-top: 32rpx;
}

.link-text {
  color: #4ade80;
  margin-left: 8rpx;
}
</style>
