# CrewLink 官网

CrewLink 是一个 AI 智能体搭建平台。这个仓库包含中文响应式官网和咨询留言服务，采用 Vue 3、TypeScript、Vite 和 Node.js 构建。

首页的章鱼会跟随鼠标转动眼睛，偶尔眨眼，周围的图标随指针移动产生视差。向下滚动可以查看产品流程、试用智能体模板。字体、插图和图标均随网站一起构建。

## 本地开发

开发和构建使用 Node.js 24 与 npm。在项目根目录执行以下命令。

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

访问 [本地开发页面](http://127.0.0.1:5173/)。开发和预览服务都已接入留言接口。

## 构建与运行

```sh
npm test
npm run build
npm start
```

- `npm test` 使用独立临时目录验证留言校验和写入。
- `npm run build` 先执行 Vue 和 TypeScript 类型检查，再生成 `dist`。
- `npm start` 用 Node.js 同时提供前端页面、静态资源和留言接口。默认监听 [127.0.0.1:3000](http://127.0.0.1:3000/)，可用 `PORT` 设置端口。

## 内容和演示

| 需要修改的内容 | 位置 |
| --- | --- |
| 首屏、页面结构、页尾 | `src/App.vue` |
| 章鱼悬浮、眨眼和图标视差 | `src/components/HeroSky.vue`、`src/components/OctopusEyes.vue`、`src/components/useHeroPointer.ts` |
| 滚动入场动画 | `src/useScrollReveal.ts`、`src/reveal.css` |
| 产品能力、场景、帮助问答 | `src/content.ts` |
| 模型及工具清单 | `src/components/BrandStrip.vue` |
| 动态演示内容与播放控制 | `src/components/WorkspacePreview.vue`、`src/components/DemoDialog.vue` |
| 模板和试运行示例 | `src/components/TrialDialog.vue` |
| 主视觉、模板插画、品牌图标 | `public/` |

官网展示的产品能力和模型清单为示例，发布前请按实际产品核对。第三方标识来源见 [BRANDS.md](./BRANDS.md)。

「观看演示」在浏览器中分四步播放销售周报的示例流程。「立即体验」将名称和角色配置按模板保存在当前浏览器的 localStorage 中，键名前缀为 `crewlink.trial.`。试运行展示预设对话，编辑提示词不会生成新回复。接入真实平台时可在试用入口跳转至正式工作台，或在服务端调用模型。请将模型密钥留在服务端。

## 咨询留言

`POST /api/contact` 接收 JSON。姓名、11 位中国大陆手机号和明确勾选的授权为必填，公司与咨询内容可选。成功写入后返回 HTTP 201。留言不会发往邮箱或第三方平台。

默认写入运行服务的系统用户主目录下的 `.crewlink/inquiries.jsonl`，每行一条记录。设定 `CREWLINK_DATA_DIR` 可更换存储目录，请提供项目外部的绝对路径。建议仅向负责处理咨询的人员开放读取权限，定期清理过期信息。

如需对外部署，请使用持久化存储，配置 HTTPS 反向代理，保留原始 Host 请求头，并按需增加限流和防垃圾提交措施。仅上传 `dist` 到静态托管时，需为 `/api/contact` 另行提供同源服务。
