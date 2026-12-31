# 固贤纱窗厂 · 工人端手机网页版（guxian-mobile）

原微信小程序（`guxian-wx-miniprogram`）的工人端功能迁移为手机 H5 网页版，适配 iOS / Android 各种机型。
桌面端后台（`guxian-erp-screen`）不做任何改动，两边共用同一套 `guxian-mini-api` 接口。

## 功能清单（与原小程序一致）

| 页面 | 路由 | 说明 |
|---|---|---|
| 登录 | `#/login` | 员工姓名 / 登录账号 + 密码；底部「网络设置」 |
| 首页 | `#/home` | 个人信息、生产入口、网络设置、登出 |
| 生产 | `#/produce` | 子单生产、我的收入入口 |
| 子单生产 | `#/suborder` | 扫生产单二维码 → 选产品 / 工序 → 填数量 → 报工；已报/剩余数量、已完成工序标记 |
| 我的收入 | `#/income` | 今日 / 昨日 / 本月 / 上月的合格件数、不良件数、计件工资 |
| 网络设置 | 弹层 | 默认同源 `/mini-api`；需要直连电脑时填 `电脑IP:8086`（换 WiFi 后改这里） |

扫码支持三种方式（手机浏览器限制逐级兜底）：

1. **摄像头实时扫码**：需要 HTTPS 或 localhost 访问（浏览器安全限制），自动识别；
2. **拍照识别**：调用手机相机拍一张二维码照片，本地解码（HTTP 也能用）；
3. **手动输入**：输入二维码内容（如 `GX1|WO|22|20261109X0001`）或直接输入工单 ID（如 `22`）。

> 报工仅识别生产单**右侧**的工人计件码 `GX1|WO|...`；扫到左侧下料机码 `GX1|CUT|...` 会提示扫错。

## 本地开发

```powershell
cd D:\Java\guxian\guxian-mobile
npm install
npm run dev       # http://localhost:5175 ，/mini-api 代理到 127.0.0.1:8086
```

需要先启动的后端（工人端只依赖这几个）：

- MySQL（3306，系统服务）
- Redis（6379）
- Nacos（8848）
- `guxian-produce`（8085）
- `guxian-mini-api`（8086）

## 构建与部署（nginx 托管）

```powershell
npm run build     # 产物在 dist/
```

nginx 示例（`dist` 放到站点目录，`/mini-api/` 反向代理到 mini-api）：

```nginx
server {
    listen 80;
    server_name erp.example.com;

    root /var/www/guxian-mobile;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /mini-api/ {
        proxy_pass http://127.0.0.1:8086/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

手机访问 `http://电脑IP/` 即可使用；路由为 hash 模式（`#/login`），不需要额外的 rewrite。
如需摄像头实时扫码，请给站点配置 HTTPS 证书（nginx 443）。

## 目录结构

```
guxian-mobile/
├── index.html
├── vite.config.ts            # 端口 5175，/mini-api → 8086
├── src/
│   ├── views/                # Login / Home / Produce / SubOrder / Income
│   ├── components/           # NavBar、BottomSheet、QrScanner、NetSettingModal、Toast、Confirm
│   ├── utils/request.ts      # fetch 封装、登录态、服务器地址设置
│   └── styles/base.css       # 移动端适配基础样式（安全区、动态视口、rem 缩放）
```

## 后端配套改动（guxian-mini-api，均为手机网页版需要）

- 允许 `/mini/**` 跨域（`WebMvcConfig` + `AuthInterceptor` 放行 OPTIONS）：支持 H5 跨域直连或在「网络设置」填电脑 IP 直连；
- 登录签发的 token 增加 `roles` 声明（`AuthController` + `JwtTokenService` + `SysUserMapper`）：与 PC 端一致，业务服务按角色鉴权，确保工人报工不被 `ApiPermissionGuard` 拦截。
