# ST Chat Jumper 联动版 4.3.3

本版供 SillyTavern 和 TauriTavern 试用。请只启用一个版本。已有原版的用户请先备份设置和轮盘方案，同名目录请勿直接覆盖。请在扩展安装页使用 https://github.com/qiyuebuyuan1993/ST-Chat-Jumper 。

## 版本更新说明

**4.3.3 · 2026-12-23**

- 在 2/2 右翻，悬浮条和轮盘会点击最后一楼的酒馆原生右箭头。只有找不到原生箭头时才回退到之前的翻页接口。点击后不再补发请求。已有分支切换、左翻和独立确认按钮的确认步骤不变。
- 重抽仍由酒馆生成正文，可能使用模型额度。程序点击与手动点击有区别，其他工具如何归类需在实际组合下验证。

- 在「悬浮条与导航」选择条号，从「添加按钮」选柏宝绘或推敲。在「触发与安全」开启快捷轮盘，再到「扇区与动作」选格子，选择「插件动作」中的柏宝绘或推敲。只打开面板，请先安装对应插件。
- 默认轮盘不读取自定义图标文件。使用自定义图标或管理方案时仍会访问宿主的用户文件接口，编辑、收藏和设置仍按宿主机制保存。
- 已用合成数据进行隔离回归。Android 和 Windows TT 实机、多插件实际环境及真实模型待验证。

**4.3.2** 恢复末页直接右翻重抽，无需确认。

原作 [Qianzhuo](https://github.com/qianzhuowo/ST-Chat-Jumper/tree/2380d1e)，联动版由 qiyuebuyuan1993 修改，沿用 [GPLv3](LICENSE) 和[第三方声明](THIRD_PARTY_NOTICES.md)。[下载本版完整对应源码、接口说明和构建脚本](https://github.com/qiyuebuyuan1993/ST-Chat-Jumper/releases/download/v4.3.3/ST-Chat-Jumper-4.3.3-source.zip)。编码为可逆文本转换。
