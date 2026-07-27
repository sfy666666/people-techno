/**
 * 百姓数码 - 全局请求封装
 * 所有 API 调用统一经过此文件
 */

// API 基础地址（开发阶段用 localhost；上线时改为实际域名）
// const BASE_URL = 'http://192.168.1.36:8080'
//外网映射地址  先执行命令开启外网映射才能访问 命令行：ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=60 -R 80:localhost:8080 serveo.net
const BASE_URL = 'https://8ced6edcdb676cc4-122-234-78-103.serveousercontent.com'


/**
 * 请求封装
 * @param {string} path - 接口路径，如 /api/home
 * @param {object} params - GET 参数对象
 * @param {object} options - 可选配置 { method, data, loading }
 */
function request(path, params = {}, options = {}) {
  const {
    method = 'GET',
    data = {},
    loading = true,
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

    uni.request({
      url,
      method,
      data: method === 'GET' ? {} : data,
      header: {
        'Content-Type': 'application/json',
      },
      timeout: 15000,
      success: (res) => {
        if (loading) uni.hideLoading()
        if (res.statusCode === 200) {
          const result = res.data
          if (result.code === 200 || result.code === 0) {
            resolve(result.data)
          } else {
            uni.showToast({ title: result.message || '请求失败', icon: 'none' })
            reject(new Error(result.message || '请求失败'))
          }
        } else if (res.statusCode === 500) {
          uni.showToast({ title: '服务器错误', icon: 'none' })
          reject(new Error('服务器错误'))
        } else {
          uni.showToast({ title: `网络错误 ${res.statusCode}`, icon: 'none' })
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

// 公开 API 方法
export const api = {
  // 首页聚合
  getHome: () => request('/api/home'),

  // 机型列表
  getPhoneList: (params) => request('/api/phone/list', params),

  // 机型详情
  getPhoneDetail: (id) => request(`/api/phone/detail/${id}`),

  // 最新动态列表
  getNews: (params) => request('/api/news', params),

  // 热搜榜 (period: today|week)
  getHotRank: (period = 'today') => request('/api/hot-rank', { period }),

  // 处理器性能排行榜（单核/多核/安兔兔）
  getBenchmarkRank: (sortType = 'single_core') =>
    request(`/api/phone/benchmark-rank?sortType=${sortType}`),

  // 续航排行榜（真实数据库数据，按综合续航降序）
  getBatteryRank: () => request('/api/phone/battery-rank'),

  // 充电排行榜（按有线+无线总功率降序）
  getChargeRank: () => request('/api/phone/charge-rank'),

  // 屏幕排行榜（按峰值亮度 nits 降序）
  getScreenRank: () => request('/api/phone/screen-rank'),
}

export default request
