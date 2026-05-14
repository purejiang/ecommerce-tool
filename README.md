# 电商图文草稿批量生成工具

> 参考 [easy-vibe](https://datawhalechina.github.io/easy-vibe) 思路，专为电商运营打造的 AI 图文工具。

## 是什么

输入商品信息，AI 批量生成可直接上架的图文草稿——主图、标题、卖点文案、抖音带货脚本，全部自动搞定。不用从头写，只做筛选和微调。

## 能做什么

- **商品管理** — 手动录入或 Excel 批量导入，商品信息集中管理
- **AI 文案生成** — 基于 DeepSeek，生成抖音电商带货文案（5 种风格：促销/种草/测评/故事/热点）
- **AI 图片识别** — 基于 Qwen VL 视觉模型，上传商品图自动分析卖点、关键词、目标人群
- **AI 图片生成** — 基于 Kolors 文生图 + Qwen-Image-Edit 图生图，生成电商海报和抖音素材
- **模板库** — 好用的标题/文案/海报一键收藏，下次套用
- **数据持久化** — 全部数据保存在浏览器 localStorage，刷新不丢失

## 怎么用

1. 打开 [线上地址](https://purejiang.github.io/ecommerce-tool/) 或自行部署
2. 进入「设置」→ 填入 API Key：
   - **DeepSeek**（文案生成）→ [获取 Key](https://platform.deepseek.com/api_keys)
   - **SiliconFlow**（图片识别 + 图片生成）→ [获取 Key](https://cloud.siliconflow.cn/account/ak)
3. 在「商品列表」添加商品 → 点击生成文案 / 识别图片 / 生成海报
4. 好用的结果可以「采纳」保存到商品 或「保存为模板」跨商品复用

## 数据安全

- **纯本地存储** — 所有数据（商品、模板、设置）存在浏览器 localStorage
- **无服务端** — 不经过任何服务器，不上传任何用户数据
- **API Key** — 同样保存在本地，只从你的浏览器直接调用 AI 服务

## 自行部署

```bash
git clone https://github.com/purejiang/ecommerce-tool.git
cd ecommerce-tool
npm install
npm run dev
```

或部署到 GitHub Pages（仓库已包含 Actions 工作流，push 即可自动构建）。

## 技术栈

React 18 + TypeScript + Tailwind CSS + Vite

## License

MIT
