# OpenCode Go 用量

[OpenCode Go 用量](https://github.com/Figggggggg/opencode-go-usage)是由 OpenCode Go 的用量接口驱动的 DeepSeek Harness（DSH）插件。它显示订阅的 **5 小时滚动窗口、每周窗口和每月额度**，并可点击 **Go 用量** 打开账单详情弹窗，不依赖 OpenCode 客户端。

## 版本与兼容范围

- **当前版本：`v1.1.0`**，对应 `package.json` 的 `1.1.0`。[GitHub Release](https://github.com/Figggggggg/opencode-go-usage/releases/tag/v1.1.0) 提供免构建压缩包；标签是 GitHub 发布标识，不带 `v` 才是清单的版本号。
- **DSH 兼容范围：`^0.4.0-rc.2`**，与 `package.json` 的 `engines.dsh` 一致。验证记录见 [v1.1.0](https://github.com/Figggggggg/opencode-go-usage/releases/tag/v1.1.0)；由于 DSH 按预发布规则匹配 `^`，范围包括 `0.4.0` 的预发布和补丁版本以及 `0.4.x`，以安装时的检查结果为准；不保证未测试的候选、补丁或预发布版本。`0.4.1-alpha.1` 不满足范围；较旧版本或不满足范围的版本需要 DSH 的版本豁免才能加载，但不受支持。主要需求是 DSH **Web GUI** 及其 `conversation.composer.dock`、`settings.section` 插槽。
- **运行依赖**：无需构建插件，不需要安装插件的第三方 npm 依赖。使用 DSH 自带的 Web 运行时和 React，不调用 DSH 内部模块；仅需能从本地 Host 访问 OpenCode 的 HTTPS 接口。

## 显示位置

- **消息输入框下方**：紧凑的用量条，显示三个百分比；悬停可查看重置时间，↻ 按钮强制刷新。**点击整条用量条（「Go 用量」文字和三个用量指标）会打开账单详情弹窗。**
- **设置 › OpenCode Go**：完整页面，显示各窗口的进度、是否存在限流标记、重置时间、上次更新时间、密钥来源和刷新按钮；**点击「查看账单详情」打开同一弹窗**。弹窗支持点击遮罩、`Esc` 或关闭按钮退出。

两个界面的**用量**共用一份数据。只要有界面挂载，可见时约每 60 秒获取一次；页面隐藏时暂停。密钥被拒、无 Go 订阅或无密钥时改为每 5 分钟重试。Host 把成功用量缓存 20 秒并合并并发请求，因此两个界面不会同时拉两次。没有可显示的数据时用量条隐藏；未配置密钥时隐藏并保留设置页的配置指引。

## 账单详情弹窗

打开弹窗时才获取账单信息，不影响用量百分比的加载；关闭弹窗后再次打开会重新请求 Host（成功结果可能来自其 20 秒缓存）；点击用量区或设置页的刷新按钮会强制刷新用量与已加载的账单信息。

| 显示项 | 数据来源与含义 |
| --- | --- |
| 下次续费日期、到期时间 | Console 的订阅状态（`access.endsAt`、`termEndsAt`）。这里的续费日与 5 小时/周/月用量的重置时间不是同一个概念。取消续费或续费异常时显示对应的到期/处理状态，不显示下一笔应扣款。 |
| 应扣金额、续费抵扣 | Console 在订阅状态中返回 `renewalCheckout.amountCents`（当前实现读取的字段）时显示应扣金额，带币种与小数；存在 `renewalDiscount` 时显示抵扣。二者均**只按接口返回展示**，不按套餐标价推算。接口未返回时显示“OpenCode 未提供”。 |
| 付款方式、自动续费、续费重试 | 来自 Console 订阅状态的只读字段，包括 Credit 付款、续费处理中和重试日期。 |
| 支付与充值记录 | Console 的账单记录（`/console/api/billing/invoices`）：按支付时间倒序显示最近 20 条含金额的记录，包括用途、金额与币种、支付/状态时间、发票号；存在发票或收据链接时提供「查看发票」「下载收据」。余额充值（Credit top-up）和 Go 套餐续费都可能出现在此列表。 |
| 空的历史记录 | 如果 Console 返回空列表，就显示没有账单记录，而不是 `$0.00`；如果只返回没有金额的发票引用，会提示这部分未显示，并在弹窗底部给出 OpenCode Console 入口。 |

**数据来源与限制**

- 用量百分比来自 `GET https://opencode.ai/inference/go/v1/usage`；续费与支付详情来自 OpenCode Console 的只读接口 `GET https://opencode.ai/console/api/go/status` 和 `GET https://opencode.ai/console/api/billing/invoices`，使用同一个 DSH 中配置的 OpenCode Go API Key。控制台接口不是公开、稳定的版本化契约；本页列出的字段名、单位和含义来自当前公开的 Console 页面脚本与接口行为整理，尚未用真实付费账户逐字段验收，OpenCode 更新后可能变成“未提供”或触发部分不可用提示。页面在缺失或格式不符时会明确说明，不会猜测金额、不会把重置日期当成续费日期。
- 仅当 `usageUrl` 保持默认 OpenCode 地址时才查询 Console 详情；如果 `usageUrl` 指向自定义网关，账单详情会显示不支持，绝不会把自定义网关的密钥转发给 OpenCode Console。
- 如果密钥没有读取 Console 的权限（例如仅推理权限的受限密钥），订阅或账单部分可能显示不可用，而用量百分比仍可用；请在 OpenCode Console 查看完整信息。
- 发票/收据链接只接受指向 OpenCode 或 Stripe 的发票、收据文档 URL；其它或格式异常的 URL 不展示。插件不发送付款、取消订阅或修改账户状态的请求，全部为 `GET` 读取。
- 普通浏览器仅从 DSH Host 获取整理后的字段，收不到 API Key、原始上游响应或付款人信息。用法数据仅在打开弹窗时按需查询，不在每个 60 秒轮询中请求 Console。

## 安装（DSH）

1. 先确认 DSH 版本：在终端运行 `dsh --version`。支持范围是 `^0.4.0-rc.2`；发布包的解压目录和仓库中没有需要运行的构建脚本。
2. 在 GitHub 的 [v1.1.0 Release](https://github.com/Figggggggg/opencode-go-usage/releases/tag/v1.1.0) 下载 `opencode-go-usage-1.1.0.tar.gz`，解压；也可以在 Git 中检出标签后使用源码目录。发布包顶层只有一个 `opencode-go-usage/` 目录。GitHub 自动附带的 Source code 压缩包是另一份产物。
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
| `usageUrl` | `https://opencode.ai/inference/go/v1/usage` | 用量接口地址；自定义部署才需要调整。改动后账单详情不可用 |
| `invoiceLimit` | `20` | 弹窗请求的付款/充值记录条数；有效范围 5–50，无效值回退到 20 |
| `timeoutMs` | `15000` | Host 获取数据的超时（毫秒）；用量和账单请求分别计时 |
| `cacheMs` | `20000` | Host 缓存成功结果的时间（毫秒）；用量与账单分别缓存 |

- **未配置 Key**：确认引用名一致，且凭据绑定的是 DSH Host。插件不会读取 `~/.local/share/opencode/auth.json`、`account.json` 或其它 OpenCode 客户端凭据文件。
- **401 Key 被拒/403 当前工作区无有效 Go 订阅**：按对应提示检查密钥、工作区和订阅。其它 403 不一定代表没有订阅。
- **连接、解析或限额状态异常**：检查 Host 到 `opencode.ai` 的网络、接口响应和工作区。刷新失败时保留上次成功的界面读数并显示错误；刷新不会触发上游立即重新统计。
- 用量接口的 401/403 会显示在用量区；账单弹窗中的失败单独显示，不会清空已有的用量百分比。账单接口被拒时，弹窗提示不可用且保留 Console 入口。
- Host 注册两个只读路由：`GET /api/opencode-go/usage`（用量）与 `GET /api/opencode-go/details`（按需账单），均放在 DSH 需要会话鉴权的 `/api` 通道上；浏览器必须已登录该 DSH 实例。Host 向 OpenCode 请求时携带的是 **Host 上的** `Authorization: Bearer <你的 API Key>`。密钥不发给浏览器或 GitHub；公开仓库不包含个人 API Key。

## 从源码阅读

发布历史与验证记录见 [CHANGELOG.md](CHANGELOG.md)。

- `index.js`：Host 端，密钥解析、用量与账单的 HTTPS 请求、字段过滤和转换、缓存及两个内部只读路由。
- `client.js`：浏览器端，用量条、设置页、账单弹窗、共享刷新逻辑和中英文本地化。
- `cordis.patch.yml`、`locale/`、`docs/`、`icon.svg`：安装补丁、中英文本地化和详情图像。
- 没有测试或构建脚本随插件分发；兼容性验证记录见对应版本的 GitHub Release。
