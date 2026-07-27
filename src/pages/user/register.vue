<template>
  <view class="register-page">
    <view class="bg-glow"></view>

   

    <!-- Header -->
    <view class="header">
      <text class="page-title">创建账号</text>
      <text class="page-sub">加入百姓数码，探索手机评测世界</text>
    </view>

    <!-- 表单 -->
    <view class="form-card">
      <view class="input-group">
        <text class="input-icon">👤</text>
        <input
          class="input-field"
          v-model="form.username"
          type="text"
          placeholder="用户名 / 手机号"
          maxlength="32"
          confirm-type="next"
        />
      </view>

      <view class="input-group">
        <text class="input-icon">🔒</text>
        <input
          class="input-field"
          v-model="form.password"
          :password="!showPwd"
          placeholder="设置密码（至少6位）"
          maxlength="32"
          confirm-type="next"
        />
        <text class="eye-btn" @click="showPwd = !showPwd">{{ showPwd ? '👁️' : '👁️‍🗨️' }}</text>
      </view>

      <view class="input-group">
        <text class="input-icon">🔐</text>
        <input
          class="input-field"
          v-model="form.confirmPwd"
          :password="!showPwd"
          placeholder="确认密码"
          maxlength="32"
          confirm-type="done"
          @confirm="handleRegister"
        />
      </view>

      <!-- 错误提示 -->
      <view class="error-msg" v-if="errorMsg">{{ errorMsg }}</view>

      <!-- 注册按钮 -->
      <button class="register-btn" :loading="loading" @click="handleRegister">
        {{ loading ? '注册中...' : '注册' }}
      </button>

      <!-- 已有账号 -->
      <view class="login-link">
        已有账号？
        <text class="link-text" @click="goLogin">立即登录</text>
      </view>
    </view>
  </view>
</template>

<script>
import { BASE_URL } from '@/utils/request.js'

export default {
  data() {
    return {
      form: {
        username: '',
        password: '',
        confirmPwd: '',
      },
      showPwd: false,
      loading: false,
      errorMsg: '',
    }
  },
  methods: {
    async handleRegister() {
      this.errorMsg = ''
      if (!this.form.username.trim()) {
        this.errorMsg = '请输入用户名'
        return
      }
      if (this.form.username.trim().length < 3) {
        this.errorMsg = '用户名至少3个字符'
        return
      }
      if (!this.form.password || this.form.password.length < 6) {
        this.errorMsg = '密码至少6位'
        return
      }
      if (this.form.password !== this.form.confirmPwd) {
        this.errorMsg = '两次密码输入不一致'
        return
      }
      this.loading = true
      try {
        const res = await new Promise((resolve, reject) => {
          uni.request({
            url: BASE_URL + '/api/app-user/register',
            method: 'POST',
            data: {
              username: this.form.username.trim(),
              password: this.form.password,
            },
            header: { 'Content-Type': 'application/json' },
            success: (r) => {
              const resp = r.data || {}
              const isSuccess = resp.code === 200 || resp.code === 0
              const payload = resp.data || resp
              if (r.statusCode === 200 && isSuccess && payload) {
                resolve(payload)
              } else {
                reject(new Error(resp.message || '注册失败'))
              }
            },
            fail: () => reject(new Error('网络请求失败')),
          })
        })

        // 注册成功，自动登录并跳转
        uni.setStorageSync('pt_token', res.token)
        uni.setStorageSync('pt_user', {
          userId: res.userId,
          username: res.username,
          nickname: res.nickname,
          avatar: '',
        })

        uni.showToast({ title: '注册成功', icon: 'success' })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/index/index' })
        }, 800)
      } catch (e) {
        this.errorMsg = e.message
      } finally {
        this.loading = false
      }
    },

    goLogin() {
      uni.navigateBack({ delta: 1 })
    },
  },
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  background: #0a0a0a;
  padding: 0 40rpx;
  position: relative;
  overflow: hidden;
}

.bg-glow {
  position: absolute;
  top: -200rpx;
  right: -100rpx;
  width: 500rpx;
  height: 500rpx;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%);
  pointer-events: none;
}

.back-btn {
  padding-top: 80rpx;
  padding-bottom: 20rpx;
  font-size: 48rpx;
  color: #fff;
  width: 80rpx;
}

.header {
  margin-bottom: 48rpx;
}

.page-title {
  display: block;
  font-size: 52rpx;
  font-weight: 700;
  color: #fff;
  margin-bottom: 12rpx;
}

.page-sub {
  font-size: 26rpx;
  color: #555;
}

.form-card {
  width: 100%;
}

.input-group {
  display: flex;
  align-items: center;
  background: #111;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 16rpx;
  padding: 0 28rpx;
  height: 96rpx;
  margin-bottom: 24rpx;
  transition: border-color 0.2s;
}

.input-group:focus-within {
  border-color: rgba(99, 102, 241, 0.4);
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
  color: #f87171;
  font-size: 24rpx;
  margin-bottom: 20rpx;
  text-align: center;
}

.register-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #818cf8, #6366f1);
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: 600;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
}

.register-btn:active {
  opacity: 0.85;
}

.login-link {
  text-align: center;
  font-size: 26rpx;
  color: #555;
  margin-top: 32rpx;
}

.link-text {
  color: #818cf8;
  margin-left: 8rpx;
}
</style>
