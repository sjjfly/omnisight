// PM2 进程管理配置（传统部署方式）
// 启动：pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "omnisight",
      // 传统方式：用 next start 启动（先执行 pnpm build）
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3001 -H 0.0.0.0",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
        HOSTNAME: "0.0.0.0",
        // COLLECTOR_API_URL: "https://your-collector.internal/api",
        // OPENAI_API_KEY: "sk-xxxx",
        // ANTHROPIC_API_KEY: "sk-ant-xxxx",
      },
    },
  ],
};
