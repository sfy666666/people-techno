/**
 * 浏览历史管理
 * 本地存储，最多保存 50 条
 */

const HISTORY_KEY = 'pt_history'
const MAX_COUNT = 50

/**
 * 获取浏览历史列表
 */
export function getHistory() {
  try {
    const list = uni.getStorageSync(HISTORY_KEY)
    return Array.isArray(list) ? list : []
  } catch (e) {
    return []
  }
}

/**
 * 添加浏览记录
 * @param {Object} phone - { id, brand, name, coverImage }
 */
export function addHistory(phone) {
  if (!phone || !phone.id) return
  
  let list = getHistory()
  
  // 移除重复项（同一机型只保留最新）
  list = list.filter(item => item.phoneId !== phone.id)
  
  // 新记录插入头部
  list.unshift({
    phoneId: phone.id,
    brand: phone.brand || '',
    name: phone.name || '',
    coverImage: phone.coverImage || '',
    viewTime: Date.now(),
  })
  
  // 限制数量
  if (list.length > MAX_COUNT) {
    list = list.slice(0, MAX_COUNT)
  }
  
  uni.setStorageSync(HISTORY_KEY, list)
}

/**
 * 清空浏览历史
 */
export function clearHistory() {
  uni.removeStorageSync(HISTORY_KEY)
}

/**
 * 删除单条记录
 */
export function removeHistory(phoneId) {
  let list = getHistory()
  list = list.filter(item => item.phoneId !== phoneId)
  uni.setStorageSync(HISTORY_KEY, list)
}
