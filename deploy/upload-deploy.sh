#!/bin/bash
# ============================================================
# 诂论 Gulun — 本地 → 服务器上传部署脚本
# 用法（在 my-website 目录下运行）：
#   bash deploy/upload-deploy.sh
# 前提：已配置 SSH 免密登录，或会在执行时提示输入密码
# ============================================================
set -e

# ===== 配置（请根据实际情况修改）=====
SERVER_USER="root"                          # SSH 用户名
SERVER_IP="124.221.112.71"                  # 服务器 IP
SERVER_DIR="/home/gulun/website"            # 网站根目录
SSH_KEY="$HOME/Downloads/gulun (1).pem"     # SSH 密钥路径

# ===== 颜色输出 =====
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

SSH_CMD="ssh"
SCP_CMD="scp"
if [ -n "$SSH_KEY" ]; then
  SSH_CMD="ssh -i $SSH_KEY"
  SCP_CMD="scp -i $SSH_KEY"
fi

echo -e "${BLUE}=========================================="
echo "  诂论 Gulun — 上传部署"
echo "  服务器: ${SERVER_USER}@${SERVER_IP}"
echo -e "==========================================${NC}"

# 测试连接
echo -e "${YELLOW}[1/5] 测试服务器连接...${NC}"
if ! ${SSH_CMD} -o ConnectTimeout=5 -o StrictHostKeyChecking=no ${SERVER_USER}@${SERVER_IP} "echo 'OK'" 2>/dev/null; then
  echo -e "${RED}无法连接到服务器！请检查 SSH 配置。${NC}"
  echo "  尝试手动测试: ssh ${SERVER_USER}@${SERVER_IP}"
  exit 1
fi
echo -e "${GREEN}  ✅ 服务器连接成功${NC}"

# 备份远程文件
echo -e "${YELLOW}[2/5] 备份远程文件...${NC}"
${SSH_CMD} ${SERVER_USER}@${SERVER_IP} "
  BACKUP_DIR=\"${SERVER_DIR}/../backups/\$(date +%Y%m%d_%H%M%S)\"
  mkdir -p \$BACKUP_DIR
  cp -r ${SERVER_DIR}/css ${SERVER_DIR}/js ${SERVER_DIR}/*.html \$BACKUP_DIR/ 2>/dev/null || true
  echo \"  备份到: \$BACKUP_DIR\"
"
echo -e "${GREEN}  ✅ 备份完成${NC}"

# 上传文件
echo -e "${YELLOW}[3/5] 上传静态文件...${NC}"

# 上传目录和文件
${SSH_CMD} ${SERVER_USER}@${SERVER_IP} "mkdir -p ${SERVER_DIR}/css ${SERVER_DIR}/js/data/dynasties ${SERVER_DIR}/deploy ${SERVER_DIR}/server"

echo "  上传 CSS..."
${SCP_CMD} -r css/style.css ${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/css/

echo "  上传 JS..."
${SCP_CMD} -r js/*.js ${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/js/

echo "  上传诗词数据 (js/data/)..."
${SCP_CMD} -r js/data/index.json ${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/js/data/
${SCP_CMD} -r js/data/dynasties/*.json ${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/js/data/dynasties/

echo "  上传服务端文件..."
${SCP_CMD} -r server/server.js server/db.js server/package.json server/package-lock.json server/daily-push.js ${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/server/

echo "  上传 HTML + SEO 文件..."
${SCP_CMD} index.html robots.txt sitemap.xml ${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/

echo "  上传部署配置..."
${SCP_CMD} deploy/gulun-nginx.conf deploy/ecosystem.config.js deploy/setup-server.sh ${SERVER_USER}@${SERVER_IP}:${SERVER_DIR}/deploy/

echo -e "${GREEN}  ✅ 文件上传完成${NC}"

# 更新 Nginx 配置
echo -e "${YELLOW}[4/5] 更新 Nginx 配置...${NC}"
${SSH_CMD} ${SERVER_USER}@${SERVER_IP} "
  cp ${SERVER_DIR}/deploy/gulun-nginx.conf /etc/nginx/sites-available/gulun
  nginx -t 2>&1
  if [ \$? -eq 0 ]; then
    systemctl reload nginx
    echo '  ✅ Nginx 已重载'
  else
    echo '  ⚠️  Nginx 配置测试失败，请检查 SSL 证书或日志'
  fi
"
echo -e "${GREEN}  ✅ Nginx 更新完成${NC}"

# 重启 API 服务
echo -e "${YELLOW}[5/5] 重启 API 服务...${NC}"
${SSH_CMD} ${SERVER_USER}@${SERVER_IP} "
  if command -v pm2 &> /dev/null && pm2 list | grep -q gulun-api; then
    pm2 restart gulun-api
    echo '  ✅ gulun-api 已重启'
  else
    echo '  ⚠️  PM2 或 gulun-api 未运行，跳过'
  fi
"

echo ""
echo -e "${BLUE}=========================================="
echo -e "${GREEN}  🎉 部署完成！${NC}"
echo -e "${BLUE}=========================================="
echo ""
echo "  验证:"
echo "    首页:    https://gulun.cloud"
echo "    健康检查: https://gulun.cloud/api/health"
echo "    HTTP → HTTPS 自动跳转测试: curl -I http://gulun.cloud"
echo ""
echo "  如需申请 SSL 证书（首次部署）："
echo "    ssh ${SERVER_USER}@${SERVER_IP}"
echo "    certbot --nginx -d gulun.cloud -d www.gulun.cloud --redirect --hsts"
echo ""
echo "  查看 PM2 日志："
echo "    ssh ${SERVER_USER}@${SERVER_IP} pm2 logs gulun-api"
echo -e "==========================================${NC}"
