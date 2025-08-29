# Linux 部署完整指南 - 从本地到服务器

本指南将详细说明如何将 Neko API Key Tool 项目从本地上传到 GitHub，然后部署到 Linux 服务器并设置开机自启动。

## 第一步：将本地代码上传到 GitHub

### 1.1 在 GitHub 创建新仓库

1. 登录 [GitHub](https://github.com)
2. 点击右上角的 "+" 号，选择 "New repository"
3. 填写仓库信息：
   - Repository name: `neko-api-key-tool`（或其他名称）
   - Description: 可选，简单描述项目
   - 选择 Public 或 Private
   - **不要勾选** "Initialize this repository with a README"
   - 点击 "Create repository"
4. 创建后会看到仓库地址，例如：`https://github.com/yourusername/neko-api-key-tool.git`

### 1.2 初始化本地 Git 仓库并上传

在本地项目目录（d:\Download\neko-api-key-tool-main\neko-api-key-tool-main）打开终端，执行以下命令：

```bash
# 1. 初始化 Git 仓库
git init

# 2. 添加所有文件到暂存区
git add .

# 3. 创建第一次提交
git commit -m "Initial commit"

# 4. 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/yourusername/neko-api-key-tool.git

# 5. 推送代码到 GitHub
git push -u origin master

# 如果报错说没有 master 分支，可以试试：
git push -u origin main
```

如果使用 HTTPS 地址，推送时需要输入 GitHub 用户名和密码（或 Personal Access Token）。

## 第二步：准备 Linux 服务器

### 2.1 SSH 登录服务器

```bash
ssh username@your-server-ip
# 输入密码
```

### 2.2 安装必要的软件

```bash
# 更新系统包
sudo apt update
sudo apt upgrade -y

# 安装 Node.js 16.x（使用 NodeSource 仓库）
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt install -y nodejs

# 验证安装
node --version  # 应该显示 v16.x.x
npm --version   # 应该显示 npm 版本

# 安装 Git
sudo apt install -y git

# 安装 PM2（用于进程管理和开机自启动）
sudo npm install -g pm2

# 安装 serve（用于托管静态文件）
sudo npm install -g serve
```

## 第三步：克隆代码到服务器

### 3.1 创建项目目录

```bash
# 创建一个专门存放项目的目录
sudo mkdir -p /var/www
cd /var/www

# 克隆你的 GitHub 仓库（替换为你的仓库地址）
sudo git clone https://github.com/yourusername/neko-api-key-tool.git
cd neko-api-key-tool

# 修改目录权限（替换 username 为你的用户名）
sudo chown -R username:username /var/www/neko-api-key-tool
```

## 第四步：构建项目

### 4.1 安装依赖并构建

```bash
# 进入项目目录
cd /var/www/neko-api-key-tool

# 安装项目依赖
npm install

# 创建环境变量文件
cp .env.example .env

# 编辑 .env 文件，设置你的配置
nano .env
```

在 `.env` 文件中，根据需要配置以下变量：
```
REACT_APP_SHOW_DETAIL=true
REACT_APP_SHOW_BALANCE=true
REACT_APP_BASE_URL={"server1": "https://api.example.com"}
REACT_APP_SHOW_ICONGITHUB=false
```

保存文件后，继续构建：

```bash
# 构建生产版本
npm run build
```

构建完成后，`build` 文件夹将包含所有静态文件。

## 第五步：使用 PM2 设置开机自启动

### 5.1 创建 PM2 配置文件

在项目根目录创建 `ecosystem.config.js` 文件：

```bash
nano ecosystem.config.js
```

添加以下内容：

```javascript
module.exports = {
  apps : [{
    name: 'neko-api-key-tool',
    script: 'serve',
    args: '-s build -l 3000',
    cwd: '/var/www/neko-api-key-tool',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

### 5.2 启动应用

```bash
# 使用 PM2 启动应用
pm2 start ecosystem.config.js

# 查看应用状态
pm2 status

# 查看日志
pm2 logs neko-api-key-tool

# 保存 PM2 进程列表
pm2 save
```

### 5.3 设置 PM2 开机自启动

```bash
# 生成开机启动脚本
pm2 startup

# 上面的命令会输出一行类似这样的命令，复制并执行它：
# sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u username --hp /home/username

# 执行完后，保存当前进程列表
pm2 save
```

## 第六步：配置防火墙（如果需要）

```bash
# 开放 3000 端口
sudo ufw allow 3000

# 如果你想使用 80 端口，可以设置端口转发
sudo iptables -t nat -A PREROUTING -p tcp --dport 80 -j REDIRECT --to-port 3000

# 保存 iptables 规则
sudo apt install iptables-persistent
sudo netfilter-persistent save
```

## 常用管理命令

```bash
# PM2 相关命令
pm2 status              # 查看应用状态
pm2 restart neko-api-key-tool  # 重启应用
pm2 stop neko-api-key-tool     # 停止应用
pm2 start neko-api-key-tool    # 启动应用
pm2 logs neko-api-key-tool     # 查看日志
pm2 monit               # 实时监控

# 更新代码后的操作
cd /var/www/neko-api-key-tool
git pull origin master  # 拉取最新代码
npm install            # 安装新依赖（如果有）
npm run build          # 重新构建
pm2 restart neko-api-key-tool  # 重启应用
```

## 故障排查

### 1. 端口被占用
```bash
# 查看 3000 端口占用情况
sudo lsof -i :3000

# 杀死占用进程
sudo kill -9 <PID>
```

### 2. PM2 进程消失
```bash
# 重新启动
pm2 start ecosystem.config.js
pm2 save
```

### 3. 查看系统日志
```bash
# 查看 systemd 日志
journalctl -xe

# 查看 PM2 日志
pm2 logs --lines 100
```

## 验证部署

1. 在浏览器中访问 `http://your-server-ip:3000`
2. 重启服务器，验证应用是否自动启动：
   ```bash
   sudo reboot
   ```
3. 重启后再次访问，确认应用正常运行

## 使用 Nginx 反向代理（可选）

如果你想使用域名访问或需要 HTTPS，可以配置 Nginx：

```bash
# 安装 Nginx
sudo apt install nginx

# 创建配置文件
sudo nano /etc/nginx/sites-available/neko-api-key-tool
```

添加以下配置：
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

启用配置：
```bash
sudo ln -s /etc/nginx/sites-available/neko-api-key-tool /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 完成！

现在你的 Neko API Key Tool 已经成功部署到 Linux 服务器，并且配置了开机自启动。