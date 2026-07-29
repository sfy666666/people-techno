# 百姓数码 - UniApp 微信小程序

> 基于 **Vue 3 + UniApp + Vite** 的微信小程序脚手架，仿"小白测评数据库"暗色风格。

## 📁 项目结构

```
people-techno/
├── src/                          # 源码目录
│   ├── pages/                    # 页面
│   │   ├── index/index.vue       # 首页（轮播+3x2网格+卡片列表）
│   │   ├── news/news.vue         # 最新动态（Tab分类）
│   │   ├── about/about.vue       # 个人中心（用户信息/收藏/历史/菜单）
│   │   ├── phone/
│   │   │   ├── list.vue          # 更多机型（搜索+品牌/排序/价格筛选）
│   │   │   └── detail.vue        # 机型详情（基础数据/游戏/处理器/续航/屏幕）
│   │   ├── category/
│   │   │   ├── category.vue      # 综合性能榜（游戏帧率+功耗排行榜）
│   │   │   └── charge.vue        # 充电排行榜（有线/无线/快充表现）
│   │   ├── compare/compare.vue   # 机型对比（多机参数横向对比）
│   │   ├── rank/
│   │   │   ├── battery.vue       # 续航排行榜（使用时长排名）
│   │   │   └── benchmark.vue     # 跑分排行榜（CPU/GPU性能排名）
│   │   └── user/
│   │       ├── favorite.vue      # 我的收藏（已收藏的机型列表）
│   │       ├── history.vue       # 浏览历史（最近查看的机型记录）
│   │       ├── login.vue         # 登录（用户名密码登录）
│   │       └── register.vue      # 注册（新用户注册）
│   ├── static/                   # 静态资源
│   │   └── tabbar/               # 6 个 Tabbar 图标（81x81 PNG）
│   ├── components/               # 公共组件
│   │   └── pt-phone-card/        # 手机卡片（easycom 规范）
│   ├── App.vue                   # 应用入口
│   ├── main.js                   # 入口文件
│   ├── pages.json                # 页面路由 + tabbar 配置
│   ├── manifest.json             # 应用配置
│   └── uni.scss                  # 全局 SCSS 变量
├── scripts/
│   └── gen_icons.py              # tabbar 图标生成器（Pillow）
├── dist/                         # 编译产物（已 .gitignore）
│   ├── build/mp-weixin/          # 微信小程序
│   └── build/h5/                 # H5
├── index.html                    # H5 入口
├── vite.config.js                # Vite 配置
├── package.json
├── .gitignore
└── README.md
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
# 已配置 npmmirror 镜像加速
```

### 2. 运行到微信小程序（开发模式）

```bash
npm run dev:mp-weixin
```

编译产物输出到 `dist/dev/mp-weixin`，用微信开发者工具导入即可预览。

### 3. 编译发布

```bash
# 微信小程序生产包
npm run build:mp-weixin

# H5 生产包
npm run build:h5
```

### 4. 一键生成 Tabbar 图标

如需重新生成 tabbar 图标（需安装 Pillow）：

```bash
python scripts/gen_icons.py
```

## 🎨 设计规范

| 角色 | 颜色 | 用途 |
|---|---|---|
| 主色 | `#4ade80` | 薄荷绿（Tabbar/强调） |
| 强调色 | `#ff6b35` | 橙色（数据/价格） |
| 背景 | `#000000` | 纯黑主背景 |
| 卡片 | `#0a0a0a` / `#0d2e2e` | 深绿/深灰卡片 |
| 主文字 | `#ffffff` | 标题/正文 |
| 辅文字 | `#999999` | 次要信息 |

## ✨ 已实现功能

### 首页
- ✅ 顶部 **Swiper 自动轮播**（3 张，指示器）
- ✅ **3x2 网格菜单**（综合性能/续航/充电屏幕/机型/处理器性能/闪小白）
- ✅ "**最新数据更新**" 标题 + "**更多机型**" 入口
- ✅ **手机卡片列表**（含品牌/标签/箭头）
- ✅ **下拉刷新**

### Tabbar
- ✅ 首页 / 最新动态 / 关于
- ✅ 默认选中首页
- ✅ 6 个自绘 PNG 图标（绿/灰两色）

### 更多机型页
- ✅ 搜索框（实时过滤）
- ✅ 品牌 / 排序 / 价格 三联下拉筛选
- ✅ 双列卡片网格
- ✅ 空状态

### 机型详情页
- ✅ Hero 区（手机渲染 + 品牌 + 价格）
- ✅ 4 维评分卡
- ✅ 6 项核心参数
- ✅ 性能跑分（带进度条）
- ✅ 续航测试
- ✅ 底部操作栏（收藏/对比/购买）

### 个人中心
- ✅ 用户卡片（登录态）
- ✅ 数据统计（收藏/对比/历史）
- ✅ 菜单组（7 项）
- ✅ 清除缓存

## 📦 关键依赖

| 包 | 版本 | 用途 |
|---|---|---|
| `vue` | ^3.4 | 组合式 API |
| `@dcloudio/uni-app` | 3.0 | uni-app 运行时 |
| `@dcloudio/vite-plugin-uni` | 3.0 | Vite 编译插件 |
| `sass` | ^1.77 | SCSS 预编译 |

## 🔧 微信小程序配置

修改 `src/manifest.json` 中 `mp-weixin.appid` 为你自己的 AppID：

```json
"mp-weixin": {
  "appid": "wx你的AppID"
}
```

## 🧩 Vue 3 组合式 API 用法示例

```js
import { ref, computed, onMounted } from 'vue'
import { onLoad, onShow, onPullDownRefresh } from '@dcloudio/uni-app'

export default {
  setup() {
    const count = ref(0)
    const doubled = computed(() => count.value * 2)

    onLoad(() => console.log('页面加载'))
    onShow(() => console.log('页面显示'))
    onPullDownRefresh(() => {
      // 下拉刷新
    })

    return { count, doubled }
  }
}
```

## 📝 后续可扩展

- [ ] 接入真实 API（替换 mock）
- [ ] 用户登录/注册
- [ ] 机型对比功能
- [ ] 收藏云同步
- [ ] 数据可视化图表（echarts）
- [ ] 性能跑分动画
- [ ] 分享海报生成

## 🎯 编译验证

✅ 微信小程序：6 个页面正确生成 .wxml/.wxss/.js/.json 四件套
✅ H5：单页 SPA 正常输出
✅ Tabbar：6 个 PNG 图标正确复制
