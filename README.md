# PFD Demo - Vue.js Implementation

这是基于Vue.js框架实现的Primary Flight Display (PFD) 主飞行显示器。

## 项目说明

本项目将基于pygame实现的PFD系统完整迁移到Vue.js框架，所有功能逻辑保持不变。

## 功能组件

- **Attitude** - 人工地平线（姿态指示器）
- **Airspeed** - 空速指示器
- **Altitude** - 高度指示器
- **VerticalSpeed** - 垂直速度指示器
- **Heading** - 航向指示器

## 运行项目

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run serve

# 构建生产版本
npm run build
```

## 项目结构

```
src/
├── components/
│   ├── Attitude.vue          # 人工地平线组件
│   ├── Airspeed.vue          # 空速指示器组件
│   ├── Altitude.vue          # 高度指示器组件
│   ├── VerticalSpeed.vue     # 垂直速度指示器组件
│   ├── Heading.vue           # 航向指示器组件
│   └── PrimaryFlightDisplay.vue  # 主PFD组件
├── models/
│   └── AircraftState.js      # 飞机状态数据类
├── utils/
│   └── common.js             # 工具函数
├── App.vue                    # 主应用组件
└── main.js                    # 入口文件
```

## 功能特性

- 完整的PFD显示功能
- 实时数据更新
- FPS显示
- 响应式布局
- 与原Python版本逻辑完全一致

## 技术栈

- Vue 3
- Canvas API (用于绘制)
- ES6+

## 许可证

Copyright (c) 2022 Pablo Ramirez Escudero

This software is released under the MIT License.
https://opensource.org/licenses/MIT
