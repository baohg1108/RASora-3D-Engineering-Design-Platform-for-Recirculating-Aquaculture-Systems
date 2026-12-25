# Triển khai RASora bằng Docker và PM2

Tài liệu này mô tả cách triển khai backend RASora bằng Docker, Docker Compose và PM2. Mã ứng dụng là NestJS, entry point sau khi build là `dist/main.js`, và cổng mặc định là `3000`.

## 1. Kiến trúc triển khai

### 1.1. Môi trường đề xuất

| Thành phần | Môi trường triển khai               | Vai trò                                    |
| ---------- | ----------------------------------- | ------------------------------------------ |
| RASora API | Docker container hoặc PM2 trên VPS  | Chạy NestJS trên cổng 3000                 |
| PostgreSQL | Docker Compose hoặc dịch vụ quản lý | Cơ sở dữ liệu chính                        |
| MongoDB    | Docker Compose hoặc dịch vụ quản lý | Dữ liệu hoạt động/log theo kiến trúc dự án |
| Redis      | Docker Compose hoặc dịch vụ quản lý | Cache và dữ liệu tạm                       |

Đối với MVP trên một VPS, có thể chạy database bằng Docker Compose và chạy NestJS bằng PM2 trực tiếp trên VPS. Nếu toàn bộ stack chạy bằng Docker, PM2 có thể chạy trong container để quản lý worker cluster, nhưng container thường chỉ nên giữ một tiến trình quản lý duy nhất.

### 1.2. Hai phương án được hỗ trợ

- **PM2 trên host:** phù hợp với VPS hiện tại, dễ xem process, log và khởi động lại.
- **Docker container:** phù hợp để đóng gói và triển khai nhất quán; container nên chạy `node dist/main.js` hoặc `pm2-runtime ecosystem.config.js`.

Không khởi động cùng một tiến trình ứng dụng bằng cả PM2 host và Docker container để tránh mở trùng cổng và ghi dữ liệu đồng thời.

## 2. Yêu cầu môi trường

### Máy phát triển

- Node.js 24
- npm đi kèm Node.js
- Docker Engine và Docker Compose
- Git
- PM2, nếu triển khai trực tiếp trên host

Kiểm tra công cụ:

```bash
node --version
npm --version
docker --version
docker compose version
pm2 --version
```

### Máy chủ production

- Linux hoặc VPS có Docker Engine
- Quyền truy cập SSH bằng khóa
- Cổng `3000` nội bộ hoặc cổng reverse proxy công khai
- Cổng `5432`, `6379`, `27017` chỉ mở cho mạng backend, không mở trực tiếp ra Internet nếu không cần
- Firewall cho cổng HTTP `80` và HTTPS `443`

## 3. Cấu hình biến môi trường

Không commit mật khẩu, private key hoặc file `.env` chứa secret vào Git.

Tạo `.env` trong thư mục gốc khi chạy Docker Compose:

```dotenv
# PostgreSQL
DB_USER=rasora
DB_PASSWORD=<strong-postgres-password>
DB_NAME=rasora
DB_HOST=postgres
DB_PORT=5432

# Redis
REDIS_PASSWORD=<strong-redis-password>

# MongoDB
MONGO_USER=rasora
MONGO_PASSWORD=<strong-mongo-password>
MONGO_DB_NAME=rasora

# NestJS
NODE_ENV=production
PORT=3000
```

Với PM2 chạy trên host, các biến database nên được quản lý bằng hệ thống secret của host hoặc một file `.env` production không được commit. Ví dụ cho NestJS:

```dotenv
NODE_ENV=production
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USER=rasora
DB_PASSWORD=<strong-postgres-password>
DB_NAME=rasora
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=<strong-redis-password>
MONGO_URI=mongodb://<mongo-user>:<mongo-password>@127.0.0.1:27017/rasora
```

Tên biến thực tế phải khớp với cấu hình trong NestJS. Bản thân ứng dụng hiện mới đọc `process.env.PORT`; phần database sẽ cần được bổ sung theo module cấu hình khi triển khai đầy đủ.

## 4. Khởi động PostgreSQL, MongoDB và Redis

Từ thư mục gốc repository:

```bash
docker compose --env-file .env.development up -d
docker compose ps
docker compose logs -f
```

Kiểm tra từng database:

```bash
docker compose exec postgres pg_isready -U rasora -d rasora
docker compose exec redis redis-cli -a '<strong-redis-password>' ping
docker compose exec mongo mongosh --username rasora --password '<strong-mongo-password>' --authenticationDatabase admin --eval 'db.runCommand({ ping: 1 })'
```

Dữ liệu được lưu trong named volumes:

- `postgres-data`
- `redis-data`
- `mongo-data`

Không chạy `docker compose down -v` trên production vì flag `-v` sẽ xóa dữ liệu database.

## 5. Build và chạy backend bằng PM2 trên host

### 5.1. Cài đặt PM2

```bash
npm install -g pm2
pm2 --version
```

