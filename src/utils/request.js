/**
 * 百姓数码 - 全局请求封装
 * 所有 API 调用统一经过此文件
 */

// API 基础地址（真机预览需改为电脑局域网IP）
// const BASE_URL = 'http://192.168.1.36:8080'
//外网映射地址  先执行命令开启外网映射才能访问 命令行：ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=60 -R 80:localhost:8080 serveo.net
const BASE_URL = 'https://green-dream-9as8t.trybore.com'


// token 读取辅助（避免直接引用 store）
function getToken() {
  return uni.getStorageSync('pt_token') || ''
}

/**
 * 请求封装
 * @param {string} path  - 接口路径，如 /api/home
 * @param {object} params - GET 参数对象
 * @param {object} options - 可选配置 { method, data, loading, needAuth }
 */
function request(path, params = {}, options = {}) {
  const {
    method = 'GET',
    data = {},
    loading = true,
    needAuth = false,
  } = options

  if (loading) {
    uni.showLoading({ title: '加载中...', mask: true })
  }

  return new Promise((resolve, reject) => {
    let url = BASE_URL + path
    if (method === 'GET' && Object.keys(params).length > 0) {
      const query = Object.entries(params)
        .filter(([, v]) => v !== null && v !== undefined && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&')
      if (query) url += '?' + query
    }

    const header = { 'Content-Type': 'application/json' }
    if (needAuth) {
      const token = getToken()
      if (token) {
        header['Authorization'] = 'Bearer ' + token
      }
    }

    uni.request({
      url,
      method,
      data: method === 'GET' ? {} : data,
      header,
      timeout: 15000,
      success: (res) => {
        if (loading) uni.hideLoading()
        if (res.statusCode === 200) {
          const result = res.data
          if (result.code === 200 || result.code === 0) {
            resolve(result.data)
          } else if (result.code === 401) {
            // token 无效或过期，清除登录状态
            uni.removeStorageSync('pt_token')
            uni.removeStorageSync('pt_user')
            uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
            reject(new Error('未登录'))
          } else {
            uni.showToast({ title: result.message || '请求失败', icon: 'none' })
            reject(new Error(result.message || '请求失败'))
          }
        } else if (res.statusCode === 500) {
          if (loading) uni.showToast({ title: '服务器错误', icon: 'none' })
          reject(new Error('服务器错误'))
        } else {
          if (loading) uni.showToast({ title: `网络错误 ${res.statusCode}`, icon: 'none' })
          reject(new Error(`网络错误 ${res.statusCode}`))
        }
      },
      fail: (err) => {
        if (loading) uni.hideLoading()
        console.error('请求失败:', err)
        uni.showToast({ title: '网络请求失败', icon: 'none' })
        reject(err)
      },
    })
  })
}

// 公开 API 方法（无需登录）
export const api = {
  getHome: () => request('/api/home'),
  getPhoneList: (params) => request('/api/phone/list', params),
  getPhoneSelectList: () => request('/api/phone/select-list'),
  getPhoneDetail: (id) => request(`/api/phone/detail/${id}`),
  getNews: (params) => request('/api/news', params),
  getHotRank: (period = 'today') => request('/api/hot-rank', { period }),
  getBenchmarkRank: (sortType = 'single_core') =>
    request(`/api/phone/benchmark-rank?sortType=${sortType}`),
  getBatteryRank: (params = {}) => request('/api/phone/battery-rank', params),
  getChargeRank: () => request('/api/phone/charge-rank'),
  getScreenRank: () => request('/api/phone/screen-rank'),
}

// 登录/注册 API（直接调用，不走 request 封装避免循环依赖）
export const authApi = {
  login: (data) => {
    return new Promise((resolve, reject) => {
      uni.request({
        url: BASE_URL + '/api/app-user/login',
        method: 'POST',
        data,
        header: { 'Content-Type': 'application/json' },
        success: (res) => {
          if (res.statusCode === 200 && (res.data.code === 200 || res.data.code === 0)) {
            resolve(res.data.data)
          } else {
            reject(new Error(res.data.message || '登录失败'))
          }
        },
        fail: (e) => reject(new Error('网络请求失败')),
      })
    })
  },
  register: (data) => {
    return new Promise((resolve, reject) => {
      uni.request({
        url: BASE_URL + '/api/app-user/register',
        method: 'POST',
        data,
        header: { 'Content-Type': 'application/json' },
        success: (res) => {
          if (res.statusCode === 200 && (res.data.code === 200 || res.data.code === 0)) {
            resolve(res.data.data)
          } else {
            reject(new Error(res.data.message || '注册失败'))
          }
        },
        fail: (e) => reject(new Error('网络请求失败')),
      })
    })
  },
  getUserInfo: () => request('/api/app-user/info', {}, { needAuth: true }),
  updateProfile: (data) => request('/api/app-user/profile', data, { method: 'PUT', needAuth: true }),
}

// 收藏/历史 API（需要登录）
export const historyApi = {
  add: (phoneId) => request('/api/app-user/history/add', {}, { method: 'POST', data: { phoneId }, needAuth: true }),
  list: () => request('/api/app-user/history/list', {}, { needAuth: true, loading: false }),
  clear: () => request('/api/app-user/history/clear', {}, { method: 'DELETE', needAuth: true }),
  remove: (phoneId) => request(`/api/app-user/history/${phoneId}`, {}, { method: 'DELETE', needAuth: true }),
}

export const favoriteApi = {
  add: (phoneId) => request('/api/app-user/favorite/add', {}, { method: 'POST', data: { phoneId }, needAuth: true }),
  remove: (phoneId) => request(`/api/app-user/favorite/${phoneId}`, {}, { method: 'DELETE', needAuth: true }),
  check: (phoneId) => request(`/api/app-user/favorite/check/${phoneId}`, {}, { needAuth: true, loading: false }),
  list: () => request('/api/app-user/favorite/list', {}, { needAuth: true, loading: false }),
  count: () => request('/api/app-user/favorite/count', {}, { needAuth: true, loading: false }),
}

export const compareApi = {
  get: (ids) => request('/api/phone/compare', { ids: ids.join(',') }, { loading: false }),
}

export { BASE_URL }
export default request
