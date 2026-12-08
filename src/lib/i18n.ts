/**
 * 界面语言（i18n）。
 *
 * 只翻**界面**：按钮、标签、提示、报错、快捷键说明。
 * 不翻任何会发给模型的东西 —— 系统提示、工具说明、工具返回的正文、
 * 会话标题的提示词，全部保持原样。换句话说：界面语言只改「壳」，
 * 模型说什么语言，仍然跟用户写什么语言走。
 *
 * 英文是默认语言，也是这份「原文」：中文那一份用 Record<Key, string> 约束，
 * 少一个键、多一个键都编译不过 —— 两份永远不会走散。
 *
 * 用起来：
 *   React 组件：const t = useT()      → t('sidebar.newChat')
 *   普通函数：  tr('api.stopped')     → 读当前语言（main.tsx 里订阅 store 同步）
 *   带参数：    t('sidebar.results', { n: 3 })  → 占位符 {n}
 */

export type Lang = 'en' | 'zh'

export const LANGS: Lang[] = ['en', 'zh']

/** 英文（默认，原文） */
const en = {
  // ── 通用 ──
  'common.settings': 'Settings & data',
  'common.close': 'Close',
  'common.closeEsc': 'Close (Esc)',
  'common.copy': 'Copy',
  'common.copied': 'Copied',
  'common.more': 'More actions',
  'common.untitled': 'Untitled chat',
  'common.newChat': 'New chat',
  'common.language': 'Language',
  'common.languageSwitch': 'Switch to 中文',
  'common.english': 'English',
  'common.chinese': '中文',

  // ── 侧边栏 ──
  'sidebar.loadingHistory': 'Reading local history…',
  'sidebar.empty': 'No chats yet. Everything you write stays in this browser.',
  'sidebar.pinned': 'Pinned',
  'sidebar.searchPlaceholder': 'Search chats',
  'sidebar.clearSearch': 'Clear search',
  'sidebar.list': 'Chat list',
  'sidebar.results': '{n} chats found',
  'sidebar.noResults': 'Nothing found',
  'sidebar.renameAria': 'Chat name',
  'sidebar.renamePlaceholder': 'Name this chat',
  'sidebar.menuRename': 'Rename',
  'sidebar.menuPin': 'Pin',
  'sidebar.menuUnpin': 'Unpin',
  'sidebar.menuExport': 'Export as Markdown',
  'sidebar.exported': 'Chat exported',
  'sidebar.menuDelete': 'Delete',
  'sidebar.settingsTitle': 'Settings ({mod},)',
  'sidebar.styleToTerminal': 'Switch to terminal style',
  'sidebar.styleToWeb': 'Switch back to the default style',
  'sidebar.themeToLight': 'Switch to the light theme',
  'sidebar.themeToDark': 'Switch to the dark theme',

  // ── 日期分组 ──
  'date.today': 'Today',
  'date.yesterday': 'Yesterday',
  'date.thisWeek': 'This week',
  'date.earlier': 'Earlier',

  // ── 输入框 ──
  'composer.editing': 'Editing this turn — sending replaces everything after it',
  'composer.cancelEdit': 'Cancel editing',
  'composer.phStreaming': 'Generating…',
  'composer.phEditing': 'Send when done — this turn gets replaced',
  'composer.phTerminal': 'Try "explain this code"',
  'composer.phShort': 'Say something…',
  'composer.phModEnter': 'Say something… ({mod}Enter sends, Enter adds a line)',
  'composer.phEnter': 'Say something… (Enter sends, Shift+Enter adds a line)',
  'composer.inputAria': 'Message',
  'composer.attachmentTitle': '{original}\nName the model sees: {name}',
  'composer.removeAttachment': 'Remove {name}',
  'composer.remove': 'Remove',
  'composer.addFile': 'Add attachment',
  'composer.addFileTitle': 'Add attachment (text, PDF, Word, Excel, images; you can also drop or paste)',
  'composer.addImage': 'Add image',
  'composer.addImageTitle': 'Add image (photo library or camera; the model can see images)',
  'composer.toolsTitle': 'Tools: search the web, fetch a page, read attachments, OCR',
  'composer.toolsOn': 'Tools · on',
  'composer.toolsOff': 'Tools · off',
  'composer.hintStop': 'stop',
  'composer.hintSendMod': 'send · ⏎ new line',
  'composer.hintSend': 'send · ⇧⏎ new line',
  'composer.hintMore': 'focus · ⌘K search',
  'composer.stop': 'Stop generating',
  'composer.send': 'Send',
  'composer.sendEdit': 'Send edit',

  // ── 思考档位 ──
  'effort.label': 'Thinking · {value}',
  'effort.off': 'Off',
  'effort.none': 'None',
  'effort.low': 'Low',
  'effort.high': 'High',
  'effort.max': 'Max',
  'effort.offHint': 'No thinking',
  'effort.noneHint': 'No thinking',
  'effort.lowHint': 'Light',
  'effort.highHint': 'Full reasoning',
  'effort.maxHint': 'Longest, slowest',

  // ── 骨架 ──
  'app.sidebarOpen': 'Chat list',
  'app.sidebarExpand': 'Expand the sidebar',
  'app.sidebarCollapse': 'Collapse the sidebar',
  'app.newSession': 'New chat',
  'app.dropHint': 'Drop to attach (images go straight to the model)',
  'app.fileUnreadable': '{name} could not be read',

  // ── 命令行风格的首屏 ──
  'term.welcome': 'Welcome to',
  'term.model': 'model {model} · history stays in this browser only',
  'term.tipsTitle': 'Getting started:',
  'term.tip1': 'Ask a question, or paste some code and ask what it does',
  'term.tip2': 'With tools on, it searches the web and reads pages by itself',
  'term.tip3a': 'jumps to the input,',
  'term.tip3b': 'searches chats',

  // ── 消息 ──
  'msg.truncLengthTitle': 'Output truncated',
  'msg.truncLengthDetail':
    'Hit the length limit (max_tokens). Thinking and the answer share that one budget — think too long and the answer gets squeezed out.',
  'msg.truncStreamTitle': 'Connection dropped',
  'msg.truncStreamDetail': 'The stream ended early without a stop marker — what you see may be incomplete.',
  'msg.truncFilterTitle': 'Content filtered',
  'msg.truncFilterDetail': 'An upstream filter cut this response short.',
  'msg.retryIn': 'Retrying in {s}s (attempt {n}/{max})',
  'msg.retryNow': 'Retrying now (attempt {n}/{max})',
  'msg.edit': 'Edit question',
  'msg.editTitle': 'Edit question (rewrites this turn)',
  'msg.copyQuestion': 'Copy question',
  'msg.failed': 'Request failed',
  'msg.unknownError': 'Unknown error',
  'msg.waiting': 'Waiting for the response…',
  'msg.stopped': '(Generation stopped)',
  'msg.copyAnswer': 'Copy answer',
  'msg.regenerate': 'Regenerate',
  'msg.scrollBottom': 'Back to bottom',

  // ── 思考面板 ──
  'reasoning.thinking': 'Thinking',
  'reasoning.seconds': '{s}s',
  'reasoning.thought': 'Thought for {s}s',
  'reasoning.title': 'Reasoning',
  'reasoning.latest': 'Jump to latest',

  // ── 工具卡片 ──
  'tool.web_search': 'Web search',
  'tool.web_fetch': 'Fetch page',
  'tool.read_file': 'Read file',
  'tool.ocr': 'OCR',
  'tool.running': 'Running…',
  'tool.failed': 'Failed',
  'tool.done': 'Done',
  'tool.nResults': '{n} results',
  'tool.nChars': '{n} chars',
  'tool.nLines': '{n} lines',
  'tool.noText': 'no text found',
  'tool.error': 'failed',
  'tool.badArgs': 'bad arguments',
  'tool.unknown': 'no such tool',
  'tool.unreadable': 'could not read',
  'tool.noFetch': 'could not fetch',
  'tool.noSearch': 'could not search',
  'tool.noResults': 'no results',
  'tool.noUrl': 'no URL',
  'tool.noPath': 'no file name',
  'tool.noQuery': 'no search terms',
  'tool.noSuchFile': 'no such file',
  'tool.ocrFailed': 'OCR failed',
  'tool.noImage': 'no image given',
  'tool.notImage': 'not an image',
  'tool.badResponse': 'the tool endpoint returned HTTP',
  'tool.emptyAttachment': 'this attachment has no content',
  'tool.args': 'Arguments',
  'tool.result': 'Result',

  // ── 设置 ──
  'settings.appearance': 'Appearance',
  'settings.uiStyle': 'Interface style',
  'settings.uiStyleWebHint': 'The original look',
  'settings.uiStyleTerminalHint': 'A Claude Code-ish terminal interface',
  'settings.uiStyleWeb': 'Default',
  'settings.uiStyleTerminal': 'Terminal',
  'settings.theme': 'Theme',
  'settings.themeLight': 'Light',
  'settings.themeDark': 'Dark',
  'settings.themeSystem': 'System',
  'settings.fontSize': 'Text size',
  'settings.fontSizeHint': 'Size of the conversation text',
  'settings.fontSm': 'Small',
  'settings.fontMd': 'Medium',
  'settings.fontLg': 'Large',
  'settings.sendKey': 'Send with',
  'settings.sendKeyHintEnter': 'Shift+Enter adds a line',
  'settings.sendKeyHintMod': 'Enter adds a line',
  'settings.language': 'Language',
  'settings.languageHint': 'Interface only — the model still answers in whatever language you write in',
  'settings.instructions': 'Custom instructions',
  'settings.instructionsHint':
    'Appended to every turn, e.g. "Answer in English, conclusion first" or "I am a frontend engineer, use TypeScript".',
  'settings.instructionsPlaceholder': 'Leave empty to add nothing',
  'settings.instructionsAria': 'Custom instructions',
  'settings.instructionsSavedHint': 'Saved when you leave the field',
  'settings.instructionsSaved': 'Custom instructions saved — applies from the next message',
  'settings.instructionsCleared': 'Custom instructions cleared',
  'settings.data': 'Data',
  'settings.dataHint':
    'Chats are stored in this browser only (IndexedDB). Messages you send go through the server to the model; the server keeps no message content, only the time, model, token counts and latency of each request, for troubleshooting. Export a backup before switching devices or clearing browser data.',
  'settings.storageUsage': '{n} chats · {used} used',
  'settings.storageQuota': ' (of about {quota})',
  'settings.persistOn': 'Persistent storage is on: clearing space will not delete these chats.',
  'settings.persistOff': 'Persistent storage is off: the browser may clear this data when space runs low.',
  'settings.persistUnknown': 'This browser does not report storage status.',
  'settings.requestPersist': 'Ask for persistent storage',
  'settings.persistOk': 'Persistent storage granted: clearing space will not touch these chats',
  'settings.persistFail':
    'The browser declined (try again after using the site a while, or bookmark / install it as an app)',
  'settings.exportReasoning': 'Include reasoning when exporting',
  'settings.exportReasoningHint':
    'When exporting one chat as Markdown, put the model’s reasoning into a collapsible block',
  'settings.exportAll': 'Export all (JSON)',
  'settings.import': 'Import from backup',
  'settings.clearAll': 'Clear all chats',
  'settings.clearConfirm': 'Click again to confirm',
  'settings.shortcuts': 'Shortcuts',
  'settings.exported': 'Exported {n} chats',
  'settings.imported': 'Import done: {parts}',
  'settings.importAdded': '{n} added',
  'settings.importUpdated': '{n} updated',
  'settings.importSame': '{n} already up to date',
  'settings.importSkipped': '{n} malformed entries skipped',
  'settings.importFailed': 'Import failed: {msg}',
  'settings.cleared': 'All local chats cleared',

  // ── 快捷键 ──
  'shortcut.search': 'Search chats',
  'shortcut.newChat': 'New chat',
  'shortcut.sidebar': 'Collapse / expand the sidebar',
  'shortcut.settings': 'Settings & data',
  'shortcut.composer': 'Jump to the input',
  'shortcut.stop': 'Stop generating',

  // ── 代码块 / 复制 ──
  'code.copy': 'Copy code',
  'copy.menu': 'Copy options',
  'copy.asMarkdown': 'Copy as Markdown',

  // ── 报错（api.ts） ──
  'api.stopped': 'Stopped',
  'api.concurrency': 'The upstream takes one request at a time (max parallel = 1) — this one got squeezed out. Wait for the previous one.',
  'api.token': 'Human check failed. Reload the page and try again.',
  'api.unauthorized':
    'API key missing or wrong (upstream returned 401). Behind a proxy the key is injected server-side; when connecting directly, set VITE_API_KEY and rebuild.',
  'api.forbiddenPath':
    'The proxy does not forward this path (403) — it only allows /v1/chat/completions, /v1/models and /health.',
  'api.unreachable':
    'Cannot reach the upstream — the proxy-to-origin hop is down. The origin lives in mainland China; a direct connection needs a network that can reach it (a VPN from outside), or use another proxy.',
  'api.forbiddenOrigin':
    'The upstream refused this request (403). The origin lives in mainland China, so access from outside may be limited — try a VPN or a proxy.',
  'api.notFound': 'The upstream has no such endpoint (404) — wrong proxy address or path.',
  'api.server': 'The upstream itself failed (HTTP {status}) — try again in a moment.',
  'api.stream': 'The upstream reported an error inside the stream.',
  'api.http': 'The upstream returned HTTP {status}',
  'api.connectionProxy': 'Cannot reach the proxy · is it still running? (it says more when it cannot reach the upstream)',
  'api.connectionDirect':
    'Cannot reach the origin · it lives in mainland China, so a direct connection needs a network that can reach it (a VPN from outside), or point VITE_PROXY_URL at a proxy.',
  'api.noBody': 'The response has no body — something in the middle buffered the stream',

  // ── 会话流程（chat / slice） ──
  'chat.queueExhausted':
    '{base} (retried automatically {n} times and still no slot — it will not retry again; send it once more later, or hit Regenerate.)',
  'chat.toolsUnsupported': 'The upstream did not take tools this time — none were used.',

  // ── 本地存储 / 附件 / 导出 ──
  'storage.saveFailed': 'Could not write to local storage: {msg}',
  'storage.unsupported': 'This browser does not support IndexedDB',
  'storage.open': 'IndexedDB could not be opened',
  'storage.blocked': 'IndexedDB is held by another tab',
  'storage.aborted': 'The write was aborted',
  'storage.write': 'The write failed',
  'storage.read': 'The read failed',
  'storage.readHistory': 'Could not read the local history: {msg}. This chat will not be saved.',
  'attach.tooLarge': '{name} is too big ({mb}MB) — cannot read it',
  'export.badJson': 'Not a valid JSON file',
  'export.noConversations': 'No chat list in this file (is it a backup from this app?)',
  'export.you': 'Me',
  'export.assistant': 'Assistant',
  'export.attachments': 'Attachments',
  'export.reasoning': 'Reasoning',
  'export.error': 'Error',
  'export.empty': 'Empty',
  'export.createdAt': 'Created {at}',
  'export.updatedAt': 'updated {at}',
  'export.backupFileName': 'free-chat-backup-{stamp}.json',
  'export.untitledFile': 'untitled-chat',
} as const