### 5.2. Cài dependency và build

```bash
npm ci
npm run build
test -f dist/main.js
```

PM2 nên chạy file build, không chạy `nest start` hoặc `npm run start:dev` trên production.

### 5.3. Khởi động bằng ecosystem config

Tạo hoặc cập nhật `ecosystem.config.js` để dùng biến production:

```js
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
```

Khởi động:

```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

Chạy chính xác câu lệnh `pm2 startup` mà hệ thống trả về, sau đó chạy lại `pm2 save`.

Với cluster mode, số instance cần cân nhắc CPU và RAM của VPS:

```bash
# Một instance
pm2 start ecosystem.config.js --env production

# Tự chọn số instance
pm2 start dist/main.js --name rasora -i 2 --env production

# Số instance bằng số CPU khả dụng
pm2 start dist/main.js --name rasora -i max --env production
```

Không dùng `-i max` nếu VPS RAM thấp. Mỗi instance chiếm thêm RAM và mỗi instance sẽ sử dụng cùng cổng qua PM2 load balancer.

### 5.4. Reload, restart và dừng

```bash
# Zero-downtime reload khi áp dụng ứng dụng mới
pm2 reload rasora --update-env

# Restart tiến trình hoàn toàn
pm2 restart rasora --update-env

# Dừng ứng dụng
pm2 stop rasora

# Xóa ứng dụng khỏi PM2
pm2 delete rasora
```

Khi release mới, quy trình đề xuất:

```bash
git pull --ff-only
npm ci
npm run build
pm2 reload rasora --update-env
pm2 status
pm2 logs rasora --lines 100
```

## 6. Build và chạy bằng Docker

### 6.1. Build image

Dockerfile của repository hiện dùng multi-stage build:

```bash
docker build -t rasora-api:0.0.1 .
docker build -t rasora-api:latest .
```

Kiểm tra image:

```bash
docker image ls
docker history rasora-api:latest
```

### 6.2. Chạy container

```bash
docker run -d \
  --name rasora-api \
  --restart unless-stopped \
  -p 3000:3000 \
  --env-file .env \
  rasora-api:latest
```

Kiểm tra:

```bash
docker ps
docker logs --tail 100 -f rasora-api
docker exec rasora-api node -e "console.log(process.version)"
```

Nếu container PM2 không phản hồi kiểm tra, kiểm tra process trong container:

```bash
docker exec rasora-api pm2 status
docker exec rasora-api pm2 logs rasora --lines 100
```

### 6.3. Docker Compose cho backend

Compose hiện tại khai báo PostgreSQL, Redis và MongoDB. Để triển khai API cùng stack, có thể thêm service sau khi có network/healthcheck đầy đủ:

```yaml
services:
  api:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: rasora-api
    restart: unless-stopped
    env_file:
      - .env
    environment:
      NODE_ENV: production
      PORT: 3000
    ports:
      - '3000:3000'
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
      mongo:
        condition: service_started
```

Khi service `api` đã được thêm vào `docker-compose.yml`, có thể:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f api
docker compose restart api
docker compose down
```

## 7. Health check và reverse proxy

NestJS hiện tại chưa khai báo endpoint `/health`. Trước khi cấu hình Nginx hoặc load balancer, cần thêm endpoint kiểm tra dependency hoặc tối thiểu endpoint trả `200`.

Sau khi endpoint `/health` được triển khai, có thể kiểm tra:

```bash
curl --fail http://127.0.0.1:3000/health
```

Ví dụ reverse proxy Nginx cho production:

```nginx
server {
    listen 80;
    server_name api.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Sử dụng HTTPS bằng reverse proxy hoặc chứng chỉ quản lý. Không public trực tiếp API qua HTTP trong production.

## 8. PM2 monitoring và log

Xem danh sách process:

```bash
pm2 list
pm2 status rasora
pm2 monit
```

Xem log:

```bash
pm2 logs rasora
pm2 logs rasora --lines 200
pm2 logs rasora --err
```

Vị trí log mặc định của PM2 trên Linux thường nằm tại `~/.pm2/logs/`:

```bash
ls ~/.pm2/logs
tail -n 200 ~/.pm2/logs/rasora-out.log
tail -n 200 ~/.pm2/logs/rasora-error.log
```

Xóa hoặc xoay log cần cấu hình `pm2-logrotate` hoặc logrotate của hệ điều hành để tránh đầy ổ đĩa.

## 9. Watch, cron và giới hạn tài nguyên

### Watch mode

Watch mode chỉ nên dùng trong development:

```bash
pm2 start dist/main.js --name rasora-dev --watch
```

Không bật `watch: true` trong production; thay đổi file hoặc tạo log có thể kích hoạt restart ngoài ý muốn.

### Cron restart

Chỉ dùng cron restart khi có lý do vận hành rõ ràng:

```bash
pm2 start dist/main.js --name rasora --cron-restart "0 3 * * *"
```

Ví dụ trên restart ứng dụng lúc 03:00 mỗi ngày. Cron không thay thế việc xử lý memory leak hoặc lỗi ứng dụng.

### Giới hạn memory

```bash
pm2 start dist/main.js --name rasora --max-memory-restart 512M
pm2 restart rasora --update-env
```

## 10. Sao lưu và phục hồi database

Trước khi release hoặc migration, phải sao lưu dữ liệu.

PostgreSQL:

```bash
docker compose exec postgres \
  pg_dump -U rasora -d rasora -Fc \
  > "rasora-postgres-$(date +%F-%H%M).dump"
