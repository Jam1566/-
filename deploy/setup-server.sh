#!/bin/bash
# ============================================================
# 诂论 Gulun — 腾讯云轻量服务器一键部署脚本（优化版）
# 域名：gulun.cloud
# 在服务器上以 root 身份运行：bash setup-server.sh
# ============================================================
set -e

DOMAIN="gulun.cloud"
APP_DIR="/home/gulun/website"
LOG_DIR="/home/gulun/logs"

echo "=========================================="
echo "  诂论 Gulun 服务器部署（优化版）"
echo "  域名: ${DOMAIN}"
echo "=========================================="

# 1. 创建用户和目录
echo "[1/8] 创建目录结构..."
mkdir -p ${APP_DIR}
mkdir -p ${APP_DIR}/server
mkdir -p ${LOG_DIR}
mkdir -p /var/www/certbot

# 2. 更新系统并安装基础依赖
echo "[2/8] 更新系统包..."
apt-get update -qq && apt-get upgrade -y -qq

# 3. 安装 Node.js 20.x
echo "[3/8] 安装 Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
fi
echo "  Node.js $(node -v)"

# 4. 安装 Nginx + Brotli 模块
echo "[4/8] 安装 Nginx + Brotli..."
if ! command -v nginx &> /dev/null; then
    apt-get install -y nginx
fi
# 安装 brotli 压缩模块（如果尚未安装）
if ! nginx -V 2>&1 | grep -q brotli; then
    apt-get install -y brotli libbrotli-dev
    # 如果 nginx 没有 brotli 模块，尝试通过 nginx-extras 安装
    if ! dpkg -l | grep -q nginx-extras; then
        apt-get install -y nginx-extras 2>/dev/null || echo "  [WARN] nginx-extras 不可用，跳过 brotli（gzip 仍可用）"
    fi
fi
echo "  Nginx $(nginx -v 2>&1)"

# 5. 安装 PM2
echo "[5/8] 安装 PM2..."
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
fi

# 6. 安装 Certbot（Let's Encrypt SSL）
echo "[6/8] 安装 Certbot..."
if ! command -v certbot &> /dev/null; then
    apt-get install -y certbot python3-certbot-nginx
fi

# 7. 配置 Nginx
echo "[7/8] 配置 Nginx..."
cp ${APP_DIR}/deploy/gulun-nginx.conf /etc/nginx/sites-available/gulun
ln -sf /etc/nginx/sites-available/gulun /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# 检查 nginx 配置有效性（SSL 证书暂时可能缺失，先用 HTTP 验证）
if nginx -t 2>&1 | grep -q "cannot load certificate"; then
    echo "  SSL 证书尚未安装，创建临时 HTTP-only 配置..."
    # 创建临时配置让 certbot 能完成验证
    cat > /etc/nginx/sites-available/gulun-temp << 'TMPEOF'
server {
    listen 80;
    server_name gulun.cloud www.gulun.cloud;
    root /home/gulun/website;
    index index.html;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { try_files $uri $uri/ /index.html; }
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
TMPEOF
    ln -sf /etc/nginx/sites-available/gulun-temp /etc/nginx/sites-enabled/gulun
fi

nginx -t && systemctl reload nginx
echo "  Nginx 临时配置完成"

# 8. 申请 SSL 证书
echo "[8/8] 申请 SSL 证书..."
echo "  检查 DNS 是否已指向本服务器..."

# 获取本机公网 IP
SERVER_IP=$(curl -s ifconfig.me 2>/dev/null || curl -s ip.sb 2>/dev/null || echo "unknown")
DNS_IP=$(dig +short ${DOMAIN} 2>/dev/null || echo "unknown")

if [ "$DNS_IP" != "unknown" ] && [ "$DNS_IP" = "$SERVER_IP" ]; then
    echo "  DNS 已正确指向本服务器 (${SERVER_IP})，申请证书..."
    certbot --nginx -d ${DOMAIN} -d www.${DOMAIN} --non-interactive --agree-tos --email admin@${DOMAIN} --redirect --hsts
    echo "  SSL 证书申请成功！"

    # 证书申请成功后，切换回完整配置
    cp ${APP_DIR}/deploy/gulun-nginx.conf /etc/nginx/sites-available/gulun
    nginx -t && systemctl reload nginx
    echo "  完整 HTTPS 配置已加载"
else
    echo "  [WARN] DNS 可能尚未指向本服务器"
    echo "  服务器 IP: ${SERVER_IP}"
    echo "  ${DOMAIN} DNS: ${DNS_IP}"
    echo "  请确保 DNS 已解析后再运行："
    echo "  certbot --nginx -d ${DOMAIN} -d www.${DOMAIN} --redirect --hsts"
    echo "  然后：cp ${APP_DIR}/deploy/gulun-nginx.conf /etc/nginx/sites-available/gulun && nginx -t && systemctl reload nginx"
fi

echo ""
echo "=========================================="
echo "  部署完成！"
echo "=========================================="
echo "  网站目录: ${APP_DIR}"
echo "  日志目录: ${LOG_DIR}"
echo ""
echo "  启动后端:"
echo "    cd ${APP_DIR}/server"
echo "    npm install --production"
echo "    pm2 start ${APP_DIR}/deploy/ecosystem.config.js"
echo "    pm2 save"
echo "    pm2 startup  # 设置开机自启"
echo ""
echo "  设置 JWT 密钥（重要！）:"
echo "    export JWT_SECRET=\$(openssl rand -hex 32)"
echo "    pm2 restart gulun-api --update-env"
echo ""
echo "  验证:"
echo "    https://${DOMAIN}"
echo "    https://${DOMAIN}/api/health"
echo "=========================================="
