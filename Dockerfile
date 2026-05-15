FROM python:3.11-slim

WORKDIR /app

# 安装 Python 依赖
RUN pip install --no-cache-dir fastapi uvicorn python-multipart

# 安装 Node.js（用于构建前端）
RUN apt-get update && apt-get install -y nodejs npm && rm -rf /var/lib/apt/lists/*

# 复制前端并构建
COPY frontend/package.json frontend/package-lock.json* frontend/
RUN cd frontend && npm install && npm run build

# 复制后端
COPY backend/ backend/

# 创建数据目录
RUN mkdir -p /app/uploads /app/data

EXPOSE 8080

CMD ["uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", "8080"]
