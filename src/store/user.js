/**
 * 用户状态管理
 * 持久化 token + 用户信息到 Storage
 */

const TOKEN_KEY = 'pt_token'
const USER_KEY = 'pt_user'

// 获取当前状态
export function getUserState() {
  return {
    token: uni.getStorageSync(TOKEN_KEY) || '',
    userInfo: uni.getStorageSync(USER_KEY) || null,
  }
}

// 保存登录态
export function saveLogin({ token, userInfo }) {
  if (token) uni.setStorageSync(TOKEN_KEY, token)
  if (userInfo) uni.setStorageSync(USER_KEY, userInfo)
}

// 更新用户信息
export function updateUserInfo(userInfo) {
  if (userInfo) uni.setStorageSync(USER_KEY, userInfo)
}

// 退出登录
export function clearLogin() {
  uni.removeStorageSync(TOKEN_KEY)
  uni.removeStorageSync(USER_KEY)
}

// 兼容旧写法（如果其他地方用到了）
export default {
  get state() { return getUserState() },
  saveLogin,
  updateUserInfo,
  clearLogin,
}