```

Phục hồi:

```bash
docker compose exec -T postgres \
  pg_restore -U rasora -d rasora --clean --if-exists \
  < rasora-postgres-2026-12-25-0923.dump
```

MongoDB:

```bash
docker compose exec mongo mongodump \
  --username rasora \
  --password '<strong-mongo-password>' \
  --authenticationDatabase admin \
  --db rasora \
  --archive > "rasora-mongo-$(date +%F-%H%M).archive"
```

Redis thường không phải source of truth. Nếu Redis lưu dữ liệu cần phục hồi, phải kiểm tra snapshot RDB/AOF.

Sao lưu cần được lưu ngoài VPS, mã hóa nếu chứa dữ liệu nhạy cảm, và định kỳ kiểm tra phục hồi.

## 11. Rollback

### Rollback ứng dụng bằng PM2

```bash
git fetch --all
git checkout <commit-hoặc-tag-trước-release>
npm ci
npm run build
pm2 reload rasora --update-env
```

### Rollback Docker

```bash
docker pull <registry>/rasora-api:<previous-tag>
docker stop rasora-api
docker rm rasora-api
docker run -d \
  --name rasora-api \
  --restart unless-stopped \
  -p 3000:3000 \
  --env-file .env \
  <registry>/rasora-api:<previous-tag>
```

Không rollback database migration nếu migration không reversible. Bảng, dữ liệu và ứng dụng phải được kiểm tra theo chiến lược backward/forward compatible.

## 12. Bảo mật vận hành

- Không commit `.env`, password, API key, OAuth secret hoặc khóa private.
- Chỉ expose cổng `3000` qua reverse proxy; cổng database không public.
- Dùng mật khẩu riêng cho PostgreSQL, Redis và MongoDB.
- Chạy Docker container với volume không dùng cho source code ở production.
- Xoay secret sau khi rò rỉ hoặc khi nhân sự rời dự án.
- Sao lưu secret bằng password manager hoặc secret manager, không gửi qua chat.
- Cập nhật Node.js, base image, dependency và hệ điều hành theo lịch bảo trì.
- Đặt resource limit cho Docker container nếu VPS có nhiều workload.
- Ghi log request/correlation ID mà không ghi password, refresh token hoặc OAuth secret.

## 13. Xử lý sự cố

### PM2 không khởi động ứng dụng

```bash
pm2 status
pm2 logs rasora --err --lines 200
test -f dist/main.js
node dist/main.js
```

Kiểm tra lại biến `NODE_ENV`, `PORT`, database host và quyền truy cập file.

### Cổng 3000 đã được sử dụng

```bash
sudo ss -ltnp | grep 3000
```

Chọn cổng khác bằng `PORT`, hoặc dừng process đang chiếm cổng. Không dùng lệnh `kill` theo tên process; xác định PID trước khi dừng.

### Container thoát ngay

```bash
docker logs rasora-api
docker inspect rasora-api
docker ps -a
```

Kiểm tra entry point, secret, database hostname và quyền truy cập network.

### Database không kết nối được

```bash
docker compose ps
docker compose logs postgres
docker compose exec postgres pg_isready -U rasora -d rasora
```

Nếu backend chạy ngoài Docker và database chạy trong Docker, dùng `127.0.0.1` thay vì tên container `postgres`; nếu cả hai chạy trong cùng Docker Compose network, dùng tên service `postgres`.

### Ổ đĩa đầy

```bash
df -h
docker system df
docker system prune
```

Chỉ chạy `docker system prune -a` khi đã xác nhận không cần image/cache cũ. Không chạy lệnh xóa volume nếu chưa có backup.

## 14. Quy trình release đề xuất

1. Merge code vào nhánh `main` sau CI thành công.
2. Gắn tag release hoặc ghi nhận commit SHA.
3. Build image hoặc build source trên server.
4. Sao lưu PostgreSQL/MongoDB.
5. Áp dụng database migration nếu có.
6. Deploy bằng PM2 reload hoặc cập nhật Docker container.
7. Kiểm tra `/health`, log và các chức năng trọng yếu.
8. Theo dõi CPU, RAM, latency và error rate.
9. Nếu có lỗi nghiêm trọng, rollback ứng dụng hoặc commit trước release.

Quy trình trên áp dụng cho cả backend triển khai trực tiếp bằng PM2 và backend đóng gói bằng Docker.
