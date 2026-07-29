/**
 * 对比状态管理
 * 最多同时对比 3 款机型
 */

const MAX_COMPARE = 3

// 获取本地存储的对比列表
function getStored() {
  try {
    return uni.getStorageSync('pt_compare') || []
  } catch {
    return []
  }
}

// 单例状态
let _list = getStored()

export function getCompareList() {
  return _list
}

export function addCompare(phone) {
  if (_list.some(p => p.id === phone.id)) return { ok: false, msg: '已在对比中' }
  if (_list.length >= MAX_COMPARE) return { ok: false, msg: `最多对比${MAX_COMPARE}款机型` }
  _list.push(phone)
  _save()
  return { ok: true }
}

export function removeCompare(id) {
  _list = _list.filter(p => p.id !== id)
  _save()
}

export function clearCompare() {
  _list = []
  _save()
}

export function isInCompare(id) {
  return _list.some(p => p.id === id)
}

function _save() {
  try {
    uni.setStorageSync('pt_compare', _list)
  } catch {}
}

export default {
  get list() { return _list },
  get length() { return _list.length },
  get MAX() { return MAX_COMPARE },
  get listSync() { return getCompareList() },
  add: addCompare,
  remove: removeCompare,
  clear: clearCompare,
  isIn: isInCompare,
}
