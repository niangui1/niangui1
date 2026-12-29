# 念归的个人主页

网站地址为 [niangui1.github.io](https://niangui1.github.io/)。沿用 GitHub 原头像的米白、灰墨和朱红配色，展示个人介绍与开源项目 Try。

## 内容自动同步

个人介绍的统一入口是 [niangui1/profile.json](https://github.com/niangui1/niangui1/blob/main/profile.json)。GitHub 公开主页的工作流每小时更新项目资料和题库数量，本站每小时读取同一份数据并重新发布。新建的公开、未归档原创项目会自动显示。

本仓库 Actions 中的 Publish personal website 可以手动立即发布。GitHub 定时任务及页面缓存可能带来延迟。

## 本地预览

需要 Node.js 24 或更新版本。先生成网站。

~~~text
node scripts/build.mjs
~~~

在仓库目录运行以下命令，打开终端显示的地址。

```text
python -m http.server 8000 --directory _site
```

## 修改内容

- `index.html` 保存页面模板，content 注释之间的内容由发布脚本生成。
- `scripts/build.mjs` 读取同名主页仓库的统一内容，生成可直接发布的 _site 目录。
- `styles.css` 保存配色、布局和梅花飘落动画，包含手机适配及减少动态效果设置。
- `assets/avatar.jpg` 为 GitHub 原头像。
- `assets/plum.png` 为朱梅装饰。
- `assets/fonts/` 保存本地字体及各自的 SIL Open Font License。

推送到 `main` 或运行定时工作流后，GitHub Actions 构建并发布到 GitHub Pages。
