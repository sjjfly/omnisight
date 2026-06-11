# OmniSight 部署指南（Linux 服务器 · 非 Docker）

通过 **GitHub 拉代码 + Node 环境 + PM2 守护** 的方式部署，供他人浏览器访问演示。

> 技术栈：Next.js 16（App Router）。生产运行只需 **Node 20+**。
> 不配置任何环境变量时，应用使用内置 Mock 数据 + 模板洞察，**开箱即可演示**。

---

## 0. 服务器要求

- Linux（Ubuntu 20.04+ / Debian 11+ / CentOS 7+）
- 内存 ≥ 1GB（构建期建议 ≥ 2GB，不足见 [常见问题 Q1](#q1构建时被-killedoom)）
- 能访问外网（用于 `git clone` 与 `pnpm install`）
- 开放端口：`3000`（直连）或 `80/443`（配 Nginx）

---

## 1. 本地：把代码推送到 GitHub

> 仅首次需要。在你的 Mac 上执行（受限网络需先开代理）。

```bash
cd "/Users/smzdm/Documents/shijingjian/项目/OmniSight"

# GitHub 走代理（受限网络必须）
git config --global http.proxy http://127.0.0.1:7897
git config --global https.proxy http://127.0.0.1:7897

git init
git add .
git commit -m "init: OmniSight MVP"
git branch -M main
git remote add origin https://github.com/sjjfly/omnisight.git
git push -u origin main
```

`.gitignore` 已排除 `node_modules`、`.next`、`.env*.local` 等，不会上传依赖与密钥。

---

## 2. 服务器：安装 Node 20 + pnpm

```bash
# nvm 安装 Node 20
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20 && nvm use 20

corepack enable          # 启用 pnpm（Node 自带）
node -v && pnpm -v
```

---

## 3. 服务器：拉代码、安装、构建

```bash
cd /opt
git clone https://github.com/sjjfly/omnisight.git
cd omnisight

pnpm install --frozen-lockfile
pnpm build
```

---

## 4. 服务器：用 PM2 启动（推荐）

仓库已内置 `ecosystem.config.js`，默认监听 `0.0.0.0:3000`。

```bash
npm install -g pm2

pm2 start ecosystem.config.js
pm2 save
pm2 startup        # 按提示复制执行它输出的命令（设置开机自启）
```

常用命令：

```bash
pm2 list                 # 进程列表
pm2 logs omnisight       # 查看日志
pm2 restart omnisight    # 重启
pm2 stop omnisight       # 停止
pm2 delete omnisight     # 移除
```

> 仅快速验证也可前台运行：`pnpm start`（默认 `0.0.0.0:3000`）。

---

## 5. 放行端口并访问

```bash
sudo ufw allow 3000          # Ubuntu/Debian 防火墙
# CentOS: sudo firewall-cmd --add-port=3000/tcp --permanent && sudo firewall-cmd --reload
```

云服务器还需在控制台「**安全组**」放行 `3000`，然后浏览器打开：

```
http://服务器公网IP:3000
```

---

## 6.（可选）Nginx 反向代理 + 域名 / HTTPS

用 80 端口 / 域名访问，去掉 URL 里的 `:3000`。仓库内置示例 `deploy/nginx.conf.example`。

```bash
sudo apt update && sudo apt install -y nginx          # Ubuntu/Debian
sudo cp deploy/nginx.conf.example /etc/nginx/conf.d/omnisight.conf
sudo vi /etc/nginx/conf.d/omnisight.conf              # 改 server_name 为你的域名/IP
sudo nginx -t && sudo systemctl reload nginx
```

启用 HTTPS（需已解析域名）：

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 7. 环境变量（可选，演示可全留空）

需要接入**真实大模型**或**真实采集服务**时：

```bash
cp .env.example .env.local
vi .env.local
pm2 restart omnisight
```

| 变量 | 说明 |
| --- | --- |
| `COLLECTOR_API_URL` / `COLLECTOR_API_KEY` | 真实 Python/Go 采集服务（留空用本地 Mock） |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` / `OPENAI_MODEL` | OpenAI 兼容接口 |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_BASE_URL` / `ANTHROPIC_MODEL` | Anthropic Claude（优先级高于 OpenAI） |

配置后界面 AI 卡片右上角会从「模板洞察」变为「LLM 实时分析」。
⚠️ 服务器需能访问对应 API；受限网络请为进程配置出网代理。

---

## 8. 更新部署

```bash
cd /opt/omnisight
git pull
pnpm install --frozen-lockfile && pnpm build
pm2 restart omnisight
```

---

## 常见问题

### Q1：构建时被 Killed（OOM）
小内存服务器构建易内存不足。临时加 swap：
```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
```
或在本地 `pnpm build` 后，把含 `.next` 的项目整体上传，服务器只跑 `pnpm start`。

### Q2：浏览器打不开
- 确认进程在跑：`pm2 list`；
- 确认端口监听：`ss -ltnp | grep 3000`；
- 防火墙 + 云安全组是否都已放行端口。

### Q3：信息流头像不显示
头像来自 `i.pravatar.cc`，需访问外网；纯内网可忽略，不影响其他功能。

### Q4：中文字体异常
极简系统可装中文字体：`sudo apt install -y fonts-noto-cjk`。

### Q5：修改端口
改 `ecosystem.config.js` 中的 `args: "start -p 端口 -H 0.0.0.0"`，再 `pm2 restart omnisight`。