export type Key = keyof typeof en

/** 中文 */
const zh: Record<Key, string> = {
  'common.settings': '设置与数据',
  'common.close': '关闭',
  'common.closeEsc': '关闭（Esc）',
  'common.copy': '复制',
  'common.copied': '已复制',
  'common.more': '更多操作',
  'common.untitled': '未命名会话',
  'common.newChat': '新对话',
  'common.language': '语言',
  'common.languageSwitch': '切换到 English',
  'common.english': 'English',
  'common.chinese': '中文',

  'sidebar.loadingHistory': '正在读取本地历史…',
  'sidebar.empty': '还没有会话。聊过的内容只保存在这个浏览器里。',
  'sidebar.pinned': '已置顶',
  'sidebar.searchPlaceholder': '搜索会话',
  'sidebar.clearSearch': '清空搜索',
  'sidebar.list': '会话列表',
  'sidebar.results': '找到 {n} 段会话',
  'sidebar.noResults': '没有找到',
  'sidebar.renameAria': '会话名称',
  'sidebar.renamePlaceholder': '给这段会话起个名字',
  'sidebar.menuRename': '重命名',
  'sidebar.menuPin': '置顶',
  'sidebar.menuUnpin': '取消置顶',
  'sidebar.menuExport': '导出为 Markdown',
  'sidebar.exported': '已导出这段会话',
  'sidebar.menuDelete': '删除',
  'sidebar.settingsTitle': '设置（{mod},）',
  'sidebar.styleToTerminal': '切换到命令行风格',
  'sidebar.styleToWeb': '切换回默认风格',
  'sidebar.themeToLight': '切换到浅色主题',
  'sidebar.themeToDark': '切换到深色主题',

  'date.today': '今天',
  'date.yesterday': '昨天',
  'date.thisWeek': '本周',
  'date.earlier': '更早',

  'composer.editing': '正在改写这一轮 —— 发出去会替换掉它后面的全部对话',
  'composer.cancelEdit': '取消编辑',
  'composer.phStreaming': '正在生成…',
  'composer.phEditing': '改完直接发 —— 这一轮会被替换',
  'composer.phTerminal': '试试「解释一下这段代码」',
  'composer.phShort': '说点什么…',
  'composer.phModEnter': '说点什么…（{mod}Enter 发送，Enter 换行）',
  'composer.phEnter': '说点什么…（Enter 发送，Shift+Enter 换行）',
  'composer.inputAria': '输入消息',
  'composer.attachmentTitle': '{original}\n模型看到的名字：{name}',
  'composer.removeAttachment': '去掉 {name}',
  'composer.remove': '去掉',
  'composer.addFile': '添加附件',
  'composer.addFileTitle': '添加附件（文本、PDF、Word、Excel、图片；也可以拖进来或粘贴）',
  'composer.addImage': '添加图片',
  'composer.addImageTitle': '添加图片（相册或拍照；模型能直接看图）',
  'composer.toolsTitle': '工具：搜索网页、抓网页、读附件、认字',
  'composer.toolsOn': '工具 · 开',
  'composer.toolsOff': '工具 · 关',
  'composer.hintStop': '停止',
  'composer.hintSendMod': '发送 · ⏎ 换行',
  'composer.hintSend': '发送 · ⇧⏎ 换行',
  'composer.hintMore': '聚焦 · ⌘K 搜索',
  'composer.stop': '停止生成',
  'composer.send': '发送',
  'composer.sendEdit': '改写并发送',

  'effort.label': '思考 · {value}',
  'effort.off': '关闭',
  'effort.none': '无',
  'effort.low': '低',
  'effort.high': '高',
  'effort.max': '极限',
  'effort.offHint': '不思考',
  'effort.noneHint': '不思考',
  'effort.lowHint': '轻量',
  'effort.highHint': '完整推理',
  'effort.maxHint': '最长，最慢',

  'app.sidebarOpen': '会话列表',
  'app.sidebarExpand': '展开侧边栏',
  'app.sidebarCollapse': '收起侧边栏',
  'app.newSession': '新会话',
  'app.dropHint': '松手添加附件（图片会直接给模型看）',
  'app.fileUnreadable': '{name} 读不了',

  'term.welcome': '欢迎使用',
  'term.model': '模型 {model} · 记录只存在这个浏览器里',
  'term.tipsTitle': '上手提示：',
  'term.tip1': '直接问问题，或者贴一段代码让它解释',
  'term.tip2': '工具开着的时候，它会自己上网搜、读网页',
  'term.tip3a': '回到输入框，',
  'term.tip3b': '搜索会话',

  'msg.truncLengthTitle': '输出被截断',
  'msg.truncLengthDetail': '达到了长度上限（max_tokens）。思考和正文共用这一个预算 —— 想太久，正文就被挤没了。',
  'msg.truncStreamTitle': '连接中断',
  'msg.truncStreamDetail': '流提前断了，没收到结束标记 —— 下面这段可能不完整。',
  'msg.truncFilterTitle': '内容被过滤',
  'msg.truncFilterDetail': '上游的过滤器把这一段截掉了。',
  'msg.retryIn': '{s} 秒后自动重试（第 {n}/{max} 次）',
  'msg.retryNow': '马上重试（第 {n}/{max} 次）',
  'msg.edit': '编辑问题',
  'msg.editTitle': '编辑问题（重写这一轮）',
  'msg.copyQuestion': '复制问题',
  'msg.failed': '请求失败',
  'msg.unknownError': '未知错误',
  'msg.waiting': '等待响应…',
  'msg.stopped': '（已手动停止生成）',
  'msg.copyAnswer': '复制回答',
  'msg.regenerate': '重新生成',
  'msg.scrollBottom': '回到底部',

  'reasoning.thinking': '思考中',
  'reasoning.seconds': '{s} 秒',
  'reasoning.thought': '已思考 {s} 秒',
  'reasoning.title': '思考过程',
  'reasoning.latest': '回到最新',

  'tool.web_search': '搜索网页',
  'tool.web_fetch': '抓取网页',
  'tool.read_file': '读文件',
  'tool.ocr': '认字',
  'tool.running': '跑着呢…',
  'tool.failed': '没跑成',
  'tool.done': '跑完了',
  'tool.nResults': '{n} 条结果',
  'tool.nChars': '{n} 字',
  'tool.nLines': '{n} 行',
  'tool.noText': '没认出字',
  'tool.error': '跑出错',
  'tool.badArgs': '参数不对',
  'tool.unknown': '没有这个工具',
  'tool.unreadable': '读不了',
  'tool.noFetch': '抓不到',
  'tool.noSearch': '搜不了',
  'tool.noResults': '没有结果',
  'tool.noUrl': '没有网址',
  'tool.noPath': '没有文件名',
  'tool.noQuery': '没有搜索词',
  'tool.noSuchFile': '没有这个文件',
  'tool.ocrFailed': '认字失败',
  'tool.noImage': '没给图片',
  'tool.notImage': '不是图片',
  'tool.badResponse': '工具接口回了 HTTP',
  'tool.emptyAttachment': '这个附件没有内容',
  'tool.args': '参数',
  'tool.result': '返回',

  'settings.appearance': '外观',
  'settings.uiStyle': '界面风格',
  'settings.uiStyleWebHint': '原来的样子',
  'settings.uiStyleTerminalHint': '仿 Claude Code 的命令行界面',
  'settings.uiStyleWeb': '默认',
  'settings.uiStyleTerminal': '命令行',
  'settings.theme': '主题',
  'settings.themeLight': '浅色',
  'settings.themeDark': '深色',
  'settings.themeSystem': '跟随系统',
  'settings.fontSize': '字号',
  'settings.fontSizeHint': '对话正文的大小',
  'settings.fontSm': '小',
  'settings.fontMd': '中',
  'settings.fontLg': '大',
  'settings.sendKey': '发送方式',
  'settings.sendKeyHintEnter': 'Shift+Enter 换行',
  'settings.sendKeyHintMod': 'Enter 换行',
  'settings.language': '语言',
  'settings.languageHint': '只改界面 —— 模型仍然用你提问的语言回答',
  'settings.instructions': '自定义指令',
  'settings.instructionsHint':
    '每一轮对话都会带上这段话，比如「回答用简体中文，先给结论再解释」「我是前端工程师，代码用 TypeScript」。',
  'settings.instructionsPlaceholder': '留空就是不加',
  'settings.instructionsAria': '自定义指令',
  'settings.instructionsSavedHint': '离开输入框时自动保存',
  'settings.instructionsSaved': '自定义指令已保存，下一条消息起生效',
  'settings.instructionsCleared': '自定义指令已清空',
  'settings.data': '数据',
  'settings.dataHint':
    '聊天记录只保存在这个浏览器里（IndexedDB）。发出的消息会经过服务器交给模型生成回答，服务器不保存聊天内容，只记每次请求的时间、模型、token 数和耗时，用于排查故障。换设备或清理浏览器数据之前，先导出一份备份。',
  'settings.storageUsage': '{n} 段会话 · 已用 {used}',
  'settings.storageQuota': '（上限约 {quota}）',
  'settings.persistOn': '持久存储已开启：浏览器清理空间时不会删除这里的会话。',
  'settings.persistOff': '未开启持久存储：磁盘空间紧张时，浏览器可能自动清理这里的数据。',
  'settings.persistUnknown': '这个浏览器不报告存储状态。',
  'settings.requestPersist': '申请持久存储',
  'settings.persistOk': '已开启持久存储：浏览器清理空间时不会动这里的会话',
  'settings.persistFail': '浏览器没有批准（常用一段时间、或把站点加入书签 / 安装为应用后再试）',
  'settings.exportReasoning': '导出时带上思考过程',
  'settings.exportReasoningHint': '单段会话导出为 Markdown 时，把模型的思考过程放进可折叠块',
  'settings.exportAll': '导出全部（JSON）',
  'settings.import': '从备份导入',
  'settings.clearAll': '清空全部会话',
  'settings.clearConfirm': '再点一次，确认清空',
  'settings.shortcuts': '快捷键',
  'settings.exported': '已导出 {n} 段会话',
  'settings.imported': '导入完成：{parts}',
  'settings.importAdded': '新增 {n} 段',
  'settings.importUpdated': '更新 {n} 段',
  'settings.importSame': '{n} 段已是最新',
  'settings.importSkipped': '{n} 条格式不对跳过了',
  'settings.importFailed': '导入失败：{msg}',
  'settings.cleared': '本地会话已全部清空',

  'shortcut.search': '搜索会话',
  'shortcut.newChat': '新对话',
  'shortcut.sidebar': '收起 / 展开侧边栏',
  'shortcut.settings': '设置与数据',
  'shortcut.composer': '跳到输入框',
  'shortcut.stop': '停止生成',

  'code.copy': '复制代码',
  'copy.menu': '复制选项',
  'copy.asMarkdown': '复制为 Markdown',

  'api.stopped': '已停止',
  'api.concurrency': '上游同时只接一个请求（服务商最大并行数 1），这次被挤掉了 —— 得等前一个跑完。',
  'api.token': '人机校验没通过，刷新页面再试一次。',
  'api.unauthorized':
    '接口密钥没带或者不对（上游回了 401）。走代理时密钥由代理注入；直连的话要配 VITE_API_KEY 再重新构建。',
  'api.forbiddenPath': '这个地址代理不转发（403）—— 代理只放行 /v1/chat/completions、/v1/models、/health。',
  'api.unreachable':
    '连不上上游 —— 代理到源站这一段没通。源站在境内，直连需要能通到它的网络（境外可能需要 VPN），或者换一个代理。',
  'api.forbiddenOrigin': '上游拒绝了这个请求（403）。源站在境内，从境外访问可能被限 —— 试试 VPN，或者走代理。',
  'api.notFound': '上游没有这个地址（404）—— 代理地址或者路径不对。',
  'api.server': '上游自己出问题了（HTTP {status}）—— 过一会儿再试。',
  'api.stream': '上游在流里报了一个错。',
  'api.http': '上游回了 HTTP {status}',
  'api.connectionProxy': '连不上代理 · 确认代理还在运行（代理自己报连不上上游时，提示会写得更细）',
  'api.connectionDirect':
    '连不上源站 · 源站在境内，直连需要能通到它的网络（境外可能需要 VPN）；也可以把 VITE_PROXY_URL 指向一个代理地址。',
  'api.noBody': '响应没有 body —— 多半是中间层把流缓冲掉了',

  'chat.queueExhausted':
    '{base}（已经自动排了 {n} 次还是没轮到，不会再自动重试了 —— 过一会儿自己再发一次，或者点「重新生成」。）',
  'chat.toolsUnsupported': '上游这次不接工具调用 —— 这次没用上工具。',

  'storage.saveFailed': '本地存储写入失败：{msg}',
  'storage.unsupported': '这个浏览器不支持 IndexedDB',
  'storage.open': 'IndexedDB 打不开',
  'storage.blocked': 'IndexedDB 被另一个标签页占着',
  'storage.aborted': '写入被中止',
  'storage.write': '写入失败',
  'storage.read': '读取失败',
  'storage.readHistory': '读不了本地历史：{msg}。这次的会话不会被保存。',
  'attach.tooLarge': '{name} 太大（{mb}MB），读不了',
  'export.badJson': '不是有效的 JSON 文件',
  'export.noConversations': '文件里没有会话列表（不是本应用导出的备份？）',
  'export.you': '我',
  'export.assistant': '助手',
  'export.attachments': '附件',
  'export.reasoning': '思考过程',
  'export.error': '出错',
  'export.empty': '空',
  'export.createdAt': '创建于 {at}',
  'export.updatedAt': '最后更新 {at}',
  'export.backupFileName': 'free-chat-备份-{stamp}.json',
  'export.untitledFile': '未命名会话',
}

const DICTS: Record<Lang, Record<Key, string>> = { en, zh }

/** 当前语言 —— 普通函数（toast、报错）读这个，由 main.tsx 订阅 store 同步 */
let current: Lang = 'en'

export function getLang(): Lang {
  return current
}

/** 切换语言：顺手把 <html lang> 和文档标题对齐 */
export function setLang(next: Lang): void {
  current = next === 'zh' ? 'zh' : 'en'
  if (typeof document !== 'undefined') document.documentElement.lang = current === 'zh' ? 'zh-CN' : 'en'
}

export type Vars = Record<string, string | number>

function fill(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in vars ? String(vars[name]) : whole,
  )

}

/** 绑定一种语言，返回翻译函数 */
export function makeT(lang: Lang): (key: Key, vars?: Vars) => string {
  const dict = DICTS[lang === 'zh' ? 'zh' : 'en']
  return (key, vars) => fill(dict[key] ?? DICTS.en[key] ?? String(key), vars)
}

/** 非 React 环境用：按当前语言翻一句 */
export function tr(key: Key, vars?: Vars): string {
  return makeT(current)(key, vars)
}
