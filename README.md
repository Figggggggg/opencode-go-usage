# OpenCode Go 用量

[OpenCode Go 用量](https://github.com/Figggggggg/opencode-go-usage)是由 OpenCode Go 用量接口驱动的 DeepSeek Harness（DSH）插件。它显示订阅的 **5 小时滚动窗口、每周窗口和每月额度**；点击输入框下方的 **Go 用量** 或设置中的查看按钮，会在点击处上方展开一张非模态摘要浮层，集中显示续费日、剩余比例、已用/额度金额和重置倒计时，不依赖 OpenCode 客户端。

## 版本与兼容范围

- **当前版本：`v1.2.0`**，对应 `package.json` 的 `1.2.0`。[GitHub Release](https://github.com/Figggggggg/opencode-go-usage/releases/tag/v1.2.0) 提供免构建压缩包；标签是 GitHub 发布标识，不带 `v` 才是清单的版本号。
- **DSH 兼容范围：`^0.4.0-rc.2`**，与 `package.json` 的 `engines.dsh` 一致。验证记录见 [v1.2.0](https://github.com/Figggggggg/opencode-go-usage/releases/tag/v1.2.0)；由于 DSH 按预发布规则匹配 `^`，范围包括 `0.4.0` 的预发布和补丁版本以及 `0.4.x`，以安装时的检查结果为准；不保证未测试的候选、补丁或预发布版本。`0.4.1-alpha.1` 不满足范围；较旧版本或不满足范围的版本需要 DSH 的版本豁免才能加载，但不受支持。主要需求是 DSH **Web GUI** 及其 `conversation.composer.dock`、`settings.section` 插槽。
- **运行依赖**：无需构建插件，不需要安装插件的第三方 npm 依赖。使用 DSH 自带的 Web 运行时、React 与 `react-dom`（标准共享模块），不调用 DSH 内部模块；仅需能从本地 Host 访问 OpenCode 的 HTTPS 接口。

## 显示位置与交互

- **消息输入框下方**：紧凑的用量条，显示三个百分比；悬停可查看重置时间，↻ 按钮强制刷新。**点击整条用量条（「Go 用量」文字和三个用量指标）会展开摘要浮层。**
- **设置 › OpenCode Go**：完整页面，显示各窗口的进度、限流标记、重置时间、上次更新时间、密钥来源和刷新按钮；**点击「查看详情」展开同一张浮层**。
- **浮层**：没有全屏遮罩，也不是系统弹窗。它从触发控件上方展开并与其水平居中对齐；若上方空间不足，会翻到控件下方，并始终夹在视口内。点击浮层外、按 `Esc`、再点一次触发控件或点击右下角电源图标都会关闭；按 `Esc` 或点击电源图标关闭后焦点回到触发控件，点击外部时焦点交给被点击的目标。右下角 ↻ 会强制刷新用量与已加载的详情。右上角齿轮打开 OpenCode Console 的 Go 管理页。
- **键盘与辅助**：浮层为带可访问名称的非模态 `role="dialog"`，打开后焦点移入浮层；三个进度条有 `progressbar` 语义与当前值；尊重 `prefers-reduced-motion`。

两个界面共用一份用量数据。只要有界面挂载，页面可见时约每 60 秒获取一次；页面隐藏时暂停。密钥被拒、无 Go 订阅或无密钥时改为每 5 分钟重试。Host 对成功用量缓存 20 秒并合并并发请求。未配置密钥或尚无可显示的数据时用量条收起，并保留设置页的配置指引；用量请求失败时保留可点击的触发入口和简短错误说明。详情仅在打开浮层时读取，不影响用量百分比的加载。

## 浮层内容

![深色主题下的 OpenCode Go 用量浮层](docs/popover.png)

按参考布局，从上到下依次是标题行、续费摘要、三个用量窗口、错误提示（如有）、分隔线和页脚。

| 显示项 | 数据来源与含义 |
| --- | --- |
| 蓝色饼图、`OpenCode Go`、`订阅` 徽标 | 标题固定为 `OpenCode Go`；只有 Console 返回可识别的订阅信息（`product`、`termEndsAt`、`renewalCheckout`，或取消、暂停、续费失败等状态字段）时才显示「订阅」徽标。 |
| `下次续费 1月15日 · $10.00` | 续费日来自 Console 的 `termEndsAt`。金额仅在 Console 返回 `renewalCheckout.amountCents` 与币种时显示；不按套餐标价推算。取消续费时显示「将于…到期」；续费被阻止或失败时显示「续费需要处理」；这些状态不显示下一笔金额。 |
| 数据来源行 | 没有可识别的订阅摘要（包括仅用 API Key 取用量）时显示「数据来源：Go API Key」，不显示订阅徽标。 |
| `5 小时` / `本周` / `本月` | 三个窗口的固定顺序与名称。 |
| `剩余 45%` | 由 Console 的已用量 / 额度推导：`剩余 = 100 − used / limit × 100`；只在显示时四舍五入。剩余 `< 20%` 为红色，`< 50%` 为橙色，其余为绿色。 |
| 进度条 | 填充比例是**剩余**份额，不是已用份额；颜色与左侧剩余文字一致。 |
| `$6.56 / $12.00 · 1 小时 25 分后重置` | 金额来自 `usedMicroCents` 与 `limitMicroCents`（1 单位 = 1e8 microcents），按 USD 显示为 `$x.xx`。重置倒计时来自 `resetsAt`（缺失时可用 `access.endsAt`）：≤0 为「即将重置」；小于 24 小时显示 `X 小时 Y 分`；24–36 小时显示 `X 天 Y 小时`；≥36 小时显示具体日期时间。 |
| 底部分隔线与 `更新于 刚刚` | 详情成功读取后显示相对时间：<1 分钟「刚刚」、<1 小时 `X 分钟前`、<24 小时 `X 小时前`，否则显示日期。加载中显示转圈与「正在更新…」；失败时显示「更新失败」。 |
| 刷新 / 电源图标 | 刷新按钮禁用状态与加载状态一致；电源按钮关闭浮层。 |

**窗口缺失时的回退**：如果 Console 没有返回某个窗口，或返回的金额/窗口结构不完整，该行会回退到用量接口提供的百分比和重置时间，仍以「剩余」比例与进度条显示，但不显示金额。这样 Console 权限变化不会让已有的用量信息消失。某个窗口和续费信息都不可用时，浮层会显示错误说明，并仍提供回退行。

**数据来源与限制**

- 用量百分比来自 `GET https://opencode.ai/inference/go/v1/usage`；续费摘要、三个窗口的金额和重置时间来自 OpenCode Console 的只读接口 `GET https://opencode.ai/console/api/go/status`，使用同一个在 DSH 中配置的 OpenCode Go API Key。**不再请求账单/发票接口，也不在浮层中显示支付或充值记录**；这些信息请在 OpenCode Console 查看。
- Console 接口不是公开、稳定的版本化契约。本页列出的字段名、单位和含义来自当前公开的 Console 页面脚本与接口行为整理，**尚未用真实付费账户逐字段验收**；OpenCode 更新后，某些账号或受限密钥可能拿不到这些字段，界面会明确提示或回退，用量百分比仍可单独使用。
- 仅当 `usageUrl` 保持默认 OpenCode 地址时才查询 Console 详情；如果 `usageUrl` 指向自定义网关，浮层会显示不支持读取订阅金额，绝不会把自定义网关的密钥转发给 OpenCode Console。
- 浮层中的详情失败与用量失败相互隔离：Console 请求失败不会清空已有的用量百分比。失败时会显示本地化错误说明，不展示上游原始错误或密钥。若此前已成功读取详情，刷新失败时会保留上次成功的详情快照并明确显示「更新失败」；不会把新的用量百分比与旧金额混在同一条窗口里，下次成功刷新后再替换。
- 普通浏览器只从 DSH Host 获取整理后的字段，收不到 API Key、原始上游响应或账户信息。插件只发送 `GET` 请求，不发送付款、取消订阅或修改账户状态的请求。

## 安装（DSH）

1. 先确认 DSH 版本：在终端运行 `dsh --version`。支持范围是 `^0.4.0-rc.2`；发布包的解压目录和仓库中没有需要运行的构建脚本。
2. 在 GitHub 的 [v1.2.0 Release](https://github.com/Figggggggg/opencode-go-usage/releases/tag/v1.2.0) 下载 `opencode-go-usage-1.2.0.tar.gz`，解压；也可以在 Git 中检出标签后使用源码目录。发布包顶层只有一个 `opencode-go-usage/` 目录。GitHub 自动附带的 Source code 压缩包是另一份产物。
3. 在 DSH 的 **Plugins › Add plugin** 中选择解压后的 `opencode-go-usage` 目录。只安装该目录本身，不要选择压缩包或上一层 `Downloads`。如果当前页面提示需要重启或激活，按提示操作，然后确认插件已启用。若 DSH 提供了确认该插件可信任的界面，请先阅读源码再授权；安装脚本在本插件中不是必需步骤。
4. 首次使用请看下一节配置 **自己的** API Key。其他用户不需要安装 OpenCode 客户端，也不需要复制作者的配置文件。如果你已有本地插件目录，更新时要替换为新目录或先移除旧版本，避免同一插件出现两份。

GitHub 网页上的仓库需要先下载或检出，不能等同于下载发布压缩包。主要安装路径是 DSH 的添加本地插件，不要求全局安装 `dsh`。若使用自带 CLI，需指定目标 profile；例如将压缩包解到绝对目录 `PLUGIN_DIR` 后，在该 DSH 对应的主机终端运行 `dsh plugin --profile web add "file:$PLUGIN_DIR"`，使用实际 profile 名替换 `web`。不要用版本豁免替代兼容性检查。

## 配置 API Key

Host 按下面的顺序解析密钥：

1. **插件行的 `config.apiKey`**：显式密钥，非空时优先。
2. **DSH 凭据存储**：按 `config.keyEnv` 查找，默认 `OPENCODE_GO_API_KEY`，引用名须是合法的环境变量名（字母、数字、下划线，且不以数字开头）。
3. **DSH 启动环境**：同名环境变量。凭据存储没有该引用或没有可用的解析接口时，回退到 Host 进程启动时已传入的变量；启动后再导出变量不会自动生效。

### 方式 A：让模型配置共用默认凭据引用（推荐）

1. 在 DSH 中打开 **设置 › 模型**，寻找是 **OpenCode Go** 的服务商记录，或者你自行配置的 OpenCode Go 渠道。安装插件后，查看它使用的 **API Key** 引用是否为 `OPENCODE_GO_API_KEY`。DSH 自带 pi-ai 模型配置用 `apiKeyEnv` 指定凭据引用（本插件用 `keyEnv`）。这两个配置不必同名，只要引用都使用 `OPENCODE_GO_API_KEY` 即可；也可在下方方式 B 中让插件匹配你现有的引用名。不同 DSH 版本或自定义渠道的名称可能不同；这个插件不会自动探测其它变量名。如果现有模型渠道使用的是其它引用名，可执行下面的方式 B；不要为了本插件清除已工作的模型密钥。
2. 保存**你自己的** OpenCode Go API Key。若模型卡片显示的是已有的凭据，不必为插件重复输入；该引用修好之后，模型与用量插件使用同一份凭据。
3. 启动/重启 DSH Web 后进入 **设置 › OpenCode Go**，确认没有报“未配置 API Key”，并查看返回的窗口数据。用量条仅在 DSH 对话界面已选择工作区、显示消息输入框时会显示。
4. 如果模型卡片没有默认引用，请在 DSH 凭据存储（默认 `$DSH_HOME/.credentials.yaml`）中保存引用 `refs.OPENCODE_GO_API_KEY`，只编辑自己的本地凭据文件并保留正确权限；也可使用插件行的自定义引用。不要把该文件提交到 Git。

### 方式 B：插件行自定义引用或显式密钥

在**你安装后生成的** profile 的 `cordis.patch.yml` 中使用实际已安装插件行，或通过 DSH **插件编辑器**编辑该行。建议保留 `apiKey: ''`，只设置凭据引用名称；默认安装本身不需要密钥字段。下列引用名仅用于说明，例子中没有真实密钥：

```yaml
- id: opencode-go-usage
  name: '@local/opencode-go-usage'
  config:
    apiKey: ''                    # 留空，交给凭据存储/启动环境
    keyEnv: OPENCODE_GO_API_KEY   # 改成与你保存的凭据引用完全一致
```

如果你确实要直接写进 `apiKey`，请只在自己的配置中填入真实密钥；不要把配置发送给他人。显式密钥优先于凭据存储。在 CLI 启动 DSH 前设置同名环境变量也可以作为后备，例如 `export OPENCODE_GO_API_KEY='…'`，然后在同一环境启动 DSH。此方式要求这个变量确实传入 Host 的启动进程。

### 插件可选项与排查

以下字段都可不填，默认值直接写在宿主插件中；不建议为了试用而修改这些值。

| 字段 | 默认值 | 用途 |
| --- | --- | --- |
| `apiKey` | 未设置 | 显式 API Key，优先于其它来源 |
| `keyEnv` | `OPENCODE_GO_API_KEY` | 在 DSH 凭据存储或启动环境中查找的引用名 |
| `usageUrl` | `https://opencode.ai/inference/go/v1/usage` | 用量接口地址；自定义部署才需要调整。改动后不读取 Console 的续费与金额详情 |
| `timeoutMs` | `15000` | Host 请求 OpenCode 的超时（毫秒）；用量与详情请求分别计时 |
| `cacheMs` | `20000` | Host 缓存成功结果的时间（毫秒）；用量与详情分别缓存。失败不缓存，下次重新打开或刷新会重试 |

- **未配置 Key**：确认引用名一致，且凭据绑定的是 DSH Host。插件不会读取 `~/.local/share/opencode/auth.json`、`account.json` 或其它 OpenCode 客户端凭据文件。
- **401 Key 被拒/403 当前工作区无有效 Go 订阅**：按对应提示检查密钥、工作区和订阅。其它 403 不一定代表没有订阅。
- **连接、解析或限额状态异常**：检查 Host 到 `opencode.ai` 的网络、接口响应和工作区。刷新失败时保留上次成功的用量读数并显示错误；刷新不会触发上游立即重新统计。
- **浮层提示 Console 未授权/不可用**：该密钥可能只有推理权限，或 Console 接口未返回所需字段。浮层会保留用量回退行，使用右上角齿轮进入 OpenCode Console 查看订阅与金额。
- Host 注册两个只读路由：`GET /api/opencode-go/usage`（用量）与 `GET /api/opencode-go/details`（按需详情），均放在 DSH 需要会话鉴权的 `/api` 通道上；浏览器必须已登录该 DSH 实例。Host 向 OpenCode 请求时携带的是 **Host 上的** `Authorization: Bearer <你的 API Key>`。密钥不发给浏览器或 GitHub；公开仓库不包含个人 API Key。

## 从源码阅读

发布历史与验证记录见 [CHANGELOG.md](CHANGELOG.md)。

- `index.js`：Host 端，密钥解析、用量与 Console 详情的 HTTPS 请求、字段过滤和转换、缓存及两个内部只读路由。
- `client.js`：浏览器端，用量条、设置页、锚定浮层（通过 React Portal 挂到 `document.body`，避免被输入区裁剪）、共享刷新逻辑和中英文本地化。
- `cordis.patch.yml`、`locale/`、`docs/`、`icon.svg`：安装补丁、中英文本地化和详情图像。
- 没有测试或构建脚本随插件分发；兼容性验证记录见对应版本的 GitHub Release。
