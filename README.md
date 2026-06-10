# Next Whois Lite

一个轻量级 Whois 查询工具。

* 🚀 无需数据库、无需后台服务
* 🔒 无追踪、无统计，注重隐私保护
* ⚡ 基于 Next.js 构建
* 📦 Fork 后即可一键部署到 Vercel

## 快速部署

1. Fork 本仓库
2. 登录 Vercel 新建选择仓库
3. （可选）配置环境变量
4. 完成部署

## 环境变量

所有环境变量均为可选项。

### `REVALIDATE_IANA`

> IANA 域名后缀数据缓存时间（单位：秒）。  
> IANA 数据更新频率较低，建议设置为 **30～180 天**。

```env
//默认缓存30天
REVALIDATE_IANA=2592000
```

---

### `REVALIDATE_RDAP`

> RDAP 查询结果缓存时间（单位：秒）。  
> 即时数据，额度充足建议设置0或不设置。

```env
//默认不缓存
REVALIDATE_RDAP=300
```

---

### `DISABLE_COPY`

> 隐藏页脚版权信息。**仅限个人使用**

```env
//默认显示
DISABLE_COPY=false
```

## License

MIT
