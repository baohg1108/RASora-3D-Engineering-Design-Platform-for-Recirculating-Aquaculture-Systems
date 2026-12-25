// const { exec } = require('child_process');
const { environments } = require('eslint-plugin-prettier');
const { env } = require('process');

module.exports = {
  apps: [
    {
      name: 'rasora',
      script: 'dist/main.js',
      watch: 'true',
      instanceof: 9,
      exec_mode: 'cluster',
      // exec_mode: 'fork', => error: because fork cluster
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
        DB_HOST: 'localhost',
        DB_PORT: 5432,
      },
      // env_production: {
      // },
    },
  ],

  deploy: {
    production: {
      user: 'SSH_USERNAME',
      host: 'SSH_HOSTMACHINE',
      ref: 'origin/master',
      repo: 'GIT_REPOSITORY',
      path: 'DESTINATION_PATH',
      'pre-deploy-local': '',
      'post-deploy':
        'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
    },
  },
};
