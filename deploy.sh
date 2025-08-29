#!/bin/bash

# Neko API Key Tool 部署脚本
# 使用前请先配置以下变量

# Docker Hub 用户名（请修改为你的用户名）
DOCKER_USERNAME="YOUR_DOCKERHUB_USERNAME"

# 镜像名称
IMAGE_NAME="nekoapi-token-app"

# 版本标签
VERSION="latest"

echo "🚀 开始部署 Neko API Key Tool..."

# 检查是否已配置 Docker Hub 用户名
if [ "$DOCKER_USERNAME" == "YOUR_DOCKERHUB_USERNAME" ]; then
    echo "❌ 错误：请先修改脚本中的 DOCKER_USERNAME 变量"
    exit 1
fi

# 1. Git 操作
echo "📦 准备 Git 提交..."
git add .
git commit -m "Deploy: $(date +'%Y-%m-%d %H:%M:%S')"

# 检查是否已添加远程仓库
if ! git remote | grep -q "origin"; then
    echo "⚠️  未找到远程仓库，请添加远程仓库："
    echo "   git remote add origin https://github.com/YOUR_USERNAME/neko-api-key-tool.git"
    echo "   然后重新运行此脚本"
    exit 1
fi

# 推送到远程仓库
echo "📤 推送到远程仓库..."
git push origin master

# 2. Docker 构建和推送
echo "🐳 构建 Docker 镜像..."
docker build -t $DOCKER_USERNAME/$IMAGE_NAME:$VERSION .

echo "📤 推送 Docker 镜像到 Docker Hub..."
docker push $DOCKER_USERNAME/$IMAGE_NAME:$VERSION

# 3. 生成部署命令
echo ""
echo "✅ 部署准备完成！"
echo ""
echo "📋 在服务器上执行以下命令进行部署："
echo ""
echo "# 1. 创建部署目录"
echo "mkdir -p ~/neko-api-deployment && cd ~/neko-api-deployment"
echo ""
echo "# 2. 下载部署文件"
echo "wget https://raw.githubusercontent.com/YOUR_USERNAME/neko-api-key-tool/master/docker-compose.prod.yml"
echo "wget https://raw.githubusercontent.com/YOUR_USERNAME/neko-api-key-tool/master/.env.example -O .env"
echo ""
echo "# 3. 编辑配置文件"
echo "nano .env  # 修改为你的实际配置"
echo "sed -i 's/YOUR_DOCKERHUB_USERNAME/$DOCKER_USERNAME/g' docker-compose.prod.yml"
echo ""
echo "# 4. 启动服务"
echo "docker-compose -f docker-compose.prod.yml up -d"
echo ""
echo "🎉 部署完成后，访问 http://your-server-ip 即可使用！"