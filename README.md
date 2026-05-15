# 结义口号录音管理系统

团队内部使用的口号录音管理工具，支持上传音频/视频文件，通过游戏ID关键词快速搜索并播放对应录音。

## 快速开始

### 环境要求
- Python 3.8+
- Node.js 18+
- 所需 Python 包：`fastapi`, `uvicorn`, `python-multipart`

### 安装与运行

#### 1. 安装 Python 依赖
```bash
pip install fastapi uvicorn python-multipart
```

#### 2. 安装前端依赖
```bash
cd frontend
npm install
```

#### 3. 启动后端
```bash
cd backend
python app.py
```
后端默认运行在 http://127.0.0.1:8900

#### 4. 启动前端（新终端）
```bash
cd frontend
npm run dev
```
前端默认运行在 http://localhost:5173

### 使用方法
1. 打开前端页面
2. 点击右下角 "+" 按钮上传录音
3. 填写游戏ID、录音人、口号，选择音频/视频文件
4. 上传成功后返回首页，通过搜索框输入游戏ID即可查找并播放

## 目录结构
```
├── backend/           # FastAPI 后端服务
│   ├── app.py         # 主应用（API 接口）
│   ├── uploads/       # 音频/视频文件存储目录
│   └── server.log     # 运行日志
├── frontend/          # React 前端
│   ├── src/
│   │   ├── pages/     # 页面组件（首页、上传页）
│   │   ├── services/  # API 调用
│   │   ├── types/     # TypeScript 类型定义
│   │   ├── utils/     # 工具函数
│   │   ├── App.tsx    # 根组件
│   │   └── main.tsx   # 入口文件
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── package.json
├── data/              # 数据存储
│   └── recordings.json  # 录音记录（JSON 格式）
└── README.md
```

## 技术栈
- **前端**: React 18 + TypeScript + Vite + Tailwind CSS
- **后端**: Python + FastAPI + Uvicorn
- **数据存储**: 本地 JSON 文件 + 文件系统

## 支持的文件格式
- 音频: MP3, WAV, OGG, M4A, AAC, WMA, FLAC, OPUS, AMR
- 视频: MP4, WebM, AVI, MOV, MKV, FLV
