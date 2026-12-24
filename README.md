# ST Chat Jumper 联动版 4.4.2

本版供 SillyTavern 和 TauriTavern 试用。请只启用一个版本。已有原版的用户请先备份设置和轮盘方案，同名目录请勿直接覆盖。请在扩展安装页使用 https://github.com/qiyuebuyuan1993/ST-Chat-Jumper 。

## 版本更新说明

**4.4.2 · 2026-12-24**

- 楼层号、回楼顶和回楼底现在优先选择聊天区里可见高度最大的消息。两楼可见高度相同时优先选靠近中间的那一楼。上一楼只露出一点边缘时，当前楼号不会再被它占住。
- 点击回楼顶或回楼底时只确定一次目标，不会在滚动过程中改选其他楼。若聊天已到开头或结尾，仍以酒馆能滚动的范围为限。
- 需要自动判断当前楼的消息按钮使用相同规则。触屏长按轮盘的前文透视和消息生图仍操作手指按下的那一楼。右翻重抽保持原样。
- 用共用合成测试档在 Windows 无头 Edge 中验证了 ST 和 TT 的电脑、触屏布局。实际 Android、Windows TT、完整主题与多插件组合仍待实机验证。

**4.4.1** 前文透视和消息生图跟随长按的楼层。自动发现和手动拾取的按钮默认跟随原图标，也可在「插件按钮」里手动更换。

使用快捷方式会触发原操作，快捷回复可能发送消息或执行命令，生成可能使用模型额度。请只绑定可信按钮。

原作 [Qianzhuo](https://github.com/qianzhuowo/ST-Chat-Jumper/tree/2380d1e)，联动版由 qiyuebuyuan1993 修改，沿用 [GPLv3](LICENSE) 和[第三方声明](THIRD_PARTY_NOTICES.md)。[下载本版完整对应源码、接口说明和构建脚本](https://github.com/qiyuebuyuan1993/ST-Chat-Jumper/releases/download/v4.4.2/ST-Chat-Jumper-4.4.2-source.zip)。编码为可逆文本转换。
