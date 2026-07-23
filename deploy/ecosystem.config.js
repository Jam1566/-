// ============================================================
// 诂论 Gulun — PM2 进程管理配置
// 启动：pm2 start ecosystem.config.js
// 保存：pm2 save
// 开机自启：pm2 startup
//
// ⚠️ 生产环境务必设置 JWT_SECRET 环境变量：
//    export JWT_SECRET=$(openssl rand -hex 32)
//    pm2 restart gulun-api --update-env
// ============================================================

module.exports = {
  apps: [{
    name: 'gulun-api',
    cwd: '/home/gulun/website/server',
    script: 'server.js',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      // 生产环境请覆盖此默认值！
      JWT_SECRET: process.env.JWT_SECRET || 'gulun_poetry_community_secret_2026'
    },
    // 自动重启
    autorestart: true,
    max_restarts: 10,
    restart_delay: 1000,
    // 日志
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    error_file: '/home/gulun/logs/api-error.log',
    out_file: '/home/gulun/logs/api-out.log',
    merge_logs: true,
    // 性能
    instances: 1,
    exec_mode: 'fork',
    max_memory_restart: '200M',
    // 优雅退出
    kill_timeout: 5000,
    listen_timeout: 3000
  }]
};
