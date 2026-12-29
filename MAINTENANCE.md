# 更新个人主页

## 修改个人介绍

编辑本仓库的 [profile.json](./profile.json)，保存并提交到 main。

- name 保存 GitHub 主页的显示名称。
- heroLines 保存个人网站的大标题。
- heroDescription 保存个人网站首页的简短介绍。
- about 保存两处主页共用的个人介绍。
- technologies 保存常用技术。
- focus 保存 GitHub 主页的关注标签与说明，可省略。
- featured 保存精选项目的介绍及功能文案。
- excludeRepositories 保存项目列表中跳过的仓库名称。

提交后，Publish profile and website 工作流重新生成 README、文字版介绍、技术图标和动态工作台，并在同一次运行中构建、发布个人网站。

## 调整网站外观

个人网站右下角的“外观”按钮可以实时预览背景图片、配色、图片位置、浓度、柔焦，以及花瓣、线条、纸张纹理和梅枝。预览会保存在当前浏览器。

点击“下载外观配置”，得到 appearance.json。点击面板底部的仓库链接，把文件上传到 site/ 目录，覆盖 site/appearance.json 并提交。工作流随后会自动发布，所有访客会读取这份公开默认配置。也可以将下载的配置交给 Codex 继续调整与发布。

本地图片会嵌入导出的 JSON。支持 PNG、JPG、WebP 和 AVIF，文件大小上限为 4 MB。也支持 HTTPS 图片地址，以及手动配置仓库内的 ./assets/图片名.jpg 路径。

公开默认配置更新后，浏览器会应用新版本。面板内的“恢复公开默认”可以重新应用仓库中的外观。

## 项目资料自动更新

工作流每小时读取自己名下的公开、未归档原创项目，按最新推送时间排列，同时更新项目描述、语言、最新正式版本。新建符合条件的公开项目也会加入列表。

年度进度按 UTC+8 计算，每小时更新。贡献贪吃蛇由 Platane/snk 读取本账号的真实贡献日历生成，并提供浅色和深色两套配色。动态工作台会同步展示项目名称、语言、最新正式版本及更新日期。

GitHub 个人资料页的数据保存在 data/github.json。网站模板、样式、脚本和字体在 site/，直接读取本仓库的数据及 assets/avatar.jpg 中的原头像。网站地址为 https://niangui1.github.io/niangui1/。

GitHub 的定时任务及图片缓存可能使展示稍有延迟。需要立即刷新时，在本仓库 Actions 运行 Publish profile and website。

## 本地生成

需要 Node.js 24 或更新版本。

~~~text
npm run sync
npm run build
python -m http.server 8000 --directory _site
~~~

提交生成的 README.md、about.md、data/github.json 和 assets/。可以通过 GITHUB_TOKEN 环境变量使用 GitHub API 的认证额度，GitHub Actions 会自动提供运行令牌。

构建产物在 _site/，由 GitHub Actions 上传为 Pages artifact。网站使用相对资源路径，canonical、Open Graph、robots.txt 和 sitemap.xml 的地址从 profile.json 中的 website 生成。
