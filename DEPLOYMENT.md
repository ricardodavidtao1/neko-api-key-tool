# Neko API Key Tool 部署指南

本指南将帮助你将项目推送到Git远程仓库，构建Docker镜像并在服务器上部署。

## 步骤 1: 推送到 Git 远程仓库

### 1.1 在 GitHub/GitLab 创建新仓库

1. 登录 GitHub 或 GitLab
2. 创建一个新的仓库（不要初始化 README）
3. 复制仓库的 SSH 或 HTTPS 地址

### 1.2 推送代码到远程仓库

```bash
# 添加所有文件到 Git
git add .

# 提交更改
git commit -m "Initial commit"

# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/YOUR_USERNAME/neko-api-key-tool.git

# 推送到远程仓库
git push -u origin master
```

## 步骤 2: 构建并推送 Docker 镜像

### 2.1 登录 Docker Hub

```bash
# 登录 Docker Hub（需要先注册账号）
docker login

# 输入你的 Docker Hub 用户名和密码
```

### 2.2 构建 Docker 镜像

```bash
# 在项目根目录执行构建命令
# 替换 YOUR_DOCKERHUB_USERNAME 为你的 Docker Hub 用户名
docker build -t YOUR_DOCKERHUB_USERNAME/nekoapi-token-app:latest .

# 可选：为镜像添加版本标签
docker tag YOUR_DOCKERHUB_USERNAME/nekoapi-token-app:latest YOUR_DOCKERHUB_USERNAME/nekoapi-token-app:v1.0.0
```

### 2.3 推送镜像到 Docker Hub

```bash
# 推送 latest 标签
docker push YOUR_DOCKERHUB_USERNAME/nekoapi-token-app:latest

# 如果创建了版本标签，也推送版本标签
docker push YOUR_DOCKERHUB_USERNAME/nekoapi-token-app:v1.0.0
```

## 步骤 3: 在服务器上部署

### 3.1 准备服务器

1. 确保服务器已安装 Docker 和 Docker Compose
2. 将以下文件复制到服务器：
   - `docker-compose.prod.yml`
   - `.env`（基于 `.env.example` 创建）

### 3.2 在服务器上克隆仓库（方法一）

```bash
# SSH 登录到服务器
ssh user@your-server-ip

# 克隆仓库
git clone https://github.com/YOUR_USERNAME/neko-api-key-tool.git
cd neko-api-key-tool

# 创建 .env 文件
cp .env.example .env
# 编辑 .env 文件，设置你的配置
nano .env
```

### 3.3 直接复制文件（方法二）

```bash
# 在本地执行，复制必要文件到服务器
scp docker-compose.prod.yml user@your-server-ip:/path/to/deployment/
scp .env.example user@your-server-ip:/path/to/deployment/.env

# SSH 登录到服务器
ssh user@your-server-ip
cd /path/to/deployment/

# 编辑 .env 文件
nano .env
```

### 3.4 修改 docker-compose.prod.yml

编辑 `docker-compose.prod.yml` 文件，将镜像名称改为你的 Docker Hub 用户名：

```bash
nano docker-compose.prod.yml
# 将 YOUR_DOCKERHUB_USERNAME 替换为你的实际用户名
```

### 3.5 启动服务

```bash
# 拉取最新镜像并启动服务
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d

# 查看服务状态
docker-compose -f docker-compose.prod.yml ps

# 查看日志
docker-compose -f docker-compose.prod.yml logs -f
```

## 步骤 4: 更新部署

当你更新代码后，按以下步骤更新部署：

### 4.1 本地更新

```bash
# 1. 提交代码更改
git add .
git commit -m "Update: description of changes"
git push origin master

# 2. 重新构建并推送 Docker 镜像
docker build -t YOUR_DOCKERHUB_USERNAME/nekoapi-token-app:latest .
docker push YOUR_DOCKERHUB_USERNAME/nekoapi-token-app:latest
```

### 4.2 服务器更新

```bash
# SSH 登录到服务器
ssh user@your-server-ip
cd /path/to/deployment/

# 拉取最新镜像
docker-compose -f docker-compose.prod.yml pull

# 重启服务
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d
```

## 常用命令

```bash
# 查看运行状态
docker-compose -f docker-compose.prod.yml ps

# 查看日志
docker-compose -f docker-compose.prod.yml logs -f

# 停止服务
docker-compose -f docker-compose.prod.yml down

# 重启服务
docker-compose -f docker-compose.prod.yml restart

# 进入容器内部
docker-compose -f docker-compose.prod.yml exec app sh
```

## 故障排除

### 1. 端口占用

如果 80 端口被占用，修改 `docker-compose.prod.yml` 中的端口映射：

```yaml
ports:
  - "8080:80"  # 使用 8080 端口
```

### 2. 环境变量问题

确保 `.env` 文件中的 `REACT_APP_BASE_URL` 格式正确：

```bash
REACT_APP_BASE_URL={"server1": "https://api.example.com"}
```

### 3. 镜像拉取失败

检查 Docker Hub 用户名和镜像名称是否正确，确保镜像已成功推送。

## 安全建议

1. 不要将 `.env` 文件提交到 Git 仓库
2. 使用 HTTPS 协议访问你的 NewAPI
3. 定期更新 Docker 镜像和依赖
4. 使用反向代理（如 Nginx）并配置 SSL 证书

## 自动化部署（可选）

可以使用 GitHub Actions 或 GitLab CI/CD 实现自动构建和部署。示例 GitHub Actions 配置：

```yaml
# .github/workflows/deploy.yml
name: Build and Deploy

on:
  push:
    branches: [ master ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Build and push Docker image
      env:
        DOCKER_USERNAME: ${{ secrets.DOCKER_USERNAME }}
        DOCKER_PASSWORD: ${{ secrets.DOCKER_PASSWORD }}
      run: |
        echo $DOCKER_PASSWORD | docker login -u $DOCKER_USERNAME --password-stdin
        docker build -t $DOCKER_USERNAME/nekoapi-token-app:latest .
        docker push $DOCKER_USERNAME/nekoapi-token-app:latest
```

记得在 GitHub 仓库设置中添加 Secrets：
- DOCKER_USERNAME
- DOCKER_PASSWORD