const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/chunks/kit-message.PFnQYqb9.js","assets/chunks/framework.BR7KCR51.js","assets/chunks/theme.BNsZy1wC.js","assets/chunks/index.CMAjuJnl.js","assets/chunks/style.Chvclxy9.js","assets/chunks/details-custom.VEaQvZF4.js","assets/chunks/details.CJsBMyzi.js","assets/chunks/empty-duration.4R1ltzpR.js","assets/chunks/selection-events.Dak9qzlt.js","assets/chunks/duration-format.BKlwyQ1z.js","assets/chunks/axis.ZNSz0wh5.js","assets/chunks/range-selection.BNDMbnG1.js","assets/chunks/labels-custom.bzqvmJDx.js","assets/chunks/labels-default.DSIMO9at.js","assets/chunks/basic.DnY4UWF8.js"])))=>i.map(i=>d[i]);
import{aD as p,bQ as d,aZ as x,aL as I,w,I as g,bL as h,bB as c,L as s,bk as n,bJ as r,H as k,x as t,J as i,b7 as E,aU as j}from"./chunks/framework.BR7KCR51.js";import{L as C,N as y}from"./chunks/index.CVhvnatq.js";const S=`<template>
  <div class="trace-kit-demo">
    <div class="trace-kit-demo__controls">
      <button type="button" :disabled="isProcessing" @click="sendExample">发送示例问题</button>
      <button type="button" :disabled="isProcessing" @click="handleSubmit('模拟请求失败')">模拟请求失败</button>
      <button type="button" :disabled="!isProcessing" @click="abortRequest">取消请求</button>
      <button type="button" :disabled="isProcessing" @click="resetConversation">重置会话</button>
      <span aria-live="polite">{{ statusText }} · {{ items.length }} 条轨迹</span>
    </div>

    <div class="trace-kit-demo__tabs" role="tablist" aria-label="性能诊断内容">
      <button
        id="trace-kit-chat-tab"
        type="button"
        role="tab"
        :aria-selected="activePanel === 'chat'"
        :tabindex="activePanel === 'chat' ? 0 : -1"
        aria-controls="trace-kit-chat-panel"
        @click="selectPanel('chat')"
        @keydown="handleTabKeydown"
      >
        对话
      </button>
      <button
        id="trace-kit-trace-tab"
        type="button"
        role="tab"
        :aria-selected="activePanel === 'trace'"
        :tabindex="activePanel === 'trace' ? 0 : -1"
        aria-controls="trace-kit-trace-panel"
        @click="selectPanel('trace')"
        @keydown="handleTabKeydown"
      >
        运行轨迹
      </button>
    </div>

    <p v-if="errorMessage" class="trace-kit-demo__hint" role="alert">{{ errorMessage }}</p>
    <div class="trace-kit-demo__composer">
      <tr-sender
        v-model="inputMessage"
        :loading="isProcessing"
        :placeholder="isProcessing ? '正在分析性能问题...' : '描述接口耗时、数据库负载或最近的变更'"
        :clearable="true"
        @submit="handleSubmit"
        @cancel="abortRequest"
      />
    </div>
    <section
      id="trace-kit-chat-panel"
      v-show="activePanel === 'chat'"
      class="trace-kit-demo__panel trace-kit-demo__chat"
      role="tabpanel"
      aria-labelledby="trace-kit-chat-tab"
      :aria-hidden="activePanel !== 'chat'"
    >
      <div class="trace-kit-demo__chat-scroll">
        <tr-bubble-list :messages="messages" :role-configs="roles" />
      </div>
    </section>

    <section
      id="trace-kit-trace-panel"
      v-show="activePanel === 'trace'"
      class="trace-kit-demo__panel trace-kit-demo__trace-panel"
      role="tabpanel"
      aria-labelledby="trace-kit-trace-tab"
      :aria-hidden="activePanel !== 'trace'"
    >
      <div class="trace-kit-demo__trace-scroll">
        <p v-if="items.length" class="trace-kit-demo__timeline-note">
          时间轴收起空闲间隔，详情和范围选择使用实际时间。
        </p>
        <div ref="container" class="trace-kit-demo__trace" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { TrBubbleList, TrSender, type BubbleRoleConfig } from '@opentiny/tiny-robot'
import { IconAi, IconUser } from '@opentiny/tiny-robot-svgs'
import {
  createCompletionTraceCollector,
  toolPlugin,
  type ChatCompletion,
  type MessageRequestBody,
  useMessage,
} from '@opentiny/tiny-robot-kit'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import { computed, h, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { createStreamingTraceView } from './streaming-trace'
import '@opentiny/tiny-robot/vanilla/style.css'

const exampleQuestion = '订单查询接口的 P95 从 200ms 升到了 1.8s，数据库查询约 1.4s，连接池使用率 95%。应该先查哪里？'
const inputMessage = ref(exampleQuestion)
const container = ref<HTMLElement>()
const items = shallowRef<readonly TrajectoryItem[]>([])
const errorMessage = ref('')
const activePanel = ref<'chat' | 'trace'>('chat')
let trace: TrajectoryInstance | undefined
let requestCount = 0

const roles: Record<string, BubbleRoleConfig> = {
  assistant: { placement: 'start', avatar: h(IconAi, { style: { fontSize: '28px' } }) },
  user: { placement: 'end', avatar: h(IconUser, { style: { fontSize: '28px' } }) },
}

const initialAssistantMessage = {
  role: 'assistant' as const,
  content: '你好，我是性能诊断助手。请提供接口耗时、数据库负载和最近的变更，我会帮你梳理排查顺序。',
}
const initialTraceItem: TrajectoryItem = {
  id: 'initial-assistant-message',
  type: 'analysis',
  label: '助手',
  message: initialAssistantMessage.content,
  startTime: Date.now(),
  endTime: Date.now(),
  details: { source: 'assistant', preview: initialAssistantMessage.content, timing: { totalMs: 0 } },
  meta: { traceKind: 'input', role: 'assistant', source: 'initial-message' },
}
items.value = [initialTraceItem]

const traceCollector = createCompletionTraceCollector()
const streamingTrace = createStreamingTraceView([initialTraceItem.startTime], [initialTraceItem])

async function* mockResponseProvider(
  requestBody: MessageRequestBody,
  abortSignal: AbortSignal,
): AsyncGenerator<ChatCompletion> {
  const lastMessage = requestBody.messages.at(-1)
  const question = String(lastMessage?.content ?? '你的问题')
  const isToolResult = lastMessage?.role === 'tool'
  const id = \`trace-demo-\${++requestCount}\`
  const created = 1_791_590_400
  const isExampleQuestion = question === exampleQuestion
  const reasoning = isToolResult
    ? [
        '监控工具已返回接口、数据库和连接池指标，我会结合三项数据判断主要瓶颈。',
        '数据库耗时占主要比例，同时需要排除连接池等待放大的影响。',
      ]
    : isExampleQuestion
      ? [
          '数据库查询耗时约 1.4s，优先检查数据库侧是否存在慢查询或连接等待。',
          '连接池使用率已达 95%，还需结合连接等待时间和长事务判断瓶颈，不能仅凭使用率确定原因。',
        ]
      : [\`已收到问题：\${question}。\`, '需要先确认影响范围、关键性能指标和最近变更，再确定排查优先级。']
  const reply = isToolResult
    ? [
        '结合刚才的监控结果，建议先排查数据库侧，重点区分 SQL 执行慢和获取连接等待。\\n\\n',
        '当前接口 P95 为 1.8s，其中数据库查询约 1.4s，连接池使用率达到 95%。建议先查看慢查询和执行计划，再核对连接等待、长事务及最近发布记录。',
      ]
    : isExampleQuestion
      ? [
          '建议先排查数据库侧，重点区分 SQL 执行慢和获取连接等待。\\n\\n',
          '1. 查看慢查询与执行计划，检查全表扫描和索引命中情况。\\n2. 检查连接等待时间、长事务以及连接是否及时释放。\\n3. 对照最近发布记录核对 SQL 变更，修复后复测接口 P95。\\n\\n先定位瓶颈，再评估连接池容量是否需要调整。',
        ]
      : [
          '为了给出更具体的排查建议，请补充以下信息：\\n\\n',
          '1. 受影响的接口、异常开始时间和影响范围。\\n2. 接口 P95、错误率、数据库耗时和连接池使用率。\\n3. 最近是否有发布、配置调整或流量变化。\\n\\n有了这些数据，就可以进一步缩小排查范围。',
        ]
  const deltas = isToolResult
    ? [
        { role: 'assistant', reasoning_content: reasoning[0] },
        { reasoning_content: reasoning[1] },
        { content: reply[0] },
        { content: reply[1] },
      ]
    : [
        { role: 'assistant', reasoning_content: reasoning[0] },
        { reasoning_content: reasoning[1] },
        {
          tool_calls: [
            {
              index: 0,
              id: \`metrics-call-\${requestCount}\`,
              type: 'function',
              function: {
                name: 'query_observability',
                arguments: JSON.stringify({ service: 'order-query', window: 'last_15m' }),
              },
            },
          ],
        },
      ]

  for (const [index, delta] of deltas.entries()) {
    await waitForChunk(abortSignal)
    if (question === '模拟请求失败' && index === 1) throw new Error('模拟服务不可用，请重新发送问题。')
    yield {
      id,
      object: 'chat.completion.chunk',
      created,
      model: 'trace-demo-model',
      system_fingerprint: null,
      choices: [
        {
          index: 0,
          message: undefined,
          delta,
          finish_reason: index === deltas.length - 1 ? (isToolResult ? 'stop' : 'tool_calls') : null,
          logprobs: null,
        },
      ],
      // 模拟服务返回的用量；Kit 会将其归一化为 details.usage。
      ...(index === deltas.length - 1
        ? { usage: { prompt_tokens: 128, completion_tokens: 192, total_tokens: 320 } }
        : {}),
    }
  }
}

// 将 AbortSignal 传给异步任务，取消和卸载时立即清理计时器。
function waitForChunk(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const abort = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, 450)
    signal.addEventListener('abort', abort, { once: true })
  })
}

const { messages, isProcessing, requestState, sendMessage, abortRequest, dispose } = useMessage({
  autoDispose: false,
  responseProvider: mockResponseProvider,
  trace: {
    record(event) {
      // 先更新阶段，再交给 Kit 采集器，订阅回调即可同时读取最新内容与请求指标。
      streamingTrace.record(event)
      traceCollector.record(event)
    },
  },
  plugins: [
    {
      name: 'trace-demo',
      onBeforeRequest: ({ requestBody }) => {
        requestBody.model = 'trace-demo-model'
      },
    },
    toolPlugin({
      persistPausedTurn: false,
      getTools: () => [
        {
          type: 'function',
          function: {
            name: 'query_observability',
            description: '查询接口、数据库和连接池的近期性能指标',
            parameters: {
              type: 'object',
              properties: {
                service: { type: 'string' },
                window: { type: 'string' },
              },
              required: ['service', 'window'],
            },
          },
        },
      ],
      callTool: async (call, { abortSignal }) => {
        await waitForChunk(abortSignal)
        const input = JSON.parse(call.function.arguments) as { service: string; window: string }
        if (input.service !== 'order-query') throw new Error('暂不支持该服务的监控查询')
        return 'service=order-query; window=last_15m; p95=1.8s; database=1.4s; connection_pool=95%'
      },
      toolCallFailedContent: '监控查询失败',
      toolCallCancelledContent: '监控查询已取消',
    }),
  ],
  initialMessages: [initialAssistantMessage],
})

const statusText = computed(() => {
  const labels: Record<string, string> = {
    idle: '等待发送',
    processing: '生成中',
    completed: '已完成',
    aborted: '已取消',
    error: '请求失败',
  }
  return labels[requestState.value] ?? requestState.value
})

const unsubscribeTrace = traceCollector.subscribe((snapshot) => {
  items.value = toTraceItems(snapshot)
  trace?.setItems(items.value)
})

function isToolResult(item: import('@opentiny/tiny-robot-kit').TraceItem): boolean {
  return item.meta?.traceKind === 'toolResult' && item.details?.source === 'tool_result'
}

function toolExecutionId(item: import('@opentiny/tiny-robot-kit').TraceItem): string {
  return \`tool-execution:\${JSON.stringify([item.meta?.traceRequestId, item.meta?.toolCallId])}\`
}

function toToolItems(snapshot: readonly import('@opentiny/tiny-robot-kit').TraceItem[]): TrajectoryItem[] {
  const completedTools = new Set(snapshot.filter(isToolResult).map(toolExecutionId))
  return snapshot.flatMap((item) => {
    const isCall = item.meta?.traceKind === 'toolCall' && item.details?.source === 'tool'
    const isResult = isToolResult(item)
    if (!isCall && !isResult) return []
    const id = toolExecutionId(item)
    if (isCall && completedTools.has(id)) return []
    const tool = item.details?.tool
    const output = item.details?.output ?? (typeof tool === 'object' && tool ? tool.output : undefined)
    const outputText = typeof output === 'string' ? output : ''
    const metrics = outputText.match(/p95=([^;]+);\\s*database=([^;]+);\\s*connection_pool=([^;]+)/iu)
    const message = isResult
      ? metrics
        ? \`监控结果：P95 \${metrics[1]}，数据库查询 \${metrics[2]}，连接池使用率 \${metrics[3]}\`
        : \`查询监控指标：\${outputText || '已返回接口性能数据'}\`
      : '查询 order-query 近 15 分钟性能指标'
    return [{ ...item, id, type: 'tool_execution', label: '工具', message }]
  })
}

function timeValue(value: TrajectoryItem['startTime']): number {
  if (typeof value === 'number') return value
  if (value instanceof Date) return value.getTime()
  return Date.parse(value)
}

function toTraceItems(snapshot: readonly import('@opentiny/tiny-robot-kit').TraceItem[]): TrajectoryItem[] {
  return [...streamingTrace.getItems(snapshot), ...toToolItems(snapshot)].sort(
    (left, right) => timeValue(left.startTime) - timeValue(right.startTime),
  )
}

async function handleSubmit(content: string): Promise<void> {
  const text = content.trim()
  if (!text || isProcessing.value) return
  errorMessage.value = ''
  inputMessage.value = ''
  try {
    streamingTrace.recordUserSubmitted(Date.now())
    await sendMessage(text)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error)
  }
}

function sendExample(): void {
  void handleSubmit(exampleQuestion)
}

function resetConversation(): void {
  if (isProcessing.value) return
  traceCollector.reset()
  streamingTrace.reset()
  messages.value = [{ ...initialAssistantMessage }]
  items.value = [initialTraceItem]
  errorMessage.value = ''
  inputMessage.value = exampleQuestion
  trace?.clearSelection()
  trace?.clearRangeSelection()
  trace?.setItems(items.value)
}

async function selectPanel(panel: 'chat' | 'trace'): Promise<void> {
  activePanel.value = panel
  if (panel === 'trace') {
    await nextTick()
    trace?.setItems(items.value)
  }
}

function handleTabKeydown(event: KeyboardEvent): void {
  const key = event.key
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return
  event.preventDefault()
  const panels = ['chat', 'trace'] as const
  const currentTab = (event.currentTarget as HTMLElement).id.endsWith('-trace-tab') ? 'trace' : 'chat'
  const currentIndex = panels.indexOf(currentTab)
  const nextIndex =
    key === 'Home'
      ? 0
      : key === 'End'
        ? panels.length - 1
        : (currentIndex + (key === 'ArrowRight' ? 1 : -1) + panels.length) % panels.length
  const nextPanel = panels[nextIndex]
  void selectPanel(nextPanel).then(() => {
    document.getElementById(\`trace-kit-\${nextPanel}-tab\`)?.focus()
  })
}

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    items: items.value,
    labels: {
      model: { color: '#bbf7d0', textColor: '#16a34a' },
      tool_execution: { color: '#ffedd5', textColor: '#c2410c' },
    },
    durationFormat: 'compact',
    messages: { empty: '暂无 Kit 运行轨迹' },
  })
})

onBeforeUnmount(() => {
  unsubscribeTrace()
  dispose()
  trace?.destroy()
  traceCollector.reset()
})
<\/script>

<style scoped>
.trace-kit-demo {
  width: 100%;
}

.trace-kit-demo__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-kit-demo__controls button {
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.trace-kit-demo__controls button:disabled {
  cursor: default;
  opacity: 0.6;
}

.trace-kit-demo__chat {
  display: flex;
  flex-direction: column;
}

.trace-kit-demo__composer {
  margin-bottom: 10px;
}

.trace-kit-demo__tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.trace-kit-demo__tabs button {
  padding: 7px 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  font: inherit;
}

.trace-kit-demo__tabs button[aria-selected='true'] {
  border-bottom-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.trace-kit-demo__panel {
  height: 520px;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
}

.trace-kit-demo__chat-scroll {
  min-height: 0;
  height: 100%;
  overflow: auto;
  padding: 8px 0;
}

.trace-kit-demo__trace {
  width: 100%;
  height: auto;
  min-height: 0;
  flex: 1 1 auto;
  overflow: hidden;
  background: var(--vp-c-bg);
}

.trace-kit-demo__trace-panel {
  overflow: hidden;
}

.trace-kit-demo__trace-scroll {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* The demo panel owns scrolling so every trajectory row remains reachable. */
.trace-kit-demo__trace-scroll :deep(.tr-trajectory) {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__content),
.trace-kit-demo__trace-scroll :deep(.tr-trajectory__main),
.trace-kit-demo__trace-scroll :deep(.tr-trajectory__list) {
  height: auto;
  min-height: 0;
  overflow: hidden;
  overscroll-behavior: auto;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__content) {
  flex: 1 1 auto;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__content:not(.has-details)) {
  display: flex;
  flex-direction: column;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__main) {
  flex: 1 1 auto;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__list) {
  flex: 1 1 auto;
  overflow: auto;
  overscroll-behavior: contain;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__content.has-details) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
  grid-template-rows: auto minmax(0, 1fr);
  height: auto;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__content.has-details > .tr-trajectory__main) {
  display: contents;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__content.has-details > .tr-trajectory__main > .tr-trajectory__axis) {
  grid-column: 1 / -1;
  grid-row: 1;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__content.has-details > .tr-trajectory__main > .tr-trajectory__list) {
  grid-column: 1;
  grid-row: 2;
  overflow: auto;
}

.trace-kit-demo__trace-scroll :deep(.tr-trajectory__details) {
  grid-column: 2;
  grid-row: 2;
  width: auto;
  border-left: 1px solid var(--tr-trajectory-border);
}

@media (max-width: 720px) {
  .trace-kit-demo__trace-scroll :deep(.tr-trajectory__content.has-details) {
    display: flex;
    flex-direction: column;
    overflow: auto;
  }

  .trace-kit-demo__trace-scroll :deep(.tr-trajectory__content.has-details > .tr-trajectory__main) {
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
  }

  .trace-kit-demo__trace-scroll
    :deep(.tr-trajectory__content.has-details > .tr-trajectory__main > .tr-trajectory__list) {
    flex: 0 0 auto;
    height: auto;
    overflow: visible;
  }

  .trace-kit-demo__trace-scroll :deep(.tr-trajectory__details) {
    flex: 0 0 auto;
    height: auto;
    max-height: 360px;
    border-top: 1px solid var(--tr-trajectory-border);
    border-left: 0;
  }
}

.trace-kit-demo__timeline-note {
  flex: 0 0 auto;
  margin: 0;
  padding: 8px 12px 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
}

.trace-kit-demo__hint {
  display: flex;
  gap: 8px;
  margin: 10px 0 0;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
}
</style>
`,q=`<template>
  <div class="trace-custom-details-demo">
    <p class="trace-custom-details-demo__hint">选中不同记录，右侧详情会按业务字段展示。</p>
    <div ref="container" class="trace-custom-details-demo__trace" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  {
    id: 'order-request',
    type: 'info',
    label: '请求',
    message: '订单查询接口 P95 升高',
    startTime: 0,
    endTime: 820,
    details: { status: 'success', source: 'order-query', model: 'trace-demo-model' },
  },
  {
    id: 'database-check',
    type: 'warning',
    label: '排查',
    message: '检查数据库查询和连接池指标',
    startTime: 820,
    endTime: 1960,
    details: { status: 'running', source: 'observability', model: 'trace-demo-model' },
  },
  {
    id: 'recommendation',
    type: 'success',
    label: '建议',
    message: '优先检查慢查询与执行计划',
    startTime: 1960,
    endTime: 2580,
    details: { status: 'success', source: 'assistant', model: 'trace-demo-model' },
  },
]

function appendField(document: Document, parent: HTMLElement, label: string, value: string): void {
  const row = document.createElement('div')
  row.className = 'trace-custom-details-demo__field'
  const name = document.createElement('dt')
  name.className = 'trace-custom-details-demo__label'
  name.textContent = label
  const content = document.createElement('dd')
  content.className = 'trace-custom-details-demo__content'
  const valueElement = document.createElement('span')
  valueElement.className = 'trace-custom-details-demo__value'
  valueElement.textContent = value
  content.append(valueElement)
  row.append(name, content)
  parent.append(row)
}

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    items,
    selectedId: 'order-request',
    renderDetails: ({ document, item }) => {
      const body = document.createElement('dl')
      body.className = 'trace-custom-details-demo__fields'
      appendField(document, body, '记录', String(item.label ?? item.type))
      appendField(document, body, '状态', String(item.details?.status ?? '未知'))
      appendField(document, body, '数据源', String(item.details?.source ?? '未指定'))
      appendField(
        document,
        body,
        '处理建议',
        item.id === 'recommendation' ? '核对慢查询与索引命中情况' : '继续采集相关指标',
      )
      return body
    },
  })
})

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-custom-details-demo__hint {
  margin: 0 0 10px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-custom-details-demo__trace {
  min-height: 280px;
}

:global(.trace-custom-details-demo__fields) {
  margin: 0;
}

:global(.trace-custom-details-demo__field) {
  display: grid;
  grid-template-columns: 94px minmax(0, 1fr);
  gap: 12px;
  min-width: 0;
  padding: 3px 0;
}

:global(.trace-custom-details-demo__label) {
  margin: 0;
  color: var(--tr-trajectory-muted, #64748b);
  font-size: 12px;
  font-weight: 400;
}

:global(.trace-custom-details-demo__content) {
  min-width: 0;
  margin: 0;
  color: var(--tr-trajectory-text, #191919);
  overflow-wrap: anywhere;
}

:global(.trace-custom-details-demo__value) {
  display: block;
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
`,R=`<template>
  <div class="trace-details-demo">
    <p class="trace-details-demo__hint">默认选中请求记录，点击时间轴或列表可以查看 details。</p>
    <div ref="container" class="trace-details-demo__trace" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  {
    id: 'order-request',
    type: 'info',
    label: '请求',
    message: '读取订单状态和物流信息',
    startTime: 0,
    endTime: 680,
    details: {
      status: 'success',
      source: '订单助手',
      model: 'DeepSeek-V3',
      request: { orderId: 'TR-1001', action: '查询物流状态' },
      usage: { inputTokens: 86, outputTokens: 24, totalTokens: 110 },
      timing: { totalMs: 680, ttftMs: 210, generationMs: 470 },
    },
    meta: { requestId: 'request-1001', traceId: 'trace-order-1001' },
  },
  {
    id: 'order-result',
    type: 'success',
    label: '结果',
    message: '订单 TR-1001 已发货，包裹正在运输中',
    startTime: 680,
    endTime: 1200,
    details: {
      status: 'success',
      preview: '订单 TR-1001 已发货，包裹正在运输中。',
      output: { orderId: 'TR-1001', status: 'shipped' },
    },
    meta: { requestId: 'request-1001', source: 'order-service' },
  },
]

onMounted(() => {
  trace = createTrace({ container: container.value!, items, selectedId: 'order-request' })
})

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-details-demo__hint {
  margin: 0 0 10px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-details-demo__trace {
  min-height: 220px;
}
</style>
`,P=`<template>
  <div class="trace-empty-demo">
    <div class="trace-empty-demo__controls">
      <button type="button" @click="toggleItems">{{ showItems ? '显示空状态' : '显示记录' }}</button>
      <span>自定义时长：阶段 · 680ms</span>
    </div>
    <div ref="container" class="trace-empty-demo__trace" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
const showItems = ref(true)
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  { id: 'prepare', type: 'info', label: '准备', message: '加载会话上下文', startTime: 0, endTime: 680 },
  { id: 'reply', type: 'success', label: '回复', message: '整理最终答复', startTime: 680, endTime: 1920 },
]

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    items,
    messages: { empty: '当前没有可显示的执行记录' },
    formatDuration: (duration, item) => \`\${item.label ?? item.type} · \${duration}ms\`,
  })
})

function toggleItems(): void {
  showItems.value = !showItems.value
  trace?.setItems(showItems.value ? items : [])
}

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-empty-demo__controls {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-empty-demo__controls button {
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.trace-empty-demo__trace {
  min-height: 180px;
}
</style>
`,M=`<template>
  <div class="trace-selection-demo">
    <div class="trace-selection-demo__controls">
      <button type="button" @click="selectLatest">选中最后一条</button>
      <button type="button" @click="clearSelection">清除选中</button>
      <span aria-live="polite">{{ eventText }}</span>
    </div>
    <div ref="container" class="trace-selection-demo__trace" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
const eventText = ref('当前选中：模型请求')
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  {
    id: 'request',
    type: 'info',
    label: '请求',
    message: '读取用户问题和会话上下文',
    startTime: 0,
    endTime: 680,
  },
  {
    id: 'response',
    type: 'success',
    label: '回复',
    message: '生成回答并写入消息列表',
    startTime: 680,
    endTime: 1920,
  },
]

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    items,
    selectedId: 'request',
    onEvent: (event) => {
      if (event.type === 'select') eventText.value = event.item ? \`当前选中：\${event.item.label}\` : '当前没有选中项'
    },
  })
})

function selectLatest(): void {
  trace?.select(items[items.length - 1].id)
}

function clearSelection(): void {
  trace?.clearSelection()
}

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-selection-demo__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-selection-demo__controls button {
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.trace-selection-demo__trace {
  min-height: 180px;
}
</style>
`,Z=`<template>
  <div class="trace-duration-demo">
    <label class="trace-duration-demo__control">
      <span>时长格式</span>
      <select v-model="durationFormat" aria-label="选择时长格式" @change="updateDurationFormat">
        <option value="compact">compact：紧凑格式</option>
        <option value="clock">clock：时钟格式</option>
        <option value="none">none：隐藏时长</option>
      </select>
    </label>
    <div ref="container" class="trace-duration-demo__content" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  createTrace,
  type TrajectoryDurationFormat,
  type TrajectoryInstance,
  type TrajectoryItem,
} from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
const durationFormat = ref<TrajectoryDurationFormat>('compact')
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  { id: 'fast', type: 'info', label: '短任务', message: '快速完成参数校验', startTime: 0, endTime: 420 },
  { id: 'normal', type: 'success', label: '普通任务', message: '加载上下文并准备请求', startTime: 420, endTime: 1620 },
  { id: 'long', type: 'analysis', label: '长任务', message: '执行长耗时数据分析', startTime: 1620, endTime: 66620 },
]

onMounted(() => {
  trace = createTrace({ container: container.value!, durationFormat: durationFormat.value, items })
})

function updateDurationFormat(): void {
  trace?.updateOptions({ durationFormat: durationFormat.value })
}

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-duration-demo {
  width: 100%;
}

.trace-duration-demo__control {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.trace-duration-demo__control select {
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
}

.trace-duration-demo__content {
  width: 100%;
}
</style>
`,L=`<template>
  <div class="trace-axis-demo">
    <p class="trace-axis-demo__hint">时间轴显示完整流程范围；并行工具作为独立区段叠加在主请求中，列表保留每条记录。</p>
    <div ref="container" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  { id: 'prepare', type: 'info', label: '准备', message: '加载上下文', startTime: 0, endTime: 800 },
  { id: 'request', type: 'analysis', label: '请求', message: '模型推理与生成', startTime: 800, endTime: 3_400 },
  { id: 'tool', type: 'warning', label: '工具', message: '并行检索订单信息', startTime: 1_500, endTime: 2_600 },
  { id: 'reply', type: 'success', label: '回复', message: '整理最终答复', startTime: 3_400, endTime: 4_000 },
]

onMounted(() => {
  trace = createTrace({ container: container.value!, items })
})
onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-axis-demo__hint {
  margin: 12px 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
}
</style>
`,W=`<template>
  <div class="trace-range-demo">
    <p class="trace-range-demo__hint">
      点击时间轴轨道下方的背景区域创建默认范围，或在时间轴区域按住并拖拽选择自定义范围。
    </p>
    <div ref="container" class="trace-range-demo__content" />
    <div class="trace-range-demo__status" role="status" aria-live="polite">
      {{ rangeText }}
    </div>
    <button type="button" :disabled="selectedRange === null" @click="clearRange">清除时间范围</button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  createTrace,
  type TrajectoryEvent,
  type TrajectoryInstance,
  type TrajectoryItem,
  type TrajectoryRangeSelection,
} from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
const selectedRange = ref<TrajectoryRangeSelection | null>(null)
const rangeText = ref('尚未选择时间范围')
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  { id: 'prepare', type: 'info', label: '准备', message: '准备执行环境', startTime: 0, endTime: 1_000 },
  { id: 'request', type: 'success', label: '请求', message: '发送模型请求', startTime: 1_000, endTime: 2_600 },
  { id: 'tool', type: 'analysis', label: '工具', message: '执行工具调用', startTime: 2_600, endTime: 4_200 },
  { id: 'complete', type: 'success', label: '完成', message: '整理最终结果', startTime: 4_200, endTime: 5_200 },
]

function formatRange(range: TrajectoryRangeSelection): string {
  return \`已选择时间范围：\${Math.round(range.startTime)}ms - \${Math.round(range.endTime)}ms\`
}

function handleEvent(event: TrajectoryEvent): void {
  if (event.type !== 'rangeSelect') return
  selectedRange.value = event.range
  rangeText.value = event.range ? formatRange(event.range) : '尚未选择时间范围'
}

function clearRange(): void {
  trace?.clearRangeSelection()
}

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    items,
    onEvent: handleEvent,
  })
})

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-range-demo {
  width: 100%;
}

.trace-range-demo__hint,
.trace-range-demo__status {
  margin: 0 0 12px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

.trace-range-demo__content {
  width: 100%;
}

.trace-range-demo button {
  padding: 6px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  cursor: pointer;
}

.trace-range-demo button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
`,X=`<template><div ref="container" class="trace-labels-vue-demo" /></template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
let trace: TrajectoryInstance | undefined
const items: TrajectoryItem[] = [
  { id: 'running', type: 'running', message: '自定义渐变标签', startTime: 0, endTime: 1500 },
  { id: 'done', type: 'done', message: '自定义颜色标签', startTime: 1500, endTime: 3000 },
]

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    durationFormat: 'none',
    labels: {
      running: {
        text: '运行中',
        color: 'linear-gradient(90deg, #a5f3fc, #bfdbfe, #ddd6fe)',
        textColor: 'linear-gradient(90deg, #4f46e5, #db2777)',
      },
      done: { text: '完成', color: '#dcfce7', textColor: '#16a34a' },
    },
    items,
  })
})

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-labels-vue-demo {
  width: 100%;
}
</style>
`,V=`<template><div ref="container" class="trace-labels-vue-demo" /></template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
let trace: TrajectoryInstance | undefined
const items: TrajectoryItem[] = [
  { id: 'info', type: 'info', message: '普通信息', startTime: 0, endTime: 1000 },
  { id: 'success', type: 'success', message: '执行成功', startTime: 1000, endTime: 2000 },
  { id: 'warning', type: 'warning', message: '需要注意', startTime: 2000, endTime: 3000 },
  { id: 'error', type: 'error', message: '执行失败', startTime: 3000, endTime: 4000 },
  { id: 'analysis', type: 'analysis', message: '正在分析', startTime: 4000, endTime: 5000 },
]

onMounted(() => {
  trace = createTrace({ container: container.value!, durationFormat: 'none', items })
})

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-labels-vue-demo {
  width: 100%;
}
</style>
`,G=`<template>
  <div ref="container" class="trace-basic-demo" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
let trace: TrajectoryInstance | undefined

const items: TrajectoryItem[] = [
  {
    id: 'prepare',
    type: 'info',
    label: '准备',
    message: '开始准备执行环境',
    startTime: 1_000,
    endTime: 1_420,
  },
  {
    id: 'complete',
    type: 'success',
    label: '完成',
    message: '数据加载完成',
    startTime: 1_420,
    endTime: 2_850,
  },
]

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    items,
  })
})

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-basic-demo {
  width: 100%;
}
</style>
`,J=JSON.parse('{"title":"Trace 轨迹","description":"","frontmatter":{"outline":[1,3]},"headers":[],"relativePath":"components/trace.md","filePath":"components/trace.md"}'),Q={name:"components/trace.md"},Y=Object.assign(Q,{setup(O){const u=E();p(async()=>{u.value=(await d(async()=>{const{default:l}=await import("./chunks/kit-message.PFnQYqb9.js");return{default:l}},__vite__mapDeps([0,1,2,3,4]))).default});const m=E();p(async()=>{m.value=(await d(async()=>{const{default:l}=await import("./chunks/details-custom.VEaQvZF4.js");return{default:l}},__vite__mapDeps([5,4,1]))).default});const B=E();p(async()=>{B.value=(await d(async()=>{const{default:l}=await import("./chunks/details.CJsBMyzi.js");return{default:l}},__vite__mapDeps([6,4,1]))).default});const A=E();p(async()=>{A.value=(await d(async()=>{const{default:l}=await import("./chunks/empty-duration.4R1ltzpR.js");return{default:l}},__vite__mapDeps([7,4,1]))).default});const F=E();p(async()=>{F.value=(await d(async()=>{const{default:l}=await import("./chunks/selection-events.Dak9qzlt.js");return{default:l}},__vite__mapDeps([8,4,1]))).default});const D=E();p(async()=>{D.value=(await d(async()=>{const{default:l}=await import("./chunks/duration-format.BKlwyQ1z.js");return{default:l}},__vite__mapDeps([9,1,4]))).default});const v=E();p(async()=>{v.value=(await d(async()=>{const{default:l}=await import("./chunks/axis.ZNSz0wh5.js");return{default:l}},__vite__mapDeps([10,4,1]))).default});const b=E();p(async()=>{b.value=(await d(async()=>{const{default:l}=await import("./chunks/range-selection.BNDMbnG1.js");return{default:l}},__vite__mapDeps([11,4,1]))).default});const f=E();p(async()=>{f.value=(await d(async()=>{const{default:l}=await import("./chunks/labels-custom.bzqvmJDx.js");return{default:l}},__vite__mapDeps([12,4,1]))).default});const T=E();p(async()=>{T.value=(await d(async()=>{const{default:l}=await import("./chunks/labels-default.DSIMO9at.js");return{default:l}},__vite__mapDeps([13,4,1]))).default});const a=j(!0),_=E();return p(async()=>{_.value=(await d(async()=>{const{default:l}=await import("./chunks/basic.DnY4UWF8.js");return{default:l}},__vite__mapDeps([14,4,1]))).default}),(l,e)=>{const o=x("ClientOnly");return I(),w("div",null,[e[11]||(e[11]=g(`<h1 id="trace-轨迹" tabindex="-1">Trace 轨迹 <a class="header-anchor" href="#trace-轨迹" aria-label="Permalink to &quot;Trace 轨迹&quot;">​</a></h1><p>Trace 是一个与框架无关的单轴轨迹组件，使用原生 DOM 展示按时间排列的执行记录。它适合展示 Agent 执行步骤、任务流程、请求过程和操作日志等内容。</p><p>组件上方是由各条记录颜色组成的时间轴，下方每条记录包含标签、消息和可选的时长。</p><p><a href="#基础用法">立即体验</a></p><h2 id="概览" tabindex="-1">概览 <a class="header-anchor" href="#概览" aria-label="Permalink to &quot;概览&quot;">​</a></h2><h3 id="适用场景" tabindex="-1">适用场景 <a class="header-anchor" href="#适用场景" aria-label="Permalink to &quot;适用场景&quot;">​</a></h3><ul><li>展示 Agent 或任务的执行步骤和耗时。</li><li>展示请求、工具调用、数据处理等按时间排列的过程。</li><li>在原生 HTML 或任意框架宿主中嵌入轻量级轨迹视图。</li></ul><h2 id="安装与引入" tabindex="-1">安装与引入 <a class="header-anchor" href="#安装与引入" aria-label="Permalink to &quot;安装与引入&quot;">​</a></h2><h3 id="npm-esm" tabindex="-1">NPM / ESM <a class="header-anchor" href="#npm-esm" aria-label="Permalink to &quot;NPM / ESM&quot;">​</a></h3><div class="language-bash vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">bash</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">npm</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> install</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> @opentiny/tiny-robot</span></span></code></pre></div><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createTrace } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@opentiny/tiny-robot/vanilla&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@opentiny/tiny-robot/vanilla/style.css&#39;</span></span></code></pre></div><p>Trace 的运行时不依赖 Vue、React 或其他框架。</p><p>下面是一个原生 DOM 初始化示例，在线 Demo 使用 Vue 作为宿主，仅用于文档展示：</p><div class="language-html vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">html</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">div</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> id</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;trace&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;&lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">div</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span></code></pre></div><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> container</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> document.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">querySelector</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">HTMLElement</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;#trace&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">!</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> trace</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  container,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  items: [</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;prepare&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;info&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      message: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Prepare the execution environment&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      startTime: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      endTime: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">420</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  ],</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">window.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">addEventListener</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;pagehide&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">event</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">!</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">event.persisted) trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">destroy</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p>如果初始数据或配置校验失败，<code>createTrace</code> 会同步抛出异常，不会触发 <code>onEvent</code>；请使用 <code>try/catch</code> 处理创建失败。实例创建成功后，<code>setItems</code> 和 <code>updateOptions</code> 的运行期错误会通过 <code>error</code> 事件通知。</p><p>示例中的 <code>id</code> 必须是非空字符串，并且在同一组 <code>items</code> 中保持唯一；数字时间的单位是毫秒，所有记录应使用同一个时间基准，并且每条记录都必须满足 <code>endTime &gt;= startTime</code>。例如 <code>0</code> 到 <code>420</code> 表示从同一基准开始的 420 毫秒区间。</p><h3 id="cdn" tabindex="-1">CDN <a class="header-anchor" href="#cdn" aria-label="Permalink to &quot;CDN&quot;">​</a></h3><div class="language-html vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">html</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">div</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> id</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;trace&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;&lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">div</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">p</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> id</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;trace-event&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;&lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">p</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">script</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> src</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&quot;https://cdn.jsdelivr.net/npm/@opentiny/tiny-robot@VERSION/dist/vanilla/vanilla.global.js&quot;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;&lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">script</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">script</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> trace</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> window.TinyRobotVanilla.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    container: document.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">querySelector</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;#trace&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    items: [</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        id: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;prepare&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;info&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        label: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Prepare&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        message: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Prepare the execution environment&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        startTime: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        endTime: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">420</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    ],</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    onEvent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">event</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (event.type </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">===</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;select&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">        document.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">querySelector</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;#trace-event&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).textContent </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> \`Selected: \${</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">event</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">.</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">itemId</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">}\`</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">      }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">script</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span></code></pre></div><p>将 <code>VERSION</code> 替换为实际发布版本。UMD 脚本提供 <code>window.TinyRobotVanilla.createTrace</code> 和 <code>window.TinyRobotVanilla.createTrajectory</code>。</p><h2 id="用法示例" tabindex="-1">用法示例 <a class="header-anchor" href="#用法示例" aria-label="Permalink to &quot;用法示例&quot;">​</a></h2><h3 id="基础用法" tabindex="-1">基础用法 <a class="header-anchor" href="#基础用法" aria-label="Permalink to &quot;基础用法&quot;">​</a></h3><p>下面的 Demo 展示最小配置和运行效果，源码面板中可以查看完整实现。</p>`,23)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"基础轨迹",description:"使用最小配置渲染两条轨迹记录。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[0]||(e[0]=()=>{a.value=!1}),vueCode:n(G)},k({_:2},[_.value?{name:"vue",fn:r(()=>[s(n(_))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[12]||(e[12]=g(`<p>点击时间轴片段或消息可以查看选中状态；事件监听和程序化选中方式见 <a href="#events">Events</a> 与 <a href="#methods-expose">Methods / Expose</a>。</p><p>数字时间使用毫秒。<code>Date</code> 和 ISO 时间字符串也可以直接传入：</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">{</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  startTime</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Date</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;2026-11-19T10:00:00.000Z&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">),</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  endTime</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;2026-11-19T10:00:01.200Z&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h3 id="标签与颜色" tabindex="-1">标签与颜色 <a class="header-anchor" href="#标签与颜色" aria-label="Permalink to &quot;标签与颜色&quot;">​</a></h3><p><code>type</code> 用于匹配标签类型的默认样式，组件内置 <code>info</code>、<code>model</code>、<code>success</code>、<code>warning</code>、<code>error</code> 和 <code>analysis</code> 类型。</p><h4 id="默认标签颜色" tabindex="-1">默认标签颜色 <a class="header-anchor" href="#默认标签颜色" aria-label="Permalink to &quot;默认标签颜色&quot;">​</a></h4><p>只配置 <code>type</code>、不配置颜色时，组件使用内置的浅色标签和时间轴颜色。</p>`,7)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"默认标签颜色",description:"只配置 type 时，使用组件内置的浅色标签和时间轴颜色。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[1]||(e[1]=()=>{a.value=!1}),vueCode:n(V)},k({_:2},[T.value?{name:"vue",fn:r(()=>[s(n(T))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[13]||(e[13]=t("h4",{id:"自定义标签颜色",tabindex:"-1"},[i("自定义标签颜色 "),t("a",{class:"header-anchor",href:"#自定义标签颜色","aria-label":'Permalink to "自定义标签颜色"'},"​")],-1)),e[14]||(e[14]=t("p",null,[i("可以通过 "),t("code",null,"labels"),i(" 增加新的类型，也可以为单条数据覆盖 "),t("code",null,"color"),i(" 和 "),t("code",null,"textColor"),i("。Demo 的源码面板中可以查看完整配置。")],-1)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"自定义标签颜色",description:"通过 labels 增加自定义类型，并支持渐变背景和渐变文字。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[2]||(e[2]=()=>{a.value=!1}),vueCode:n(X)},k({_:2},[f.value?{name:"vue",fn:r(()=>[s(n(f))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[15]||(e[15]=g(`<h4 id="颜色优先级" tabindex="-1">颜色优先级 <a class="header-anchor" href="#颜色优先级" aria-label="Permalink to &quot;颜色优先级&quot;">​</a></h4><div class="language-text vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">text</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>item.color / item.textColor</span></span>
<span class="line"><span>  &gt; labels[item.type].color / labels[item.type].textColor</span></span>
<span class="line"><span>  &gt; 内置类型颜色</span></span>
<span class="line"><span>  &gt; 未知类型的默认灰色</span></span></code></pre></div><p>颜色值支持普通 CSS 颜色和 CSS 渐变。渐变文字通过 <code>textColor</code> 传入 <code>linear-gradient(...)</code> 即可。</p><h3 id="时间轴与时长" tabindex="-1">时间轴与时长 <a class="header-anchor" href="#时间轴与时长" aria-label="Permalink to &quot;时间轴与时长&quot;">​</a></h3><p>范围选择支持点击和拖拽两种方式。点击时间轴片段之间的空白区域、轨道空白区域或轨道下方的背景区域，会以点击位置为中心创建一个默认时间范围；范围长度会根据当前可见记录数量计算，并限制在时间轴范围内。在时间轴区域按住并拖拽，可以选择自定义时间范围，拖拽方向不影响最终范围的开始和结束时间。</p><p>选区边界线会覆盖时间轴白色区域，选区内的消息和时间轴片段会同步高亮，选区外的消息会置灰。点击时间轴片段会清除范围并切换为单条记录选中，点击消息行不会自动清除范围。</p>`,6)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"时间范围选择",description:"点击时间轴背景创建默认范围，或拖拽选择自定义范围，并查看 rangeSelect 事件。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[3]||(e[3]=()=>{a.value=!1}),vueCode:n(W)},k({_:2},[b.value?{name:"vue",fn:r(()=>[s(n(b))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[16]||(e[16]=g("<p>时间轴范围默认取所有记录的最早开始时间和最晚结束时间，也可以通过 <code>axis.startTime</code> 和 <code>axis.endTime</code> 指定范围。所有记录都绘制在同一条时间轴中，重叠记录会直接覆盖在对应的时间区间内，用颜色表达并行关系；点击重叠区域会在命中的记录之间循环切换，消息列表仍可独立选择每条记录。与轴范围相交的记录会裁剪到轴范围内显示，但消息列表中的时长仍按原始 <code>startTime</code> 和 <code>endTime</code> 计算；完全位于轴范围之外的记录只保留在消息列表中，不显示时间轴片段。拖拽时间轴区域可以选择一个时间范围，选区边界线会覆盖时间轴白色区域，选区内的消息会同步高亮。时间轴只展示颜色轨道，不展示时间刻度文字。</p><p>时间轴默认收起没有记录的空闲间隔，零时长记录会自动作为点标记显示在第一条轨道上，相邻标记之间保留 2px 间距。点标记具有最小可见宽度，因此位置只表示先后顺序。记录的实际时间和时长不变，范围选择返回真实时间；如果选区边界恰好落在收起的间隔处，会包含该间隔。所有可见记录均为零时长时，点标记居中排列，无法拖选时间范围。如需按真实时间比例保留空闲间隔，请设置 <code>axis: { compact: false }</code>。</p><p>当 <code>axis.startTime</code> 和 <code>axis.endTime</code> 相同时，相交记录会以居中的点标记显示。</p><p>固定时间窗口适合放大某个请求阶段或工具调用，时间轴只显示窗口内相交的区段，消息列表仍保留完整记录，记录的原始时长也不会改变。相同的 <code>axis.startTime</code> 和 <code>axis.endTime</code> 可以用于表示某个时间点，但它更适合精确定位事件，不作为常规浏览方式。</p>",4)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"并发任务时间轴",description:"在一条完整时间轴中查看模型请求与并行工具区段，消息列表保留每条记录。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[4]||(e[4]=()=>{a.value=!1}),vueCode:n(L)},k({_:2},[v.value?{name:"vue",fn:r(()=>[s(n(v))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[17]||(e[17]=g('<h4 id="时长格式" tabindex="-1">时长格式 <a class="header-anchor" href="#时长格式" aria-label="Permalink to &quot;时长格式&quot;">​</a></h4><p>可以在下方 Demo 中切换三种时长格式，记录内容保持不变，方便直接比较显示效果：</p><ul><li><code>compact</code>：适合快速扫描，显示 <code>420ms</code>、<code>1.2s</code> 和 <code>1m 5s</code>。</li><li><code>clock</code>：适合需要统一时分秒格式的场景，显示 <code>00:00:00</code>。</li><li><code>none</code>：隐藏右侧时长，消息区域自动占满。</li></ul>',3)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"时长格式",description:"在同一条轨迹中切换 compact、clock 和 none。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[5]||(e[5]=()=>{a.value=!1}),vueCode:n(Z)},k({_:2},[D.value?{name:"vue",fn:r(()=>[s(n(D))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[18]||(e[18]=t("h3",{id:"选中状态与事件",tabindex:"-1"},[i("选中状态与事件 "),t("a",{class:"header-anchor",href:"#选中状态与事件","aria-label":'Permalink to "选中状态与事件"'},"​")],-1)),e[19]||(e[19]=t("p",null,[i("通过 "),t("code",null,"selectedId"),i(" 设置初始选中记录，调用 "),t("code",null,"select()"),i(" 和 "),t("code",null,"clearSelection()"),i(" 可以程序化切换选中状态；"),t("code",null,"onEvent"),i(" 用于监听记录选中、时间范围选中、更新和错误事件。")],-1)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"选中状态与事件",description:"通过 selectedId 设置初始选中，并使用 select、clearSelection 和 onEvent 控制和观察选中状态。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[6]||(e[6]=()=>{a.value=!1}),vueCode:n(M)},k({_:2},[F.value?{name:"vue",fn:r(()=>[s(n(F))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[20]||(e[20]=t("h3",{id:"空状态与时长",tabindex:"-1"},[i("空状态与时长 "),t("a",{class:"header-anchor",href:"#空状态与时长","aria-label":'Permalink to "空状态与时长"'},"​")],-1)),e[21]||(e[21]=t("p",null,[i("通过 "),t("code",null,"messages.empty"),i(" 自定义空列表文案，"),t("code",null,"formatDuration(durationMs, item)"),i(" 可以结合记录类型和业务状态定制时长文本；当 "),t("code",null,"durationFormat"),i(" 为 "),t("code",null,"none"),i(" 时不会调用自定义格式化函数。")],-1)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"空状态与时长格式",description:"切换空状态并查看业务化时长文案，演示 messages.empty 和 formatDuration。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[7]||(e[7]=()=>{a.value=!1}),vueCode:n(P)},k({_:2},[A.value?{name:"vue",fn:r(()=>[s(n(A))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[22]||(e[22]=t("h3",{id:"详情数据",tabindex:"-1"},[i("详情数据 "),t("a",{class:"header-anchor",href:"#详情数据","aria-label":'Permalink to "详情数据"'},"​")],-1)),e[23]||(e[23]=t("p",null,[i("通过 "),t("code",null,"details"),i(" 传入状态、模型、请求、用量、计时和工具输入输出，通过 "),t("code",null,"meta"),i(" 保存请求 ID、Trace ID 等扩展字段。选中记录后，组件会在详情面板中展示 "),t("code",null,"details"),i(" 数据；"),t("code",null,"meta"),i(" 保留在记录中供宿主业务关联使用。")],-1)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"详情数据",description:"选中记录查看 details 中的请求信息、计时和用量。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[8]||(e[8]=()=>{a.value=!1}),vueCode:n(R)},k({_:2},[B.value?{name:"vue",fn:r(()=>[s(n(B))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[24]||(e[24]=g(`<h3 id="自定义详情内容" tabindex="-1">自定义详情内容 <a class="header-anchor" href="#自定义详情内容" aria-label="Permalink to &quot;自定义详情内容&quot;">​</a></h3><p>如果不同业务需要展示不同字段，可以通过 <code>renderDetails</code> 替换选中记录的详情内容。渲染函数接收当前记录和 <code>document</code>，返回一个 DOM 节点；详情标题和关闭按钮仍由 Trace 统一提供，返回 <code>null</code> 时显示空内容。</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  container,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  items,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  renderDetails</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: ({ </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">document</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">item</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> content</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> document.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createElement</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;div&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    content.textContent </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> \`业务状态：\${</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">String</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">(</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">item</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">.</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">details</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">?.</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">status</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> ??</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;未知&#39;</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">)</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">}\`</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">    return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> content</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div>`,3)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"自定义详情内容",description:"使用 renderDetails 按业务字段渲染选中记录的详情面板。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[9]||(e[9]=()=>{a.value=!1}),vueCode:n(q)},k({_:2},[m.value?{name:"vue",fn:r(()=>[s(n(m))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[25]||(e[25]=g('<p><a id="kit-integration"></a></p><h3 id="集成-tinyrobot-kit-流式对话与接口性能诊断" tabindex="-1">集成 TinyRobot Kit：流式对话与接口性能诊断 <a class="header-anchor" href="#集成-tinyrobot-kit-流式对话与接口性能诊断" aria-label="Permalink to &quot;集成 TinyRobot Kit：流式对话与接口性能诊断&quot;">​</a></h3><p>Trace 不依赖 TinyRobot Kit，直接传入 <code>TrajectoryItem[]</code> 即可使用。已有 TinyRobot Kit 消息引擎的项目，可以将 <code>createCompletionTraceCollector()</code> 返回的采集器传给 Kit 的 <code>useMessage({ trace })</code>，再订阅快照调用 <code>createTrace</code> 实例的 <code>setItems()</code>，展示消息引擎实际产生的轨迹。请求、状态和计时由 Kit 维护，组件负责展示。</p><p>使用下面的 Kit 集成示例时，需要额外安装 <code>@opentiny/tiny-robot-kit</code>：</p><div class="language-bash vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">bash</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">npm</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> install</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> @opentiny/tiny-robot-kit</span></span></code></pre></div><p>下面以“订单查询接口延迟升高”为场景：用户提供接口 P95、数据库耗时和连接池使用率，助手分析可能的瓶颈并给出排查建议。示例使用本地模拟 Provider 返回预设的推理、正文分片及 Token 用量，发送、合并消息和请求指标采集均由 Kit 执行。</p><p>标签根据请求消息的实际 <code>role</code> 显示，并映射到 Trace 内置的默认颜色：<code>user</code> 使用 <code>info</code>，“助手”使用 <code>analysis</code>，<code>system</code> / <code>developer</code> 使用 <code>success</code>，<code>tool</code> 使用 <code>warning</code>，模型等待使用独立的 <code>model</code> 中性色。模型等待是独立的“模型”记录。本例首轮展示欢迎语、用户问题、模型等待、助手推理和回答，后续轮次只追加本轮输入与输出。</p>',7)),h(s(n(C),null,null,512),[[c,a.value]]),s(o,null,{default:r(()=>[s(n(y),{title:"Kit 集成：性能诊断 Trace",description:"将 TinyRobot Kit 的真实请求、工具调用和响应事件接入 Trace，展示模型等待、推理、工具执行、回复及失败和取消状态。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%22kit-message.vue%22%3A%7B%22filename%22%3A%22..%2F..%2Fdemos%2Ftrace%2Fkit-message.vue%22%2C%22code%22%3A%22%3Ctemplate%3E%5Cn%20%20%3Cdiv%20class%3D%5C%22trace-kit-demo%5C%22%3E%5Cn%20%20%20%20%3Cdiv%20class%3D%5C%22trace-kit-demo__controls%5C%22%3E%5Cn%20%20%20%20%20%20%3Cbutton%20type%3D%5C%22button%5C%22%20%3Adisabled%3D%5C%22isProcessing%5C%22%20%40click%3D%5C%22sendExample%5C%22%3E%E5%8F%91%E9%80%81%E7%A4%BA%E4%BE%8B%E9%97%AE%E9%A2%98%3C%2Fbutton%3E%5Cn%20%20%20%20%20%20%3Cbutton%20type%3D%5C%22button%5C%22%20%3Adisabled%3D%5C%22isProcessing%5C%22%20%40click%3D%5C%22handleSubmit('%E6%A8%A1%E6%8B%9F%E8%AF%B7%E6%B1%82%E5%A4%B1%E8%B4%A5')%5C%22%3E%E6%A8%A1%E6%8B%9F%E8%AF%B7%E6%B1%82%E5%A4%B1%E8%B4%A5%3C%2Fbutton%3E%5Cn%20%20%20%20%20%20%3Cbutton%20type%3D%5C%22button%5C%22%20%3Adisabled%3D%5C%22!isProcessing%5C%22%20%40click%3D%5C%22abortRequest%5C%22%3E%E5%8F%96%E6%B6%88%E8%AF%B7%E6%B1%82%3C%2Fbutton%3E%5Cn%20%20%20%20%20%20%3Cbutton%20type%3D%5C%22button%5C%22%20%3Adisabled%3D%5C%22isProcessing%5C%22%20%40click%3D%5C%22resetConversation%5C%22%3E%E9%87%8D%E7%BD%AE%E4%BC%9A%E8%AF%9D%3C%2Fbutton%3E%5Cn%20%20%20%20%20%20%3Cspan%20aria-live%3D%5C%22polite%5C%22%3E%7B%7B%20statusText%20%7D%7D%20%C2%B7%20%7B%7B%20items.length%20%7D%7D%20%E6%9D%A1%E8%BD%A8%E8%BF%B9%3C%2Fspan%3E%5Cn%20%20%20%20%3C%2Fdiv%3E%5Cn%5Cn%20%20%20%20%3Cdiv%20class%3D%5C%22trace-kit-demo__tabs%5C%22%20role%3D%5C%22tablist%5C%22%20aria-label%3D%5C%22%E6%80%A7%E8%83%BD%E8%AF%8A%E6%96%AD%E5%86%85%E5%AE%B9%5C%22%3E%5Cn%20%20%20%20%20%20%3Cbutton%5Cn%20%20%20%20%20%20%20%20id%3D%5C%22trace-kit-chat-tab%5C%22%5Cn%20%20%20%20%20%20%20%20type%3D%5C%22button%5C%22%5Cn%20%20%20%20%20%20%20%20role%3D%5C%22tab%5C%22%5Cn%20%20%20%20%20%20%20%20%3Aaria-selected%3D%5C%22activePanel%20%3D%3D%3D%20'chat'%5C%22%5Cn%20%20%20%20%20%20%20%20%3Atabindex%3D%5C%22activePanel%20%3D%3D%3D%20'chat'%20%3F%200%20%3A%20-1%5C%22%5Cn%20%20%20%20%20%20%20%20aria-controls%3D%5C%22trace-kit-chat-panel%5C%22%5Cn%20%20%20%20%20%20%20%20%40click%3D%5C%22selectPanel('chat')%5C%22%5Cn%20%20%20%20%20%20%20%20%40keydown%3D%5C%22handleTabKeydown%5C%22%5Cn%20%20%20%20%20%20%3E%5Cn%20%20%20%20%20%20%20%20%E5%AF%B9%E8%AF%9D%5Cn%20%20%20%20%20%20%3C%2Fbutton%3E%5Cn%20%20%20%20%20%20%3Cbutton%5Cn%20%20%20%20%20%20%20%20id%3D%5C%22trace-kit-trace-tab%5C%22%5Cn%20%20%20%20%20%20%20%20type%3D%5C%22button%5C%22%5Cn%20%20%20%20%20%20%20%20role%3D%5C%22tab%5C%22%5Cn%20%20%20%20%20%20%20%20%3Aaria-selected%3D%5C%22activePanel%20%3D%3D%3D%20'trace'%5C%22%5Cn%20%20%20%20%20%20%20%20%3Atabindex%3D%5C%22activePanel%20%3D%3D%3D%20'trace'%20%3F%200%20%3A%20-1%5C%22%5Cn%20%20%20%20%20%20%20%20aria-controls%3D%5C%22trace-kit-trace-panel%5C%22%5Cn%20%20%20%20%20%20%20%20%40click%3D%5C%22selectPanel('trace')%5C%22%5Cn%20%20%20%20%20%20%20%20%40keydown%3D%5C%22handleTabKeydown%5C%22%5Cn%20%20%20%20%20%20%3E%5Cn%20%20%20%20%20%20%20%20%E8%BF%90%E8%A1%8C%E8%BD%A8%E8%BF%B9%5Cn%20%20%20%20%20%20%3C%2Fbutton%3E%5Cn%20%20%20%20%3C%2Fdiv%3E%5Cn%5Cn%20%20%20%20%3Cp%20v-if%3D%5C%22errorMessage%5C%22%20class%3D%5C%22trace-kit-demo__hint%5C%22%20role%3D%5C%22alert%5C%22%3E%7B%7B%20errorMessage%20%7D%7D%3C%2Fp%3E%5Cn%20%20%20%20%3Cdiv%20class%3D%5C%22trace-kit-demo__composer%5C%22%3E%5Cn%20%20%20%20%20%20%3Ctr-sender%5Cn%20%20%20%20%20%20%20%20v-model%3D%5C%22inputMessage%5C%22%5Cn%20%20%20%20%20%20%20%20%3Aloading%3D%5C%22isProcessing%5C%22%5Cn%20%20%20%20%20%20%20%20%3Aplaceholder%3D%5C%22isProcessing%20%3F%20'%E6%AD%A3%E5%9C%A8%E5%88%86%E6%9E%90%E6%80%A7%E8%83%BD%E9%97%AE%E9%A2%98...'%20%3A%20'%E6%8F%8F%E8%BF%B0%E6%8E%A5%E5%8F%A3%E8%80%97%E6%97%B6%E3%80%81%E6%95%B0%E6%8D%AE%E5%BA%93%E8%B4%9F%E8%BD%BD%E6%88%96%E6%9C%80%E8%BF%91%E7%9A%84%E5%8F%98%E6%9B%B4'%5C%22%5Cn%20%20%20%20%20%20%20%20%3Aclearable%3D%5C%22true%5C%22%5Cn%20%20%20%20%20%20%20%20%40submit%3D%5C%22handleSubmit%5C%22%5Cn%20%20%20%20%20%20%20%20%40cancel%3D%5C%22abortRequest%5C%22%5Cn%20%20%20%20%20%20%2F%3E%5Cn%20%20%20%20%3C%2Fdiv%3E%5Cn%20%20%20%20%3Csection%5Cn%20%20%20%20%20%20id%3D%5C%22trace-kit-chat-panel%5C%22%5Cn%20%20%20%20%20%20v-show%3D%5C%22activePanel%20%3D%3D%3D%20'chat'%5C%22%5Cn%20%20%20%20%20%20class%3D%5C%22trace-kit-demo__panel%20trace-kit-demo__chat%5C%22%5Cn%20%20%20%20%20%20role%3D%5C%22tabpanel%5C%22%5Cn%20%20%20%20%20%20aria-labelledby%3D%5C%22trace-kit-chat-tab%5C%22%5Cn%20%20%20%20%20%20%3Aaria-hidden%3D%5C%22activePanel%20!%3D%3D%20'chat'%5C%22%5Cn%20%20%20%20%3E%5Cn%20%20%20%20%20%20%3Cdiv%20class%3D%5C%22trace-kit-demo__chat-scroll%5C%22%3E%5Cn%20%20%20%20%20%20%20%20%3Ctr-bubble-list%20%3Amessages%3D%5C%22messages%5C%22%20%3Arole-configs%3D%5C%22roles%5C%22%20%2F%3E%5Cn%20%20%20%20%20%20%3C%2Fdiv%3E%5Cn%20%20%20%20%3C%2Fsection%3E%5Cn%5Cn%20%20%20%20%3Csection%5Cn%20%20%20%20%20%20id%3D%5C%22trace-kit-trace-panel%5C%22%5Cn%20%20%20%20%20%20v-show%3D%5C%22activePanel%20%3D%3D%3D%20'trace'%5C%22%5Cn%20%20%20%20%20%20class%3D%5C%22trace-kit-demo__panel%20trace-kit-demo__trace-panel%5C%22%5Cn%20%20%20%20%20%20role%3D%5C%22tabpanel%5C%22%5Cn%20%20%20%20%20%20aria-labelledby%3D%5C%22trace-kit-trace-tab%5C%22%5Cn%20%20%20%20%20%20%3Aaria-hidden%3D%5C%22activePanel%20!%3D%3D%20'trace'%5C%22%5Cn%20%20%20%20%3E%5Cn%20%20%20%20%20%20%3Cdiv%20class%3D%5C%22trace-kit-demo__trace-scroll%5C%22%3E%5Cn%20%20%20%20%20%20%20%20%3Cp%20v-if%3D%5C%22items.length%5C%22%20class%3D%5C%22trace-kit-demo__timeline-note%5C%22%3E%5Cn%20%20%20%20%20%20%20%20%20%20%E6%97%B6%E9%97%B4%E8%BD%B4%E6%94%B6%E8%B5%B7%E7%A9%BA%E9%97%B2%E9%97%B4%E9%9A%94%EF%BC%8C%E8%AF%A6%E6%83%85%E5%92%8C%E8%8C%83%E5%9B%B4%E9%80%89%E6%8B%A9%E4%BD%BF%E7%94%A8%E5%AE%9E%E9%99%85%E6%97%B6%E9%97%B4%E3%80%82%5Cn%20%20%20%20%20%20%20%20%3C%2Fp%3E%5Cn%20%20%20%20%20%20%20%20%3Cdiv%20ref%3D%5C%22container%5C%22%20class%3D%5C%22trace-kit-demo__trace%5C%22%20%2F%3E%5Cn%20%20%20%20%20%20%3C%2Fdiv%3E%5Cn%20%20%20%20%3C%2Fsection%3E%5Cn%20%20%3C%2Fdiv%3E%5Cn%3C%2Ftemplate%3E%5Cn%5Cn%3Cscript%20setup%20lang%3D%5C%22ts%5C%22%3E%5Cnimport%20%7B%20TrBubbleList%2C%20TrSender%2C%20type%20BubbleRoleConfig%20%7D%20from%20'%40opentiny%2Ftiny-robot'%5Cnimport%20%7B%20IconAi%2C%20IconUser%20%7D%20from%20'%40opentiny%2Ftiny-robot-svgs'%5Cnimport%20%7B%5Cn%20%20createCompletionTraceCollector%2C%5Cn%20%20toolPlugin%2C%5Cn%20%20type%20ChatCompletion%2C%5Cn%20%20type%20MessageRequestBody%2C%5Cn%20%20useMessage%2C%5Cn%7D%20from%20'%40opentiny%2Ftiny-robot-kit'%5Cnimport%20%7B%20createTrace%2C%20type%20TrajectoryInstance%2C%20type%20TrajectoryItem%20%7D%20from%20'%40opentiny%2Ftiny-robot%2Fvanilla'%5Cnimport%20%7B%20computed%2C%20h%2C%20nextTick%2C%20onBeforeUnmount%2C%20onMounted%2C%20ref%2C%20shallowRef%20%7D%20from%20'vue'%5Cnimport%20%7B%20createStreamingTraceView%20%7D%20from%20'.%2Fstreaming-trace'%5Cnimport%20'%40opentiny%2Ftiny-robot%2Fvanilla%2Fstyle.css'%5Cn%5Cnconst%20exampleQuestion%20%3D%20'%E8%AE%A2%E5%8D%95%E6%9F%A5%E8%AF%A2%E6%8E%A5%E5%8F%A3%E7%9A%84%20P95%20%E4%BB%8E%20200ms%20%E5%8D%87%E5%88%B0%E4%BA%86%201.8s%EF%BC%8C%E6%95%B0%E6%8D%AE%E5%BA%93%E6%9F%A5%E8%AF%A2%E7%BA%A6%201.4s%EF%BC%8C%E8%BF%9E%E6%8E%A5%E6%B1%A0%E4%BD%BF%E7%94%A8%E7%8E%87%2095%25%E3%80%82%E5%BA%94%E8%AF%A5%E5%85%88%E6%9F%A5%E5%93%AA%E9%87%8C%EF%BC%9F'%5Cnconst%20inputMessage%20%3D%20ref(exampleQuestion)%5Cnconst%20container%20%3D%20ref%3CHTMLElement%3E()%5Cnconst%20items%20%3D%20shallowRef%3Creadonly%20TrajectoryItem%5B%5D%3E(%5B%5D)%5Cnconst%20errorMessage%20%3D%20ref('')%5Cnconst%20activePanel%20%3D%20ref%3C'chat'%20%7C%20'trace'%3E('chat')%5Cnlet%20trace%3A%20TrajectoryInstance%20%7C%20undefined%5Cnlet%20requestCount%20%3D%200%5Cn%5Cnconst%20roles%3A%20Record%3Cstring%2C%20BubbleRoleConfig%3E%20%3D%20%7B%5Cn%20%20assistant%3A%20%7B%20placement%3A%20'start'%2C%20avatar%3A%20h(IconAi%2C%20%7B%20style%3A%20%7B%20fontSize%3A%20'28px'%20%7D%20%7D)%20%7D%2C%5Cn%20%20user%3A%20%7B%20placement%3A%20'end'%2C%20avatar%3A%20h(IconUser%2C%20%7B%20style%3A%20%7B%20fontSize%3A%20'28px'%20%7D%20%7D)%20%7D%2C%5Cn%7D%5Cn%5Cnconst%20initialAssistantMessage%20%3D%20%7B%5Cn%20%20role%3A%20'assistant'%20as%20const%2C%5Cn%20%20content%3A%20'%E4%BD%A0%E5%A5%BD%EF%BC%8C%E6%88%91%E6%98%AF%E6%80%A7%E8%83%BD%E8%AF%8A%E6%96%AD%E5%8A%A9%E6%89%8B%E3%80%82%E8%AF%B7%E6%8F%90%E4%BE%9B%E6%8E%A5%E5%8F%A3%E8%80%97%E6%97%B6%E3%80%81%E6%95%B0%E6%8D%AE%E5%BA%93%E8%B4%9F%E8%BD%BD%E5%92%8C%E6%9C%80%E8%BF%91%E7%9A%84%E5%8F%98%E6%9B%B4%EF%BC%8C%E6%88%91%E4%BC%9A%E5%B8%AE%E4%BD%A0%E6%A2%B3%E7%90%86%E6%8E%92%E6%9F%A5%E9%A1%BA%E5%BA%8F%E3%80%82'%2C%5Cn%7D%5Cnconst%20initialTraceItem%3A%20TrajectoryItem%20%3D%20%7B%5Cn%20%20id%3A%20'initial-assistant-message'%2C%5Cn%20%20type%3A%20'analysis'%2C%5Cn%20%20label%3A%20'%E5%8A%A9%E6%89%8B'%2C%5Cn%20%20message%3A%20initialAssistantMessage.content%2C%5Cn%20%20startTime%3A%20Date.now()%2C%5Cn%20%20endTime%3A%20Date.now()%2C%5Cn%20%20details%3A%20%7B%20source%3A%20'assistant'%2C%20preview%3A%20initialAssistantMessage.content%2C%20timing%3A%20%7B%20totalMs%3A%200%20%7D%20%7D%2C%5Cn%20%20meta%3A%20%7B%20traceKind%3A%20'input'%2C%20role%3A%20'assistant'%2C%20source%3A%20'initial-message'%20%7D%2C%5Cn%7D%5Cnitems.value%20%3D%20%5BinitialTraceItem%5D%5Cn%5Cnconst%20traceCollector%20%3D%20createCompletionTraceCollector()%5Cnconst%20streamingTrace%20%3D%20createStreamingTraceView(%5BinitialTraceItem.startTime%5D%2C%20%5BinitialTraceItem%5D)%5Cn%5Cnasync%20function*%20mockResponseProvider(%5Cn%20%20requestBody%3A%20MessageRequestBody%2C%5Cn%20%20abortSignal%3A%20AbortSignal%2C%5Cn)%3A%20AsyncGenerator%3CChatCompletion%3E%20%7B%5Cn%20%20const%20lastMessage%20%3D%20requestBody.messages.at(-1)%5Cn%20%20const%20question%20%3D%20String(lastMessage%3F.content%20%3F%3F%20'%E4%BD%A0%E7%9A%84%E9%97%AE%E9%A2%98')%5Cn%20%20const%20isToolResult%20%3D%20lastMessage%3F.role%20%3D%3D%3D%20'tool'%5Cn%20%20const%20id%20%3D%20%60trace-demo-%24%7B%2B%2BrequestCount%7D%60%5Cn%20%20const%20created%20%3D%201_791_590_400%5Cn%20%20const%20isExampleQuestion%20%3D%20question%20%3D%3D%3D%20exampleQuestion%5Cn%20%20const%20reasoning%20%3D%20isToolResult%5Cn%20%20%20%20%3F%20%5B%5Cn%20%20%20%20%20%20%20%20'%E7%9B%91%E6%8E%A7%E5%B7%A5%E5%85%B7%E5%B7%B2%E8%BF%94%E5%9B%9E%E6%8E%A5%E5%8F%A3%E3%80%81%E6%95%B0%E6%8D%AE%E5%BA%93%E5%92%8C%E8%BF%9E%E6%8E%A5%E6%B1%A0%E6%8C%87%E6%A0%87%EF%BC%8C%E6%88%91%E4%BC%9A%E7%BB%93%E5%90%88%E4%B8%89%E9%A1%B9%E6%95%B0%E6%8D%AE%E5%88%A4%E6%96%AD%E4%B8%BB%E8%A6%81%E7%93%B6%E9%A2%88%E3%80%82'%2C%5Cn%20%20%20%20%20%20%20%20'%E6%95%B0%E6%8D%AE%E5%BA%93%E8%80%97%E6%97%B6%E5%8D%A0%E4%B8%BB%E8%A6%81%E6%AF%94%E4%BE%8B%EF%BC%8C%E5%90%8C%E6%97%B6%E9%9C%80%E8%A6%81%E6%8E%92%E9%99%A4%E8%BF%9E%E6%8E%A5%E6%B1%A0%E7%AD%89%E5%BE%85%E6%94%BE%E5%A4%A7%E7%9A%84%E5%BD%B1%E5%93%8D%E3%80%82'%2C%5Cn%20%20%20%20%20%20%5D%5Cn%20%20%20%20%3A%20isExampleQuestion%5Cn%20%20%20%20%20%20%3F%20%5B%5Cn%20%20%20%20%20%20%20%20%20%20'%E6%95%B0%E6%8D%AE%E5%BA%93%E6%9F%A5%E8%AF%A2%E8%80%97%E6%97%B6%E7%BA%A6%201.4s%EF%BC%8C%E4%BC%98%E5%85%88%E6%A3%80%E6%9F%A5%E6%95%B0%E6%8D%AE%E5%BA%93%E4%BE%A7%E6%98%AF%E5%90%A6%E5%AD%98%E5%9C%A8%E6%85%A2%E6%9F%A5%E8%AF%A2%E6%88%96%E8%BF%9E%E6%8E%A5%E7%AD%89%E5%BE%85%E3%80%82'%2C%5Cn%20%20%20%20%20%20%20%20%20%20'%E8%BF%9E%E6%8E%A5%E6%B1%A0%E4%BD%BF%E7%94%A8%E7%8E%87%E5%B7%B2%E8%BE%BE%2095%25%EF%BC%8C%E8%BF%98%E9%9C%80%E7%BB%93%E5%90%88%E8%BF%9E%E6%8E%A5%E7%AD%89%E5%BE%85%E6%97%B6%E9%97%B4%E5%92%8C%E9%95%BF%E4%BA%8B%E5%8A%A1%E5%88%A4%E6%96%AD%E7%93%B6%E9%A2%88%EF%BC%8C%E4%B8%8D%E8%83%BD%E4%BB%85%E5%87%AD%E4%BD%BF%E7%94%A8%E7%8E%87%E7%A1%AE%E5%AE%9A%E5%8E%9F%E5%9B%A0%E3%80%82'%2C%5Cn%20%20%20%20%20%20%20%20%5D%5Cn%20%20%20%20%20%20%3A%20%5B%60%E5%B7%B2%E6%94%B6%E5%88%B0%E9%97%AE%E9%A2%98%EF%BC%9A%24%7Bquestion%7D%E3%80%82%60%2C%20'%E9%9C%80%E8%A6%81%E5%85%88%E7%A1%AE%E8%AE%A4%E5%BD%B1%E5%93%8D%E8%8C%83%E5%9B%B4%E3%80%81%E5%85%B3%E9%94%AE%E6%80%A7%E8%83%BD%E6%8C%87%E6%A0%87%E5%92%8C%E6%9C%80%E8%BF%91%E5%8F%98%E6%9B%B4%EF%BC%8C%E5%86%8D%E7%A1%AE%E5%AE%9A%E6%8E%92%E6%9F%A5%E4%BC%98%E5%85%88%E7%BA%A7%E3%80%82'%5D%5Cn%20%20const%20reply%20%3D%20isToolResult%5Cn%20%20%20%20%3F%20%5B%5Cn%20%20%20%20%20%20%20%20'%E7%BB%93%E5%90%88%E5%88%9A%E6%89%8D%E7%9A%84%E7%9B%91%E6%8E%A7%E7%BB%93%E6%9E%9C%EF%BC%8C%E5%BB%BA%E8%AE%AE%E5%85%88%E6%8E%92%E6%9F%A5%E6%95%B0%E6%8D%AE%E5%BA%93%E4%BE%A7%EF%BC%8C%E9%87%8D%E7%82%B9%E5%8C%BA%E5%88%86%20SQL%20%E6%89%A7%E8%A1%8C%E6%85%A2%E5%92%8C%E8%8E%B7%E5%8F%96%E8%BF%9E%E6%8E%A5%E7%AD%89%E5%BE%85%E3%80%82%5C%5Cn%5C%5Cn'%2C%5Cn%20%20%20%20%20%20%20%20'%E5%BD%93%E5%89%8D%E6%8E%A5%E5%8F%A3%20P95%20%E4%B8%BA%201.8s%EF%BC%8C%E5%85%B6%E4%B8%AD%E6%95%B0%E6%8D%AE%E5%BA%93%E6%9F%A5%E8%AF%A2%E7%BA%A6%201.4s%EF%BC%8C%E8%BF%9E%E6%8E%A5%E6%B1%A0%E4%BD%BF%E7%94%A8%E7%8E%87%E8%BE%BE%E5%88%B0%2095%25%E3%80%82%E5%BB%BA%E8%AE%AE%E5%85%88%E6%9F%A5%E7%9C%8B%E6%85%A2%E6%9F%A5%E8%AF%A2%E5%92%8C%E6%89%A7%E8%A1%8C%E8%AE%A1%E5%88%92%EF%BC%8C%E5%86%8D%E6%A0%B8%E5%AF%B9%E8%BF%9E%E6%8E%A5%E7%AD%89%E5%BE%85%E3%80%81%E9%95%BF%E4%BA%8B%E5%8A%A1%E5%8F%8A%E6%9C%80%E8%BF%91%E5%8F%91%E5%B8%83%E8%AE%B0%E5%BD%95%E3%80%82'%2C%5Cn%20%20%20%20%20%20%5D%5Cn%20%20%20%20%3A%20isExampleQuestion%5Cn%20%20%20%20%20%20%3F%20%5B%5Cn%20%20%20%20%20%20%20%20%20%20'%E5%BB%BA%E8%AE%AE%E5%85%88%E6%8E%92%E6%9F%A5%E6%95%B0%E6%8D%AE%E5%BA%93%E4%BE%A7%EF%BC%8C%E9%87%8D%E7%82%B9%E5%8C%BA%E5%88%86%20SQL%20%E6%89%A7%E8%A1%8C%E6%85%A2%E5%92%8C%E8%8E%B7%E5%8F%96%E8%BF%9E%E6%8E%A5%E7%AD%89%E5%BE%85%E3%80%82%5C%5Cn%5C%5Cn'%2C%5Cn%20%20%20%20%20%20%20%20%20%20'1.%20%E6%9F%A5%E7%9C%8B%E6%85%A2%E6%9F%A5%E8%AF%A2%E4%B8%8E%E6%89%A7%E8%A1%8C%E8%AE%A1%E5%88%92%EF%BC%8C%E6%A3%80%E6%9F%A5%E5%85%A8%E8%A1%A8%E6%89%AB%E6%8F%8F%E5%92%8C%E7%B4%A2%E5%BC%95%E5%91%BD%E4%B8%AD%E6%83%85%E5%86%B5%E3%80%82%5C%5Cn2.%20%E6%A3%80%E6%9F%A5%E8%BF%9E%E6%8E%A5%E7%AD%89%E5%BE%85%E6%97%B6%E9%97%B4%E3%80%81%E9%95%BF%E4%BA%8B%E5%8A%A1%E4%BB%A5%E5%8F%8A%E8%BF%9E%E6%8E%A5%E6%98%AF%E5%90%A6%E5%8F%8A%E6%97%B6%E9%87%8A%E6%94%BE%E3%80%82%5C%5Cn3.%20%E5%AF%B9%E7%85%A7%E6%9C%80%E8%BF%91%E5%8F%91%E5%B8%83%E8%AE%B0%E5%BD%95%E6%A0%B8%E5%AF%B9%20SQL%20%E5%8F%98%E6%9B%B4%EF%BC%8C%E4%BF%AE%E5%A4%8D%E5%90%8E%E5%A4%8D%E6%B5%8B%E6%8E%A5%E5%8F%A3%20P95%E3%80%82%5C%5Cn%5C%5Cn%E5%85%88%E5%AE%9A%E4%BD%8D%E7%93%B6%E9%A2%88%EF%BC%8C%E5%86%8D%E8%AF%84%E4%BC%B0%E8%BF%9E%E6%8E%A5%E6%B1%A0%E5%AE%B9%E9%87%8F%E6%98%AF%E5%90%A6%E9%9C%80%E8%A6%81%E8%B0%83%E6%95%B4%E3%80%82'%2C%5Cn%20%20%20%20%20%20%20%20%5D%5Cn%20%20%20%20%20%20%3A%20%5B%5Cn%20%20%20%20%20%20%20%20%20%20'%E4%B8%BA%E4%BA%86%E7%BB%99%E5%87%BA%E6%9B%B4%E5%85%B7%E4%BD%93%E7%9A%84%E6%8E%92%E6%9F%A5%E5%BB%BA%E8%AE%AE%EF%BC%8C%E8%AF%B7%E8%A1%A5%E5%85%85%E4%BB%A5%E4%B8%8B%E4%BF%A1%E6%81%AF%EF%BC%9A%5C%5Cn%5C%5Cn'%2C%5Cn%20%20%20%20%20%20%20%20%20%20'1.%20%E5%8F%97%E5%BD%B1%E5%93%8D%E7%9A%84%E6%8E%A5%E5%8F%A3%E3%80%81%E5%BC%82%E5%B8%B8%E5%BC%80%E5%A7%8B%E6%97%B6%E9%97%B4%E5%92%8C%E5%BD%B1%E5%93%8D%E8%8C%83%E5%9B%B4%E3%80%82%5C%5Cn2.%20%E6%8E%A5%E5%8F%A3%20P95%E3%80%81%E9%94%99%E8%AF%AF%E7%8E%87%E3%80%81%E6%95%B0%E6%8D%AE%E5%BA%93%E8%80%97%E6%97%B6%E5%92%8C%E8%BF%9E%E6%8E%A5%E6%B1%A0%E4%BD%BF%E7%94%A8%E7%8E%87%E3%80%82%5C%5Cn3.%20%E6%9C%80%E8%BF%91%E6%98%AF%E5%90%A6%E6%9C%89%E5%8F%91%E5%B8%83%E3%80%81%E9%85%8D%E7%BD%AE%E8%B0%83%E6%95%B4%E6%88%96%E6%B5%81%E9%87%8F%E5%8F%98%E5%8C%96%E3%80%82%5C%5Cn%5C%5Cn%E6%9C%89%E4%BA%86%E8%BF%99%E4%BA%9B%E6%95%B0%E6%8D%AE%EF%BC%8C%E5%B0%B1%E5%8F%AF%E4%BB%A5%E8%BF%9B%E4%B8%80%E6%AD%A5%E7%BC%A9%E5%B0%8F%E6%8E%92%E6%9F%A5%E8%8C%83%E5%9B%B4%E3%80%82'%2C%5Cn%20%20%20%20%20%20%20%20%5D%5Cn%20%20const%20deltas%20%3D%20isToolResult%5Cn%20%20%20%20%3F%20%5B%5Cn%20%20%20%20%20%20%20%20%7B%20role%3A%20'assistant'%2C%20reasoning_content%3A%20reasoning%5B0%5D%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7B%20reasoning_content%3A%20reasoning%5B1%5D%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7B%20content%3A%20reply%5B0%5D%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7B%20content%3A%20reply%5B1%5D%20%7D%2C%5Cn%20%20%20%20%20%20%5D%5Cn%20%20%20%20%3A%20%5B%5Cn%20%20%20%20%20%20%20%20%7B%20role%3A%20'assistant'%2C%20reasoning_content%3A%20reasoning%5B0%5D%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7B%20reasoning_content%3A%20reasoning%5B1%5D%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20tool_calls%3A%20%5B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20index%3A%200%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20id%3A%20%60metrics-call-%24%7BrequestCount%7D%60%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20type%3A%20'function'%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20function%3A%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20name%3A%20'query_observability'%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20arguments%3A%20JSON.stringify(%7B%20service%3A%20'order-query'%2C%20window%3A%20'last_15m'%20%7D)%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%5D%2C%5Cn%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%5D%5Cn%5Cn%20%20for%20(const%20%5Bindex%2C%20delta%5D%20of%20deltas.entries())%20%7B%5Cn%20%20%20%20await%20waitForChunk(abortSignal)%5Cn%20%20%20%20if%20(question%20%3D%3D%3D%20'%E6%A8%A1%E6%8B%9F%E8%AF%B7%E6%B1%82%E5%A4%B1%E8%B4%A5'%20%26%26%20index%20%3D%3D%3D%201)%20throw%20new%20Error('%E6%A8%A1%E6%8B%9F%E6%9C%8D%E5%8A%A1%E4%B8%8D%E5%8F%AF%E7%94%A8%EF%BC%8C%E8%AF%B7%E9%87%8D%E6%96%B0%E5%8F%91%E9%80%81%E9%97%AE%E9%A2%98%E3%80%82')%5Cn%20%20%20%20yield%20%7B%5Cn%20%20%20%20%20%20id%2C%5Cn%20%20%20%20%20%20object%3A%20'chat.completion.chunk'%2C%5Cn%20%20%20%20%20%20created%2C%5Cn%20%20%20%20%20%20model%3A%20'trace-demo-model'%2C%5Cn%20%20%20%20%20%20system_fingerprint%3A%20null%2C%5Cn%20%20%20%20%20%20choices%3A%20%5B%5Cn%20%20%20%20%20%20%20%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20index%3A%200%2C%5Cn%20%20%20%20%20%20%20%20%20%20message%3A%20undefined%2C%5Cn%20%20%20%20%20%20%20%20%20%20delta%2C%5Cn%20%20%20%20%20%20%20%20%20%20finish_reason%3A%20index%20%3D%3D%3D%20deltas.length%20-%201%20%3F%20(isToolResult%20%3F%20'stop'%20%3A%20'tool_calls')%20%3A%20null%2C%5Cn%20%20%20%20%20%20%20%20%20%20logprobs%3A%20null%2C%5Cn%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%5D%2C%5Cn%20%20%20%20%20%20%2F%2F%20%E6%A8%A1%E6%8B%9F%E6%9C%8D%E5%8A%A1%E8%BF%94%E5%9B%9E%E7%9A%84%E7%94%A8%E9%87%8F%EF%BC%9BKit%20%E4%BC%9A%E5%B0%86%E5%85%B6%E5%BD%92%E4%B8%80%E5%8C%96%E4%B8%BA%20details.usage%E3%80%82%5Cn%20%20%20%20%20%20...(index%20%3D%3D%3D%20deltas.length%20-%201%5Cn%20%20%20%20%20%20%20%20%3F%20%7B%20usage%3A%20%7B%20prompt_tokens%3A%20128%2C%20completion_tokens%3A%20192%2C%20total_tokens%3A%20320%20%7D%20%7D%5Cn%20%20%20%20%20%20%20%20%3A%20%7B%7D)%2C%5Cn%20%20%20%20%7D%5Cn%20%20%7D%5Cn%7D%5Cn%5Cn%2F%2F%20%E5%B0%86%20AbortSignal%20%E4%BC%A0%E7%BB%99%E5%BC%82%E6%AD%A5%E4%BB%BB%E5%8A%A1%EF%BC%8C%E5%8F%96%E6%B6%88%E5%92%8C%E5%8D%B8%E8%BD%BD%E6%97%B6%E7%AB%8B%E5%8D%B3%E6%B8%85%E7%90%86%E8%AE%A1%E6%97%B6%E5%99%A8%E3%80%82%5Cnfunction%20waitForChunk(signal%3A%20AbortSignal)%3A%20Promise%3Cvoid%3E%20%7B%5Cn%20%20return%20new%20Promise((resolve%2C%20reject)%20%3D%3E%20%7B%5Cn%20%20%20%20signal.throwIfAborted()%5Cn%20%20%20%20const%20abort%20%3D%20()%20%3D%3E%20%7B%5Cn%20%20%20%20%20%20clearTimeout(timer)%5Cn%20%20%20%20%20%20reject(signal.reason)%5Cn%20%20%20%20%7D%5Cn%20%20%20%20const%20timer%20%3D%20setTimeout(()%20%3D%3E%20%7B%5Cn%20%20%20%20%20%20signal.removeEventListener('abort'%2C%20abort)%5Cn%20%20%20%20%20%20resolve()%5Cn%20%20%20%20%7D%2C%20450)%5Cn%20%20%20%20signal.addEventListener('abort'%2C%20abort%2C%20%7B%20once%3A%20true%20%7D)%5Cn%20%20%7D)%5Cn%7D%5Cn%5Cnconst%20%7B%20messages%2C%20isProcessing%2C%20requestState%2C%20sendMessage%2C%20abortRequest%2C%20dispose%20%7D%20%3D%20useMessage(%7B%5Cn%20%20autoDispose%3A%20false%2C%5Cn%20%20responseProvider%3A%20mockResponseProvider%2C%5Cn%20%20trace%3A%20%7B%5Cn%20%20%20%20record(event)%20%7B%5Cn%20%20%20%20%20%20%2F%2F%20%E5%85%88%E6%9B%B4%E6%96%B0%E9%98%B6%E6%AE%B5%EF%BC%8C%E5%86%8D%E4%BA%A4%E7%BB%99%20Kit%20%E9%87%87%E9%9B%86%E5%99%A8%EF%BC%8C%E8%AE%A2%E9%98%85%E5%9B%9E%E8%B0%83%E5%8D%B3%E5%8F%AF%E5%90%8C%E6%97%B6%E8%AF%BB%E5%8F%96%E6%9C%80%E6%96%B0%E5%86%85%E5%AE%B9%E4%B8%8E%E8%AF%B7%E6%B1%82%E6%8C%87%E6%A0%87%E3%80%82%5Cn%20%20%20%20%20%20streamingTrace.record(event)%5Cn%20%20%20%20%20%20traceCollector.record(event)%5Cn%20%20%20%20%7D%2C%5Cn%20%20%7D%2C%5Cn%20%20plugins%3A%20%5B%5Cn%20%20%20%20%7B%5Cn%20%20%20%20%20%20name%3A%20'trace-demo'%2C%5Cn%20%20%20%20%20%20onBeforeRequest%3A%20(%7B%20requestBody%20%7D)%20%3D%3E%20%7B%5Cn%20%20%20%20%20%20%20%20requestBody.model%20%3D%20'trace-demo-model'%5Cn%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%7D%2C%5Cn%20%20%20%20toolPlugin(%7B%5Cn%20%20%20%20%20%20persistPausedTurn%3A%20false%2C%5Cn%20%20%20%20%20%20getTools%3A%20()%20%3D%3E%20%5B%5Cn%20%20%20%20%20%20%20%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20type%3A%20'function'%2C%5Cn%20%20%20%20%20%20%20%20%20%20function%3A%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20name%3A%20'query_observability'%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20description%3A%20'%E6%9F%A5%E8%AF%A2%E6%8E%A5%E5%8F%A3%E3%80%81%E6%95%B0%E6%8D%AE%E5%BA%93%E5%92%8C%E8%BF%9E%E6%8E%A5%E6%B1%A0%E7%9A%84%E8%BF%91%E6%9C%9F%E6%80%A7%E8%83%BD%E6%8C%87%E6%A0%87'%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20parameters%3A%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20type%3A%20'object'%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20properties%3A%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20service%3A%20%7B%20type%3A%20'string'%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20window%3A%20%7B%20type%3A%20'string'%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20required%3A%20%5B'service'%2C%20'window'%5D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%5D%2C%5Cn%20%20%20%20%20%20callTool%3A%20async%20(call%2C%20%7B%20abortSignal%20%7D)%20%3D%3E%20%7B%5Cn%20%20%20%20%20%20%20%20await%20waitForChunk(abortSignal)%5Cn%20%20%20%20%20%20%20%20const%20input%20%3D%20JSON.parse(call.function.arguments)%20as%20%7B%20service%3A%20string%3B%20window%3A%20string%20%7D%5Cn%20%20%20%20%20%20%20%20if%20(input.service%20!%3D%3D%20'order-query')%20throw%20new%20Error('%E6%9A%82%E4%B8%8D%E6%94%AF%E6%8C%81%E8%AF%A5%E6%9C%8D%E5%8A%A1%E7%9A%84%E7%9B%91%E6%8E%A7%E6%9F%A5%E8%AF%A2')%5Cn%20%20%20%20%20%20%20%20return%20'service%3Dorder-query%3B%20window%3Dlast_15m%3B%20p95%3D1.8s%3B%20database%3D1.4s%3B%20connection_pool%3D95%25'%5Cn%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20toolCallFailedContent%3A%20'%E7%9B%91%E6%8E%A7%E6%9F%A5%E8%AF%A2%E5%A4%B1%E8%B4%A5'%2C%5Cn%20%20%20%20%20%20toolCallCancelledContent%3A%20'%E7%9B%91%E6%8E%A7%E6%9F%A5%E8%AF%A2%E5%B7%B2%E5%8F%96%E6%B6%88'%2C%5Cn%20%20%20%20%7D)%2C%5Cn%20%20%5D%2C%5Cn%20%20initialMessages%3A%20%5BinitialAssistantMessage%5D%2C%5Cn%7D)%5Cn%5Cnconst%20statusText%20%3D%20computed(()%20%3D%3E%20%7B%5Cn%20%20const%20labels%3A%20Record%3Cstring%2C%20string%3E%20%3D%20%7B%5Cn%20%20%20%20idle%3A%20'%E7%AD%89%E5%BE%85%E5%8F%91%E9%80%81'%2C%5Cn%20%20%20%20processing%3A%20'%E7%94%9F%E6%88%90%E4%B8%AD'%2C%5Cn%20%20%20%20completed%3A%20'%E5%B7%B2%E5%AE%8C%E6%88%90'%2C%5Cn%20%20%20%20aborted%3A%20'%E5%B7%B2%E5%8F%96%E6%B6%88'%2C%5Cn%20%20%20%20error%3A%20'%E8%AF%B7%E6%B1%82%E5%A4%B1%E8%B4%A5'%2C%5Cn%20%20%7D%5Cn%20%20return%20labels%5BrequestState.value%5D%20%3F%3F%20requestState.value%5Cn%7D)%5Cn%5Cnconst%20unsubscribeTrace%20%3D%20traceCollector.subscribe((snapshot)%20%3D%3E%20%7B%5Cn%20%20items.value%20%3D%20toTraceItems(snapshot)%5Cn%20%20trace%3F.setItems(items.value)%5Cn%7D)%5Cn%5Cnfunction%20isToolResult(item%3A%20import('%40opentiny%2Ftiny-robot-kit').TraceItem)%3A%20boolean%20%7B%5Cn%20%20return%20item.meta%3F.traceKind%20%3D%3D%3D%20'toolResult'%20%26%26%20item.details%3F.source%20%3D%3D%3D%20'tool_result'%5Cn%7D%5Cn%5Cnfunction%20toolExecutionId(item%3A%20import('%40opentiny%2Ftiny-robot-kit').TraceItem)%3A%20string%20%7B%5Cn%20%20return%20%60tool-execution%3A%24%7BJSON.stringify(%5Bitem.meta%3F.traceRequestId%2C%20item.meta%3F.toolCallId%5D)%7D%60%5Cn%7D%5Cn%5Cnfunction%20toToolItems(snapshot%3A%20readonly%20import('%40opentiny%2Ftiny-robot-kit').TraceItem%5B%5D)%3A%20TrajectoryItem%5B%5D%20%7B%5Cn%20%20const%20completedTools%20%3D%20new%20Set(snapshot.filter(isToolResult).map(toolExecutionId))%5Cn%20%20return%20snapshot.flatMap((item)%20%3D%3E%20%7B%5Cn%20%20%20%20const%20isCall%20%3D%20item.meta%3F.traceKind%20%3D%3D%3D%20'toolCall'%20%26%26%20item.details%3F.source%20%3D%3D%3D%20'tool'%5Cn%20%20%20%20const%20isResult%20%3D%20isToolResult(item)%5Cn%20%20%20%20if%20(!isCall%20%26%26%20!isResult)%20return%20%5B%5D%5Cn%20%20%20%20const%20id%20%3D%20toolExecutionId(item)%5Cn%20%20%20%20if%20(isCall%20%26%26%20completedTools.has(id))%20return%20%5B%5D%5Cn%20%20%20%20const%20tool%20%3D%20item.details%3F.tool%5Cn%20%20%20%20const%20output%20%3D%20item.details%3F.output%20%3F%3F%20(typeof%20tool%20%3D%3D%3D%20'object'%20%26%26%20tool%20%3F%20tool.output%20%3A%20undefined)%5Cn%20%20%20%20const%20outputText%20%3D%20typeof%20output%20%3D%3D%3D%20'string'%20%3F%20output%20%3A%20''%5Cn%20%20%20%20const%20metrics%20%3D%20outputText.match(%2Fp95%3D(%5B%5E%3B%5D%2B)%3B%5C%5Cs*database%3D(%5B%5E%3B%5D%2B)%3B%5C%5Cs*connection_pool%3D(%5B%5E%3B%5D%2B)%2Fiu)%5Cn%20%20%20%20const%20message%20%3D%20isResult%5Cn%20%20%20%20%20%20%3F%20metrics%5Cn%20%20%20%20%20%20%20%20%3F%20%60%E7%9B%91%E6%8E%A7%E7%BB%93%E6%9E%9C%EF%BC%9AP95%20%24%7Bmetrics%5B1%5D%7D%EF%BC%8C%E6%95%B0%E6%8D%AE%E5%BA%93%E6%9F%A5%E8%AF%A2%20%24%7Bmetrics%5B2%5D%7D%EF%BC%8C%E8%BF%9E%E6%8E%A5%E6%B1%A0%E4%BD%BF%E7%94%A8%E7%8E%87%20%24%7Bmetrics%5B3%5D%7D%60%5Cn%20%20%20%20%20%20%20%20%3A%20%60%E6%9F%A5%E8%AF%A2%E7%9B%91%E6%8E%A7%E6%8C%87%E6%A0%87%EF%BC%9A%24%7BoutputText%20%7C%7C%20'%E5%B7%B2%E8%BF%94%E5%9B%9E%E6%8E%A5%E5%8F%A3%E6%80%A7%E8%83%BD%E6%95%B0%E6%8D%AE'%7D%60%5Cn%20%20%20%20%20%20%3A%20'%E6%9F%A5%E8%AF%A2%20order-query%20%E8%BF%91%2015%20%E5%88%86%E9%92%9F%E6%80%A7%E8%83%BD%E6%8C%87%E6%A0%87'%5Cn%20%20%20%20return%20%5B%7B%20...item%2C%20id%2C%20type%3A%20'tool_execution'%2C%20label%3A%20'%E5%B7%A5%E5%85%B7'%2C%20message%20%7D%5D%5Cn%20%20%7D)%5Cn%7D%5Cn%5Cnfunction%20timeValue(value%3A%20TrajectoryItem%5B'startTime'%5D)%3A%20number%20%7B%5Cn%20%20if%20(typeof%20value%20%3D%3D%3D%20'number')%20return%20value%5Cn%20%20if%20(value%20instanceof%20Date)%20return%20value.getTime()%5Cn%20%20return%20Date.parse(value)%5Cn%7D%5Cn%5Cnfunction%20toTraceItems(snapshot%3A%20readonly%20import('%40opentiny%2Ftiny-robot-kit').TraceItem%5B%5D)%3A%20TrajectoryItem%5B%5D%20%7B%5Cn%20%20return%20%5B...streamingTrace.getItems(snapshot)%2C%20...toToolItems(snapshot)%5D.sort(%5Cn%20%20%20%20(left%2C%20right)%20%3D%3E%20timeValue(left.startTime)%20-%20timeValue(right.startTime)%2C%5Cn%20%20)%5Cn%7D%5Cn%5Cnasync%20function%20handleSubmit(content%3A%20string)%3A%20Promise%3Cvoid%3E%20%7B%5Cn%20%20const%20text%20%3D%20content.trim()%5Cn%20%20if%20(!text%20%7C%7C%20isProcessing.value)%20return%5Cn%20%20errorMessage.value%20%3D%20''%5Cn%20%20inputMessage.value%20%3D%20''%5Cn%20%20try%20%7B%5Cn%20%20%20%20streamingTrace.recordUserSubmitted(Date.now())%5Cn%20%20%20%20await%20sendMessage(text)%5Cn%20%20%7D%20catch%20(error)%20%7B%5Cn%20%20%20%20errorMessage.value%20%3D%20error%20instanceof%20Error%20%3F%20error.message%20%3A%20String(error)%5Cn%20%20%7D%5Cn%7D%5Cn%5Cnfunction%20sendExample()%3A%20void%20%7B%5Cn%20%20void%20handleSubmit(exampleQuestion)%5Cn%7D%5Cn%5Cnfunction%20resetConversation()%3A%20void%20%7B%5Cn%20%20if%20(isProcessing.value)%20return%5Cn%20%20traceCollector.reset()%5Cn%20%20streamingTrace.reset()%5Cn%20%20messages.value%20%3D%20%5B%7B%20...initialAssistantMessage%20%7D%5D%5Cn%20%20items.value%20%3D%20%5BinitialTraceItem%5D%5Cn%20%20errorMessage.value%20%3D%20''%5Cn%20%20inputMessage.value%20%3D%20exampleQuestion%5Cn%20%20trace%3F.clearSelection()%5Cn%20%20trace%3F.clearRangeSelection()%5Cn%20%20trace%3F.setItems(items.value)%5Cn%7D%5Cn%5Cnasync%20function%20selectPanel(panel%3A%20'chat'%20%7C%20'trace')%3A%20Promise%3Cvoid%3E%20%7B%5Cn%20%20activePanel.value%20%3D%20panel%5Cn%20%20if%20(panel%20%3D%3D%3D%20'trace')%20%7B%5Cn%20%20%20%20await%20nextTick()%5Cn%20%20%20%20trace%3F.setItems(items.value)%5Cn%20%20%7D%5Cn%7D%5Cn%5Cnfunction%20handleTabKeydown(event%3A%20KeyboardEvent)%3A%20void%20%7B%5Cn%20%20const%20key%20%3D%20event.key%5Cn%20%20if%20(!%5B'ArrowLeft'%2C%20'ArrowRight'%2C%20'Home'%2C%20'End'%5D.includes(key))%20return%5Cn%20%20event.preventDefault()%5Cn%20%20const%20panels%20%3D%20%5B'chat'%2C%20'trace'%5D%20as%20const%5Cn%20%20const%20currentTab%20%3D%20(event.currentTarget%20as%20HTMLElement).id.endsWith('-trace-tab')%20%3F%20'trace'%20%3A%20'chat'%5Cn%20%20const%20currentIndex%20%3D%20panels.indexOf(currentTab)%5Cn%20%20const%20nextIndex%20%3D%5Cn%20%20%20%20key%20%3D%3D%3D%20'Home'%5Cn%20%20%20%20%20%20%3F%200%5Cn%20%20%20%20%20%20%3A%20key%20%3D%3D%3D%20'End'%5Cn%20%20%20%20%20%20%20%20%3F%20panels.length%20-%201%5Cn%20%20%20%20%20%20%20%20%3A%20(currentIndex%20%2B%20(key%20%3D%3D%3D%20'ArrowRight'%20%3F%201%20%3A%20-1)%20%2B%20panels.length)%20%25%20panels.length%5Cn%20%20const%20nextPanel%20%3D%20panels%5BnextIndex%5D%5Cn%20%20void%20selectPanel(nextPanel).then(()%20%3D%3E%20%7B%5Cn%20%20%20%20document.getElementById(%60trace-kit-%24%7BnextPanel%7D-tab%60)%3F.focus()%5Cn%20%20%7D)%5Cn%7D%5Cn%5CnonMounted(()%20%3D%3E%20%7B%5Cn%20%20trace%20%3D%20createTrace(%7B%5Cn%20%20%20%20container%3A%20container.value!%2C%5Cn%20%20%20%20items%3A%20items.value%2C%5Cn%20%20%20%20labels%3A%20%7B%5Cn%20%20%20%20%20%20model%3A%20%7B%20color%3A%20'%23bbf7d0'%2C%20textColor%3A%20'%2316a34a'%20%7D%2C%5Cn%20%20%20%20%20%20tool_execution%3A%20%7B%20color%3A%20'%23ffedd5'%2C%20textColor%3A%20'%23c2410c'%20%7D%2C%5Cn%20%20%20%20%7D%2C%5Cn%20%20%20%20durationFormat%3A%20'compact'%2C%5Cn%20%20%20%20messages%3A%20%7B%20empty%3A%20'%E6%9A%82%E6%97%A0%20Kit%20%E8%BF%90%E8%A1%8C%E8%BD%A8%E8%BF%B9'%20%7D%2C%5Cn%20%20%7D)%5Cn%7D)%5Cn%5CnonBeforeUnmount(()%20%3D%3E%20%7B%5Cn%20%20unsubscribeTrace()%5Cn%20%20dispose()%5Cn%20%20trace%3F.destroy()%5Cn%20%20traceCollector.reset()%5Cn%7D)%5Cn%3C%2Fscript%3E%5Cn%5Cn%3Cstyle%20scoped%3E%5Cn.trace-kit-demo%20%7B%5Cn%20%20width%3A%20100%25%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__controls%20%7B%5Cn%20%20display%3A%20flex%3B%5Cn%20%20align-items%3A%20center%3B%5Cn%20%20flex-wrap%3A%20wrap%3B%5Cn%20%20gap%3A%208px%3B%5Cn%20%20margin-bottom%3A%2012px%3B%5Cn%20%20color%3A%20var(--vp-c-text-2)%3B%5Cn%20%20font-size%3A%2013px%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__controls%20button%20%7B%5Cn%20%20padding%3A%205px%2010px%3B%5Cn%20%20border%3A%201px%20solid%20var(--vp-c-divider)%3B%5Cn%20%20border-radius%3A%206px%3B%5Cn%20%20background%3A%20var(--vp-c-bg-soft)%3B%5Cn%20%20color%3A%20var(--vp-c-text-1)%3B%5Cn%20%20cursor%3A%20pointer%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__controls%20button%3Adisabled%20%7B%5Cn%20%20cursor%3A%20default%3B%5Cn%20%20opacity%3A%200.6%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__chat%20%7B%5Cn%20%20display%3A%20flex%3B%5Cn%20%20flex-direction%3A%20column%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__composer%20%7B%5Cn%20%20margin-bottom%3A%2010px%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__tabs%20%7B%5Cn%20%20display%3A%20flex%3B%5Cn%20%20gap%3A%204px%3B%5Cn%20%20margin-bottom%3A%208px%3B%5Cn%20%20border-bottom%3A%201px%20solid%20var(--vp-c-divider)%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__tabs%20button%20%7B%5Cn%20%20padding%3A%207px%2014px%3B%5Cn%20%20border%3A%200%3B%5Cn%20%20border-bottom%3A%202px%20solid%20transparent%3B%5Cn%20%20background%3A%20transparent%3B%5Cn%20%20color%3A%20var(--vp-c-text-2)%3B%5Cn%20%20cursor%3A%20pointer%3B%5Cn%20%20font%3A%20inherit%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__tabs%20button%5Baria-selected%3D'true'%5D%20%7B%5Cn%20%20border-bottom-color%3A%20var(--vp-c-brand-1)%3B%5Cn%20%20color%3A%20var(--vp-c-brand-1)%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__panel%20%7B%5Cn%20%20height%3A%20520px%3B%5Cn%20%20min-height%3A%200%3B%5Cn%20%20overflow%3A%20hidden%3B%5Cn%20%20border%3A%201px%20solid%20var(--vp-c-divider)%3B%5Cn%20%20border-radius%3A%208px%3B%5Cn%20%20background%3A%20var(--vp-c-bg)%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__chat-scroll%20%7B%5Cn%20%20min-height%3A%200%3B%5Cn%20%20height%3A%20100%25%3B%5Cn%20%20overflow%3A%20auto%3B%5Cn%20%20padding%3A%208px%200%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace%20%7B%5Cn%20%20width%3A%20100%25%3B%5Cn%20%20height%3A%20auto%3B%5Cn%20%20min-height%3A%200%3B%5Cn%20%20flex%3A%201%201%20auto%3B%5Cn%20%20overflow%3A%20hidden%3B%5Cn%20%20background%3A%20var(--vp-c-bg)%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-panel%20%7B%5Cn%20%20overflow%3A%20hidden%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%7B%5Cn%20%20height%3A%20100%25%3B%5Cn%20%20display%3A%20flex%3B%5Cn%20%20flex-direction%3A%20column%3B%5Cn%20%20overflow%3A%20hidden%3B%5Cn%7D%5Cn%5Cn%2F*%20The%20demo%20panel%20owns%20scrolling%20so%20every%20trajectory%20row%20remains%20reachable.%20*%2F%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory)%20%7B%5Cn%20%20height%3A%20100%25%3B%5Cn%20%20min-height%3A%200%3B%5Cn%20%20overflow%3A%20hidden%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content)%2C%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__main)%2C%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__list)%20%7B%5Cn%20%20height%3A%20auto%3B%5Cn%20%20min-height%3A%200%3B%5Cn%20%20overflow%3A%20hidden%3B%5Cn%20%20overscroll-behavior%3A%20auto%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content)%20%7B%5Cn%20%20flex%3A%201%201%20auto%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content%3Anot(.has-details))%20%7B%5Cn%20%20display%3A%20flex%3B%5Cn%20%20flex-direction%3A%20column%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__main)%20%7B%5Cn%20%20flex%3A%201%201%20auto%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__list)%20%7B%5Cn%20%20flex%3A%201%201%20auto%3B%5Cn%20%20overflow%3A%20auto%3B%5Cn%20%20overscroll-behavior%3A%20contain%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content.has-details)%20%7B%5Cn%20%20display%3A%20grid%3B%5Cn%20%20grid-template-columns%3A%20minmax(0%2C%201fr)%20minmax(280px%2C%20360px)%3B%5Cn%20%20grid-template-rows%3A%20auto%20minmax(0%2C%201fr)%3B%5Cn%20%20height%3A%20auto%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content.has-details%20%3E%20.tr-trajectory__main)%20%7B%5Cn%20%20display%3A%20contents%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content.has-details%20%3E%20.tr-trajectory__main%20%3E%20.tr-trajectory__axis)%20%7B%5Cn%20%20grid-column%3A%201%20%2F%20-1%3B%5Cn%20%20grid-row%3A%201%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content.has-details%20%3E%20.tr-trajectory__main%20%3E%20.tr-trajectory__list)%20%7B%5Cn%20%20grid-column%3A%201%3B%5Cn%20%20grid-row%3A%202%3B%5Cn%20%20overflow%3A%20auto%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__details)%20%7B%5Cn%20%20grid-column%3A%202%3B%5Cn%20%20grid-row%3A%202%3B%5Cn%20%20width%3A%20auto%3B%5Cn%20%20border-left%3A%201px%20solid%20var(--tr-trajectory-border)%3B%5Cn%7D%5Cn%5Cn%40media%20(max-width%3A%20720px)%20%7B%5Cn%20%20.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content.has-details)%20%7B%5Cn%20%20%20%20display%3A%20flex%3B%5Cn%20%20%20%20flex-direction%3A%20column%3B%5Cn%20%20%20%20overflow%3A%20auto%3B%5Cn%20%20%7D%5Cn%5Cn%20%20.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__content.has-details%20%3E%20.tr-trajectory__main)%20%7B%5Cn%20%20%20%20display%3A%20flex%3B%5Cn%20%20%20%20flex%3A%200%200%20auto%3B%5Cn%20%20%20%20flex-direction%3A%20column%3B%5Cn%20%20%7D%5Cn%5Cn%20%20.trace-kit-demo__trace-scroll%5Cn%20%20%20%20%3Adeep(.tr-trajectory__content.has-details%20%3E%20.tr-trajectory__main%20%3E%20.tr-trajectory__list)%20%7B%5Cn%20%20%20%20flex%3A%200%200%20auto%3B%5Cn%20%20%20%20height%3A%20auto%3B%5Cn%20%20%20%20overflow%3A%20visible%3B%5Cn%20%20%7D%5Cn%5Cn%20%20.trace-kit-demo__trace-scroll%20%3Adeep(.tr-trajectory__details)%20%7B%5Cn%20%20%20%20flex%3A%200%200%20auto%3B%5Cn%20%20%20%20height%3A%20auto%3B%5Cn%20%20%20%20max-height%3A%20360px%3B%5Cn%20%20%20%20border-top%3A%201px%20solid%20var(--tr-trajectory-border)%3B%5Cn%20%20%20%20border-left%3A%200%3B%5Cn%20%20%7D%5Cn%7D%5Cn%5Cn.trace-kit-demo__timeline-note%20%7B%5Cn%20%20flex%3A%200%200%20auto%3B%5Cn%20%20margin%3A%200%3B%5Cn%20%20padding%3A%208px%2012px%200%3B%5Cn%20%20color%3A%20var(--vp-c-text-2)%3B%5Cn%20%20font-size%3A%2012px%3B%5Cn%7D%5Cn%5Cn.trace-kit-demo__hint%20%7B%5Cn%20%20display%3A%20flex%3B%5Cn%20%20gap%3A%208px%3B%5Cn%20%20margin%3A%2010px%200%200%3B%5Cn%20%20padding%3A%2010px%2012px%3B%5Cn%20%20border-radius%3A%206px%3B%5Cn%20%20background%3A%20var(--vp-c-bg-soft)%3B%5Cn%20%20color%3A%20var(--vp-c-text-2)%3B%5Cn%20%20font-size%3A%2013px%3B%5Cn%7D%5Cn%3C%2Fstyle%3E%5Cn%22%7D%2C%22streaming-trace.ts%22%3A%7B%22filename%22%3A%22..%2F..%2Fdemos%2Ftrace%2Fstreaming-trace.ts%22%2C%22code%22%3A%22import%20%7B%20completionToTraceItems%2C%20type%20TraceEvent%2C%20type%20TraceItem%2C%20type%20TraceItemStatus%20%7D%20from%20'%40opentiny%2Ftiny-robot-kit'%5Cnimport%20type%20%7B%20TrajectoryItem%20%7D%20from%20'%40opentiny%2Ftiny-robot%2Fvanilla'%5Cn%5Cntype%20StageKind%20%3D%20'waiting'%20%7C%20'reasoning'%20%7C%20'response'%5Cn%5Cninterface%20Stage%20%7B%5Cn%20%20kind%3A%20StageKind%5Cn%20%20startTime%3A%20number%5Cn%20%20endTime%3A%20number%5Cn%20%20text%3A%20string%5Cn%20%20status%3A%20TraceItemStatus%5Cn%7D%5Cn%5Cninterface%20RequestStages%20%7B%5Cn%20%20inputs%3A%20TrajectoryItem%5B%5D%5Cn%20%20stages%3A%20Stage%5B%5D%5Cn%20%20outputRole%3A%20string%5Cn%20%20userSubmittedAt%3F%3A%20number%5Cn%20%20settled%3A%20boolean%5Cn%7D%5Cn%5Cnconst%20roleLabels%3A%20Record%3Cstring%2C%20%7B%20label%3A%20string%3B%20type%3A%20string%20%7D%3E%20%3D%20%7B%5Cn%20%20user%3A%20%7B%20label%3A%20'%E7%94%A8%E6%88%B7'%2C%20type%3A%20'info'%20%7D%2C%5Cn%20%20system%3A%20%7B%20label%3A%20'%E4%B8%8A%E4%B8%8B%E6%96%87'%2C%20type%3A%20'success'%20%7D%2C%5Cn%20%20developer%3A%20%7B%20label%3A%20'%E4%B8%8A%E4%B8%8B%E6%96%87'%2C%20type%3A%20'success'%20%7D%2C%5Cn%20%20assistant%3A%20%7B%20label%3A%20'%E5%8A%A9%E6%89%8B'%2C%20type%3A%20'analysis'%20%7D%2C%5Cn%20%20tool%3A%20%7B%20label%3A%20'%E5%B7%A5%E5%85%B7'%2C%20type%3A%20'warning'%20%7D%2C%5Cn%7D%5Cn%5Cnconst%20modelLabel%20%3D%20%7B%20label%3A%20'%E6%A8%A1%E5%9E%8B'%2C%20type%3A%20'model'%20%7D%5Cnconst%20stageInfo%20%3D%20%7B%5Cn%20%20waiting%3A%20%7B%20type%3A%20'model_request'%2C%20phase%3A%20'%E7%AD%89%E5%BE%85%E5%93%8D%E5%BA%94'%2C%20text%3A%20'%E7%AD%89%E5%BE%85%E6%A8%A1%E5%9E%8B%E5%93%8D%E5%BA%94'%20%7D%2C%5Cn%20%20reasoning%3A%20%7B%20type%3A%20'analysis'%2C%20phase%3A%20'%E6%8E%A8%E7%90%86'%2C%20text%3A%20'%E6%A8%A1%E5%9E%8B%E6%AD%A3%E5%9C%A8%E6%8E%A8%E7%90%86'%20%7D%2C%5Cn%20%20response%3A%20%7B%20type%3A%20'message'%2C%20phase%3A%20'%E5%9B%9E%E5%A4%8D'%2C%20text%3A%20'%E7%94%9F%E6%88%90%E5%9B%9E%E5%A4%8D'%20%7D%2C%5Cn%7D%20as%20const%5Cn%5Cnfunction%20labelForRole(role%3A%20string)%20%7B%5Cn%20%20return%20roleLabels%5Brole%5D%20%3F%3F%20%7B%20...modelLabel%2C%20label%3A%20role%20%7D%5Cn%7D%5Cn%5Cnfunction%20hasDisplayText(value%3A%20unknown)%3A%20boolean%20%7B%5Cn%20%20if%20(typeof%20value%20%3D%3D%3D%20'string')%20return%20value.trim().length%20%3E%200%5Cn%20%20if%20(Array.isArray(value))%20return%20value.some((part)%20%3D%3E%20hasDisplayText(part))%5Cn%20%20return%20value%20!%3D%3D%20undefined%20%26%26%20value%20!%3D%3D%20null%5Cn%7D%5Cn%5Cn%2F**%20%E4%BF%9D%E7%95%99%E7%9C%9F%E5%AE%9E%E8%BE%93%E5%85%A5%E8%A7%92%E8%89%B2%EF%BC%8C%E5%B9%B6%E6%8C%89%E6%9C%AC%E7%A4%BA%E4%BE%8B%E5%8D%95%E4%B8%AA%20choice%20%E7%9A%84%E5%88%86%E7%89%87%E5%88%B0%E8%BE%BE%E6%97%B6%E9%97%B4%E5%88%92%E5%88%86%E8%BE%93%E5%87%BA%E9%98%B6%E6%AE%B5%E3%80%82%20*%2F%5Cnexport%20function%20createStreamingTraceView(%5Cn%20%20initialMessageTimes%3A%20readonly%20(number%20%7C%20undefined)%5B%5D%20%3D%20%5B%5D%2C%5Cn%20%20initialItems%3A%20readonly%20TrajectoryItem%5B%5D%20%3D%20%5B%5D%2C%5Cn)%20%7B%5Cn%20%20const%20requests%20%3D%20new%20Map%3Cstring%2C%20RequestStages%3E()%5Cn%20%20let%20hasPreparedRequest%20%3D%20false%5Cn%20%20let%20pendingUserSubmittedAt%3A%20number%20%7C%20undefined%5Cn%5Cn%20%20function%20reset()%3A%20void%20%7B%5Cn%20%20%20%20requests.clear()%5Cn%20%20%20%20hasPreparedRequest%20%3D%20false%5Cn%20%20%20%20pendingUserSubmittedAt%20%3D%20undefined%5Cn%20%20%7D%5Cn%5Cn%20%20function%20recordUserSubmitted(timestamp%3A%20number)%3A%20void%20%7B%5Cn%20%20%20%20pendingUserSubmittedAt%20%3D%20timestamp%5Cn%20%20%7D%5Cn%5Cn%20%20function%20record(event%3A%20TraceEvent)%3A%20void%20%7B%5Cn%20%20%20%20if%20(event.type%20%3D%3D%3D%20'request.started')%20%7B%5Cn%20%20%20%20%20%20requests.set(event.requestId%2C%20%7B%5Cn%20%20%20%20%20%20%20%20inputs%3A%20%5B%5D%2C%5Cn%20%20%20%20%20%20%20%20stages%3A%20%5B%5Cn%20%20%20%20%20%20%20%20%20%20%7B%20kind%3A%20'waiting'%2C%20startTime%3A%20event.startedAt%2C%20endTime%3A%20event.startedAt%2C%20text%3A%20''%2C%20status%3A%20'running'%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%5D%2C%5Cn%20%20%20%20%20%20%20%20outputRole%3A%20'assistant'%2C%5Cn%20%20%20%20%20%20%20%20userSubmittedAt%3A%20pendingUserSubmittedAt%2C%5Cn%20%20%20%20%20%20%20%20settled%3A%20false%2C%5Cn%20%20%20%20%20%20%7D)%5Cn%20%20%20%20%20%20pendingUserSubmittedAt%20%3D%20undefined%5Cn%20%20%20%20%20%20return%5Cn%20%20%20%20%7D%5Cn%5Cn%20%20%20%20const%20request%20%3D%20requests.get(event.requestId)%5Cn%20%20%20%20if%20(!request%20%7C%7C%20request.settled)%20return%5Cn%20%20%20%20if%20(event.type%20%3D%3D%3D%20'request.prepared')%20%7B%5Cn%20%20%20%20%20%20%2F%2F%20%E6%96%B0%E7%94%A8%E6%88%B7%E8%BD%AE%E6%AC%A1%E5%8F%AA%E8%BF%BD%E5%8A%A0%E6%9C%AC%E8%BD%AE%E8%BE%93%E5%85%A5%EF%BC%9B%E5%B7%A5%E5%85%B7%E7%BB%AD%E8%AF%B7%E6%B1%82%E5%8F%AA%E4%BF%9D%E7%95%99%E6%A8%A1%E5%9E%8B%E5%92%8C%E5%B7%A5%E5%85%B7%E9%98%B6%E6%AE%B5%EF%BC%8C%E9%81%BF%E5%85%8D%E9%87%8D%E5%A4%8D%E6%98%BE%E7%A4%BA%E5%8E%9F%E7%94%A8%E6%88%B7%E6%B6%88%E6%81%AF%E3%80%82%5Cn%20%20%20%20%20%20const%20latestUserIndex%20%3D%20event.request.messages.findLastIndex((message)%20%3D%3E%20message.role%20%3D%3D%3D%20'user')%5Cn%20%20%20%20%20%20const%20latestToolIndex%20%3D%20event.request.messages.findLastIndex((message)%20%3D%3E%20message.role%20%3D%3D%3D%20'tool')%5Cn%20%20%20%20%20%20const%20isToolContinuation%20%3D%20latestToolIndex%20%3E%20latestUserIndex%5Cn%20%20%20%20%20%20const%20inputStartIndex%20%3D%20isToolContinuation%20%3F%20latestUserIndex%20%2B%201%20%3A%20latestUserIndex%5Cn%20%20%20%20%20%20const%20indexedMessages%20%3D%20event.request.messages%5Cn%20%20%20%20%20%20%20%20.map((message%2C%20index)%20%3D%3E%20(%7B%20message%2C%20index%20%7D))%5Cn%20%20%20%20%20%20%20%20.filter(%5Cn%20%20%20%20%20%20%20%20%20%20(%7B%20message%2C%20index%20%7D)%20%3D%3E%5Cn%20%20%20%20%20%20%20%20%20%20%20%20!hasPreparedRequest%20%7C%7C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20index%20%3E%3D%20inputStartIndex%20%7C%7C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20message.role%20%3D%3D%3D%20'system'%20%7C%7C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20message.role%20%3D%3D%3D%20'developer'%2C%5Cn%20%20%20%20%20%20%20%20)%5Cn%20%20%20%20%20%20const%20isFirstRequest%20%3D%20!hasPreparedRequest%5Cn%20%20%20%20%20%20const%20traceMessages%20%3D%20indexedMessages.filter(%5Cn%20%20%20%20%20%20%20%20(%7B%20message%20%7D)%20%3D%3E%20message.role%20!%3D%3D%20'tool'%20%26%26%20hasDisplayText(message.content)%2C%5Cn%20%20%20%20%20%20)%5Cn%20%20%20%20%20%20const%20messages%20%3D%20traceMessages.map((%7B%20message%20%7D)%20%3D%3E%20message)%5Cn%20%20%20%20%20%20hasPreparedRequest%20%3D%20true%5Cn%20%20%20%20%20%20const%20inputPrefix%20%3D%20%60%24%7Bevent.requestId%7D%3Ainput%60%5Cn%20%20%20%20%20%20request.inputs%20%3D%20completionToTraceItems(%5Cn%20%20%20%20%20%20%20%20%7B%20messages%2C%20startedAt%3A%20event.timestamp%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20idPrefix%3A%20inputPrefix%2C%5Cn%20%20%20%20%20%20%20%20%20%20includeRequest%3A%20false%2C%5Cn%20%20%20%20%20%20%20%20%20%20includeReasoning%3A%20false%2C%5Cn%20%20%20%20%20%20%20%20%20%20includeToolCalls%3A%20false%2C%5Cn%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20).map((item%2C%20index)%20%3D%3E%20%7B%5Cn%20%20%20%20%20%20%20%20const%20message%20%3D%20messages%5Bindex%5D%5Cn%20%20%20%20%20%20%20%20const%20role%20%3D%20message.role%20%3F%3F%20'message'%5Cn%20%20%20%20%20%20%20%20const%20originalIndex%20%3D%20traceMessages%5Bindex%5D.index%5Cn%20%20%20%20%20%20%20%20const%20observedAt%20%3D%5Cn%20%20%20%20%20%20%20%20%20%20role%20%3D%3D%3D%20'user'%20%26%26%20originalIndex%20%3D%3D%3D%20latestUserIndex%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%3F%20request.userSubmittedAt%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%3A%20isFirstRequest%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%3F%20initialMessageTimes%5BoriginalIndex%5D%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%20%20%3A%20undefined%5Cn%20%20%20%20%20%20%20%20const%20timestamp%20%3D%20observedAt%20%3F%3F%20event.timestamp%5Cn%20%20%20%20%20%20%20%20const%20timeSource%20%3D%5Cn%20%20%20%20%20%20%20%20%20%20observedAt%20%3D%3D%3D%20undefined%20%3F%20'%E8%AF%B7%E6%B1%82%E5%87%86%E5%A4%87%E6%97%B6%E9%A6%96%E6%AC%A1%E8%A7%82%E5%AF%9F'%20%3A%20role%20%3D%3D%3D%20'user'%20%3F%20'%E7%94%A8%E6%88%B7%E6%8F%90%E4%BA%A4'%20%3A%20'%E5%88%9D%E5%A7%8B%E6%B6%88%E6%81%AF%E5%88%9B%E5%BB%BA'%5Cn%20%20%20%20%20%20%20%20return%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20...item%2C%5Cn%20%20%20%20%20%20%20%20%20%20%2F%2F%20completionToTraceItems%20keeps%20explicit%20message%20IDs%20unchanged.%20Prefix%20every%5Cn%20%20%20%20%20%20%20%20%20%20%2F%2F%20request's%20inputs%20here%20so%20a%20fallback%20such%20as%20%60user-0%60%20cannot%20collide%20across%20turns.%5Cn%20%20%20%20%20%20%20%20%20%20id%3A%20%60%24%7BinputPrefix%7D%3A%24%7Bitem.id%7D%60%2C%5Cn%20%20%20%20%20%20%20%20%20%20...labelForRole(role)%2C%5Cn%20%20%20%20%20%20%20%20%20%20%2F%2F%20%E8%AE%B0%E5%BD%95%E5%AE%9E%E9%99%85%E8%A7%82%E6%B5%8B%E6%97%B6%E5%88%BB%EF%BC%9B%E7%BC%BA%E5%B0%91%E5%88%9B%E5%BB%BA%E6%97%B6%E9%97%B4%E6%97%B6%E6%A0%87%E6%98%8E%E8%AF%B7%E6%B1%82%E5%87%86%E5%A4%87%E6%97%B6%E9%A6%96%E6%AC%A1%E8%A7%82%E5%AF%9F%E3%80%82%5Cn%20%20%20%20%20%20%20%20%20%20startTime%3A%20timestamp%2C%5Cn%20%20%20%20%20%20%20%20%20%20endTime%3A%20timestamp%2C%5Cn%20%20%20%20%20%20%20%20%20%20details%3A%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20source%3A%20role%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20input%3A%20message%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20preview%3A%20item.message%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%E6%97%B6%E9%97%B4%E6%9D%A5%E6%BA%90%3A%20timeSource%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20timing%3A%20%7B%20totalMs%3A%200%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20meta%3A%20%7B%20...item.meta%2C%20turnId%3A%20event.turnId%2C%20traceRequestId%3A%20event.requestId%2C%20traceKind%3A%20'input'%2C%20role%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7D%5Cn%20%20%20%20%20%20%7D)%5Cn%20%20%20%20%20%20return%5Cn%20%20%20%20%7D%5Cn%20%20%20%20let%20current%20%3D%20request.stages%5Brequest.stages.length%20-%201%5D%5Cn%20%20%20%20if%20(event.type%20%3D%3D%3D%20'request.chunk')%20%7B%5Cn%20%20%20%20%20%20const%20timestamp%20%3D%20Math.max(current.endTime%2C%20event.timestamp)%5Cn%20%20%20%20%20%20%2F%2F%20%E6%9C%AC%E5%9C%B0%20Provider%20%E5%9B%BA%E5%AE%9A%E8%BE%93%E5%87%BA%20index%3A%200%EF%BC%9B%E7%A9%BA%E7%9A%84%E8%A7%92%E8%89%B2%E5%A3%B0%E6%98%8E%E5%92%8C%E7%94%A8%E9%87%8F%E5%88%86%E7%89%87%E4%B8%8D%E4%BC%9A%E5%88%87%E6%8D%A2%E9%98%B6%E6%AE%B5%E3%80%82%5Cn%20%20%20%20%20%20const%20choice%20%3D%20event.chunk.choices%3F.find((item)%20%3D%3E%20(item.index%20%3F%3F%200)%20%3D%3D%3D%200)%5Cn%20%20%20%20%20%20const%20role%20%3D%20choice%3F.delta%3F.role%20%3F%3F%20choice%3F.message%3F.role%5Cn%20%20%20%20%20%20if%20(typeof%20role%20%3D%3D%3D%20'string')%20request.outputRole%20%3D%20role%5Cn%20%20%20%20%20%20for%20(const%20%5Bfield%2C%20kind%5D%20of%20%5B%5Cn%20%20%20%20%20%20%20%20%5B'reasoning_content'%2C%20'reasoning'%5D%2C%5Cn%20%20%20%20%20%20%20%20%5B'content'%2C%20'response'%5D%2C%5Cn%20%20%20%20%20%20%5D%20as%20const)%20%7B%5Cn%20%20%20%20%20%20%20%20const%20delta%20%3D%20choice%3F.delta%3F.%5Bfield%5D%5Cn%20%20%20%20%20%20%20%20const%20full%20%3D%20choice%3F.message%3F.%5Bfield%5D%5Cn%20%20%20%20%20%20%20%20const%20text%20%3D%20typeof%20delta%20%3D%3D%3D%20'string'%20%26%26%20delta%20%3F%20delta%20%3A%20typeof%20full%20%3D%3D%3D%20'string'%20%3F%20full%20%3A%20''%5Cn%20%20%20%20%20%20%20%20if%20(!text)%20continue%5Cn%20%20%20%20%20%20%20%20if%20(current.kind%20!%3D%3D%20kind)%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20current.endTime%20%3D%20timestamp%5Cn%20%20%20%20%20%20%20%20%20%20current.status%20%3D%20'success'%5Cn%20%20%20%20%20%20%20%20%20%20current%20%3D%20%7B%20kind%2C%20startTime%3A%20timestamp%2C%20endTime%3A%20timestamp%2C%20text%3A%20''%2C%20status%3A%20'running'%20%7D%5Cn%20%20%20%20%20%20%20%20%20%20request.stages.push(current)%5Cn%20%20%20%20%20%20%20%20%7D%5Cn%20%20%20%20%20%20%20%20current.text%20%3D%20typeof%20delta%20%3D%3D%3D%20'string'%20%26%26%20delta%20%3F%20current.text%20%2B%20text%20%3A%20text%5Cn%20%20%20%20%20%20%7D%5Cn%20%20%20%20%20%20current.endTime%20%3D%20timestamp%5Cn%20%20%20%20%7D%20else%20if%20(event.type%20%3D%3D%3D%20'request.ended')%20%7B%5Cn%20%20%20%20%20%20current.endTime%20%3D%20Math.max(current.endTime%2C%20event.completedAt)%5Cn%20%20%20%20%20%20current.status%20%3D%20event.status%5Cn%20%20%20%20%20%20request.settled%20%3D%20true%5Cn%20%20%20%20%7D%5Cn%20%20%7D%5Cn%5Cn%20%20function%20getItems(snapshot%3A%20readonly%20TraceItem%5B%5D)%3A%20TrajectoryItem%5B%5D%20%7B%5Cn%20%20%20%20const%20modelRequests%20%3D%20snapshot.filter((item)%20%3D%3E%20item.type%20%3D%3D%3D%20'model_request')%5Cn%20%20%20%20const%20retainedIds%20%3D%20new%20Set(modelRequests.map((item)%20%3D%3E%20item.meta%3F.traceRequestId))%5Cn%20%20%20%20for%20(const%20%5Bid%2C%20request%5D%20of%20requests)%20%7B%5Cn%20%20%20%20%20%20%2F%2F%20clearHistory%20%E5%90%8E%E6%B8%85%E7%90%86%E5%B7%B2%E7%BB%93%E6%9D%9F%E7%9A%84%E9%98%B6%E6%AE%B5%EF%BC%9B%E5%B0%9A%E6%9C%AA%E5%87%86%E5%A4%87%E5%A5%BD%E8%BE%93%E5%85%A5%E7%9A%84%E6%B4%BB%E8%B7%83%E8%AF%B7%E6%B1%82%E4%BB%8D%E9%9C%80%E4%BF%9D%E7%95%99%E3%80%82%5Cn%20%20%20%20%20%20if%20(request.settled%20%26%26%20!retainedIds.has(id))%20requests.delete(id)%5Cn%20%20%20%20%7D%5Cn%5Cn%20%20%20%20const%20generatedItems%20%3D%20modelRequests.flatMap((item)%20%3D%3E%20%7B%5Cn%20%20%20%20%20%20const%20requestId%20%3D%20item.meta%3F.traceRequestId%5Cn%20%20%20%20%20%20const%20request%20%3D%20typeof%20requestId%20%3D%3D%3D%20'string'%20%3F%20requests.get(requestId)%20%3A%20undefined%5Cn%20%20%20%20%20%20if%20(!request)%20return%20%5Bitem%5D%5Cn%20%20%20%20%20%20const%20stages%20%3D%20request.stages.map((stage%2C%20index)%3A%20TrajectoryItem%20%3D%3E%20%7B%5Cn%20%20%20%20%20%20%20%20const%20config%20%3D%20stageInfo%5Bstage.kind%5D%5Cn%20%20%20%20%20%20%20%20const%20text%20%3D%20stage.text%20%7C%7C%20config.text%5Cn%20%20%20%20%20%20%20%20return%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20id%3A%20%60%24%7Bitem.id%7D%3Astage-%24%7Bindex%7D%60%2C%5Cn%20%20%20%20%20%20%20%20%20%20type%3A%20config.type%2C%5Cn%20%20%20%20%20%20%20%20%20%20...(stage.kind%20%3D%3D%3D%20'waiting'%20%3F%20modelLabel%20%3A%20labelForRole(request.outputRole))%2C%5Cn%20%20%20%20%20%20%20%20%20%20message%3A%20text%2C%5Cn%20%20%20%20%20%20%20%20%20%20startTime%3A%20stage.startTime%2C%5Cn%20%20%20%20%20%20%20%20%20%20endTime%3A%20stage.endTime%2C%5Cn%20%20%20%20%20%20%20%20%20%20details%3A%20%7B%5Cn%20%20%20%20%20%20%20%20%20%20%20%20status%3A%20stage.status%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20source%3A%20stage.kind%20%3D%3D%3D%20'waiting'%20%3F%20requestId%20%3A%20request.outputRole%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20model%3A%20item.details%3F.model%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20preview%3A%20text%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%E9%98%B6%E6%AE%B5%3A%20config.phase%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20...(stage.kind%20%3D%3D%3D%20'waiting'%20%3F%20%7B%20input%3A%20item.details%3F.request%20%7D%20%3A%20%7B%7D)%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20...(stage.kind%20%3D%3D%3D%20'response'%20%3F%20%7B%20output%3A%20text%2C%20usage%3A%20item.details%3F.usage%20%7D%20%3A%20%7B%7D)%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20timing%3A%20%7B%20totalMs%3A%20stage.endTime%20-%20stage.startTime%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20%E8%AF%B7%E6%B1%82%E6%B1%87%E6%80%BB%3A%20%7B%20status%3A%20item.details%3F.status%2C%20usage%3A%20item.details%3F.usage%2C%20timing%3A%20item.details%3F.timing%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20%20%20...(stage.status%20%3D%3D%3D%20'error'%20%7C%7C%20stage.status%20%3D%3D%3D%20'cancelled'%20%3F%20%7B%20error%3A%20item.details%3F.error%20%7D%20%3A%20%7B%7D)%2C%5Cn%20%20%20%20%20%20%20%20%20%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%20%20meta%3A%20%7B%20...item.meta%2C%20stage%3A%20stage.kind%2C%20...(stage.kind%20%3D%3D%3D%20'waiting'%20%3F%20%7B%7D%20%3A%20%7B%20role%3A%20request.outputRole%20%7D)%20%7D%2C%5Cn%20%20%20%20%20%20%20%20%7D%5Cn%20%20%20%20%20%20%7D)%5Cn%20%20%20%20%20%20return%20%5B...request.inputs%2C%20...stages%5D%5Cn%20%20%20%20%7D)%5Cn%20%20%20%20if%20(!initialItems.length)%20return%20generatedItems%5Cn%20%20%20%20if%20(!modelRequests.length)%20return%20%5B...initialItems%5D%5Cn%20%20%20%20const%20hasInitialItems%20%3D%20initialItems.every((initialItem)%20%3D%3E%5Cn%20%20%20%20%20%20generatedItems.some(%5Cn%20%20%20%20%20%20%20%20(item)%20%3D%3E%5Cn%20%20%20%20%20%20%20%20%20%20item.meta%3F.traceKind%20%3D%3D%3D%20'input'%20%26%26%20item.message%20%3D%3D%3D%20initialItem.message%20%26%26%20item.meta%3F.role%20%3D%3D%3D%20'assistant'%2C%5Cn%20%20%20%20%20%20)%2C%5Cn%20%20%20%20)%5Cn%20%20%20%20return%20hasInitialItems%20%3F%20generatedItems%20%3A%20%5B...initialItems%2C%20...generatedItems%5D%5Cn%20%20%7D%5Cn%5Cn%20%20return%20%7B%20record%2C%20getItems%2C%20recordUserSubmitted%2C%20reset%20%7D%5Cn%7D%5Cn%22%7D%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:e[10]||(e[10]=()=>{a.value=!1}),vueCode:n(S)},k({_:2},[u.value?{name:"vue",fn:r(()=>[s(n(u))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),e[26]||(e[26]=g(`<p>示例将对话和运行轨迹放在两个 Tab 中：对话消息区和轨迹区都有固定高度，内容较多时在各自区域内滚动，避免长对话把文档页面整体撑开。</p><p>完整实现请直接查看上方主示例的源码面板。</p><p>Kit 采集器返回的 <code>TraceItem</code> 与 Vanilla Trace 的 <code>TrajectoryItem</code> 使用相同的数据结构，可以直接传给 <code>setItems()</code>。如果应用还注册了 <code>toolPlugin</code>，采集器也会自动收集工具调用、工具结果和失败状态。</p><p><code>streaming-trace.ts</code> 从公开的 <code>request.prepared</code> 事件读取实际输入，使用 <code>completionToTraceItems()</code> 转换消息并按角色设置标签；每次用户发送对应一次模型请求。示例还注册 <code>toolPlugin</code> 查询订单接口的监控指标，Kit 会把工具调用、工具执行结果和后续模型请求一起写入 Trace。示例分别记录欢迎语创建和用户提交的时间，并在时间轴上以点标记展示。Kit 默认从请求消息中排除 <code>metadata</code>，对于未记录创建时间的输入，示例使用首次在请求中观察到的时间，并在详情中标明时间来源。首次收到推理分片时切换到推理阶段，工具调用结束后继续下一次模型请求，首次收到正文分片时切换到回复阶段，请求结束、失败或取消时结束当前阶段。示例 Provider 固定返回 <code>index: 0</code> 的单个 choice。</p><p>这些时间表示客户端观察到的阶段边界，不代表模型服务内部的精确计算时间。示例使用默认的紧凑时间轴收起无事件的空闲间隔，时间轴因此不再全程按实际时间等比例显示；记录详情和时间范围选择仍使用实际时间。各阶段详情中的“请求汇总”保留总耗时、首个 Token 延迟及用量。</p><p>接入自己的模型服务时，替换示例的 <code>responseProvider</code> 并把 <code>abortSignal</code> 传给请求即可，返回值格式见 <a href="./../tools/message.html#responseprovider">useMessage 的 responseProvider</a>。无需在 Provider 中手工调用采集器的 <code>pushChunk()</code> 或 <code>complete()</code>。</p><h2 id="可访问性与设计约束" tabindex="-1">可访问性与设计约束 <a class="header-anchor" href="#可访问性与设计约束" aria-label="Permalink to &quot;可访问性与设计约束&quot;">​</a></h2><p>时间范围选择使用时间轴上的点击和指针拖拽交互；需要清除范围时，可以调用 <code>clearRangeSelection()</code>。键盘操作目前用于单条记录选中，不用于创建时间范围。</p><h3 id="键盘与焦点" tabindex="-1">键盘与焦点 <a class="header-anchor" href="#键盘与焦点" aria-label="Permalink to &quot;键盘与焦点&quot;">​</a></h3><p>时间轴片段和消息记录使用可聚焦按钮渲染，用户可以通过键盘聚焦并使用 Enter 或 Space 触发选中。选中状态通过 <code>aria-pressed</code> 反映。选中后组件会保留当前按钮的键盘焦点，并展开消息内容。</p><h3 id="响应式与长内容" tabindex="-1">响应式与长内容 <a class="header-anchor" href="#响应式与长内容" aria-label="Permalink to &quot;响应式与长内容&quot;">​</a></h3><p>消息区域默认使用单行省略，标签根据内容自适应并限制最大宽度。点击或使用键盘选中消息后会展开完整内容，触屏设备不依赖鼠标悬停也可以查看全文。</p><h2 id="api" tabindex="-1">API <a class="header-anchor" href="#api" aria-label="Permalink to &quot;API&quot;">​</a></h2><h3 id="props" tabindex="-1">Props <a class="header-anchor" href="#props" aria-label="Permalink to &quot;Props&quot;">​</a></h3><p>Trace 是命令式 vanilla 组件，以下 Props 对应 <code>createTrace(options)</code> 的 Options。<code>createTrajectory</code> 是 <code>createTrace</code> 的同义别名。</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> trace</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(options)</span></span></code></pre></div><table tabindex="0"><thead><tr><th>属性名</th><th>说明</th><th>类型</th><th>默认值</th><th>必填</th></tr></thead><tbody><tr><td><code>container</code></td><td>组件挂载容器。</td><td><code>HTMLElement</code></td><td>-</td><td>是</td></tr><tr><td><a href="#基础用法"><code>items</code></a></td><td>要展示的轨迹记录数组。</td><td><code>readonly TrajectoryItem[]</code></td><td>-</td><td>是</td></tr><tr><td><a href="#标签与颜色"><code>labels</code></a></td><td>自定义标签类型、背景色和文字颜色。</td><td><code>Record&lt;string, TrajectoryLabelStyle&gt;</code></td><td>内置类型</td><td>否</td></tr><tr><td><a href="#时间轴与时长"><code>axis</code></a></td><td>指定时间轴范围。</td><td><code>TrajectoryAxisOptions</code></td><td>自动计算</td><td>否</td></tr><tr><td><a href="#时长格式"><code>durationFormat</code></a></td><td>时长显示格式，<code>none</code> 隐藏时长列。</td><td><code>&#39;compact&#39; | &#39;clock&#39; | &#39;none&#39;</code></td><td><code>&#39;compact&#39;</code></td><td>否</td></tr><tr><td><a href="#空状态与时长"><code>formatDuration</code></a></td><td>自定义时长文本，<code>none</code> 时不会调用。</td><td><code>(durationMs, item) =&gt; string</code></td><td>内置格式化</td><td>否</td></tr><tr><td><a href="#空状态与时长"><code>messages</code></a></td><td>空状态文案。</td><td><code>{ empty?: string }</code></td><td><code>&#39;暂无轨迹&#39;</code></td><td>否</td></tr><tr><td><a href="#选中状态与事件"><code>selectedId</code></a></td><td>初始选中的记录 ID。</td><td><code>string | null</code></td><td><code>null</code></td><td>否</td></tr><tr><td><code>renderDetails</code></td><td>自定义选中记录的详情内容，返回 DOM 节点。</td><td><code>TrajectoryDetailsRenderer</code></td><td>内置详情</td><td>否</td></tr><tr><td><a href="#选中状态与事件"><code>onEvent</code></a></td><td>监听记录选中、时间范围选中、更新和错误事件。</td><td><code>(event: TrajectoryEvent) =&gt; void</code></td><td>-</td><td>否</td></tr></tbody></table><h3 id="events" tabindex="-1">Events <a class="header-anchor" href="#events" aria-label="Permalink to &quot;Events&quot;">​</a></h3><p><code>rangeSelect</code> 除了在拖拽时间轴或清除范围时触发，也会在点击时间轴背景区域创建默认范围时触发。</p><table tabindex="0"><thead><tr><th>事件名</th><th>触发时机</th><th>回调参数</th></tr></thead><tbody><tr><td><code>select</code></td><td>用户激活记录，或 <code>select()</code> / <code>clearSelection()</code> 改变选中状态时。</td><td><code>{ type: &#39;select&#39;, itemId, source, item? }</code></td></tr><tr><td><code>rangeSelect</code></td><td>用户点击时间轴背景、拖拽时间轴选择或清除时间范围时。</td><td><code>{ type: &#39;rangeSelect&#39;, range }</code></td></tr><tr><td><code>update</code></td><td>数据或配置更新完成时。</td><td><code>{ type: &#39;update&#39; }</code></td></tr><tr><td><code>error</code></td><td>实例创建成功后，更新数据、配置或重新渲染发生错误时。</td><td><code>{ type: &#39;error&#39;, error }</code></td></tr></tbody></table><p><code>select.source</code> 的值为：</p><table tabindex="0"><thead><tr><th>值</th><th>来源</th></tr></thead><tbody><tr><td><code>timeline</code></td><td>点击上方时间轴。</td></tr><tr><td><code>message</code></td><td>点击下方消息。</td></tr><tr><td><code>api</code></td><td>调用实例方法。</td></tr></tbody></table><p>事件行为说明：</p><ul><li><code>onEvent</code> 的事件对象始终包含 <code>type</code>。</li><li>用户重复点击当前记录时仍会触发 <code>select</code>，用于表示一次交互激活。</li><li>通过 <code>select(id)</code> 选择已经选中的记录时不会重复触发事件。</li><li><code>updateOptions({ selectedId })</code> 属于配置更新，成功后触发 <code>update</code>，不会额外触发 <code>select</code>。</li><li><code>rangeSelect.range</code> 为 <code>null</code> 时表示已清除时间范围；非空时的 <code>startTime</code> 和 <code>endTime</code> 都是毫秒时间戳。</li><li>已选择时间范围时，点击单个时间轴片段会清除范围并切换为单条记录选中；点击消息行不会自动清除时间范围。</li></ul><h3 id="详细信息" tabindex="-1">详细信息 <a class="header-anchor" href="#详细信息" aria-label="Permalink to &quot;详细信息&quot;">​</a></h3><p>选中时间轴片段或消息后，Trace 会在宽屏布局的右侧显示固定高度的紧凑检查器，详情内容超过面板高度时在面板内部滚动，列表不会被详情内容撑高；窄屏会自动切换为上下布局。检查器顶部展示来源、状态和 Token，中间可以展开预览，下面展示请求计时、首个 token 延迟、生成耗时和吞吐量。工具记录还会展示工具名称、输入和输出。点击详情右上角的关闭按钮可以隐藏检查器并清除当前单条记录选中状态。</p><p>通过 <code>details</code> 传入结构化数据：</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">{</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  id</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;read-file&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;tool_call&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  message</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;读取项目 README&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  startTime</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1000</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  endTime</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">2250</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  details</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    source</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;请求 #1&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    status</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;success&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    preview</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;读取项目 README&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    model</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;DeepSeek-V3&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    tool</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">      name</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;read_file&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">      input</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">path</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;README.md&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">      output</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">lines</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">42</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    },</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    usage</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">inputTokens</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">120</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">outputTokens</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">35</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">    timing</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: { </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">totalMs</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1250</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">ttftMs</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">820</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">generationMs</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">430</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">throughput</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">81.4</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><code>details</code> 中的标准字段会被优先按结构化方式展示；其他字段也会自动显示。<code>meta</code> 中的字段不会在详情面板中渲染，适合放置 <code>requestId</code>、traceId 或供宿主应用关联的自定义数据。</p><p>Trace 是原生 DOM 组件，不提供 Vue Slots；需要扩展时间轴详情时使用 <code>renderDetails</code>，<code>meta</code> 仍可保存宿主应用需要关联的业务数据。</p><h3 id="methods-expose" tabindex="-1">Methods / Expose <a class="header-anchor" href="#methods-expose" aria-label="Permalink to &quot;Methods / Expose&quot;">​</a></h3><table tabindex="0"><thead><tr><th>方法名</th><th>说明</th><th>签名</th></tr></thead><tbody><tr><td><code>setItems</code></td><td>替换记录，并重新计算时间轴范围和每条记录的时长；如果当前选中 ID 不在新记录中，会清除选中状态。</td><td><code>(items: readonly TrajectoryItem[]) =&gt; void</code></td></tr><tr><td><code>select</code></td><td>选中指定记录，传入 <code>null</code> 清除选中。</td><td><code>(id: string | null) =&gt; void</code></td></tr><tr><td><code>clearSelection</code></td><td>清除当前选中记录。</td><td><code>() =&gt; void</code></td></tr><tr><td><code>getSelectedId</code></td><td>获取当前选中的记录 ID。</td><td><code>() =&gt; string | null</code></td></tr><tr><td><code>getSelectedRange</code></td><td>获取当前选中的时间范围，返回归一化后的毫秒时间戳。</td><td><code>() =&gt; TrajectoryRangeSelection | null</code></td></tr><tr><td><code>clearRangeSelection</code></td><td>清除当前时间范围选中状态。</td><td><code>() =&gt; void</code></td></tr><tr><td><code>updateOptions</code></td><td>更新配置并重新渲染。</td><td><code>(options: TrajectoryUpdateOptions) =&gt; void</code></td></tr><tr><td><code>destroy</code></td><td>移除组件创建的 DOM 和事件监听。</td><td><code>() =&gt; void</code></td></tr></tbody></table><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">select</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;complete&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">clearSelection</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getSelectedRange</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">clearRangeSelection</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setItems</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(nextItems)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">updateOptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ durationFormat: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;clock&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">destroy</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span></code></pre></div><p><code>setItems</code> 成功后会触发 <code>update</code>。宿主如果维护了选中记录详情，应在 <code>update</code> 回调中通过 <code>getSelectedId()</code> 重新读取选中 ID，并在返回 <code>null</code> 时清除详情。</p><p><code>updateOptions</code> 中未传入的 <code>labels</code>、<code>axis</code> 和 <code>messages</code> 分组会保留原配置；传入分组会整体替换，传入空对象即可恢复该分组的默认行为。</p><h3 id="types" tabindex="-1">Types <a class="header-anchor" href="#types" aria-label="Permalink to &quot;Types&quot;">​</a></h3><p>以下类型从 <code>@opentiny/tiny-robot/vanilla</code> 导出。</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTime</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Date</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> id</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> label</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> message</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> startTime</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTime</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> endTime</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTime</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> color</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> textColor</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> details</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItemDetails</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> meta</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Record</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">unknown</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryLabelStyle</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> text</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> color</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> textColor</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryAxisOptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> startTime</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTime</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> endTime</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTime</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> compact</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> boolean</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItemStatus</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;pending&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;running&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;success&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;error&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;cancelled&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryToolDetails</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> name</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> input</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> output</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItemDetails</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> status</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItemStatus</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> source</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> request</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> model</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> tool</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryToolDetails</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> preview</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> input</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> output</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> usage</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryUsageDetails</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> timing</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTimingDetails</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> error</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> [</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">key</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryUsageDetails</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> inputTokens</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> outputTokens</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> reasoningTokens</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> totalTokens</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> [</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">key</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTimingDetails</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> totalMs</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> firstTokenAt</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTime</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> completedAt</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryTime</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> ttftMs</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> generationMs</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> throughput</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> [</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">key</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">]</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> unknown</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryFormatDuration</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">durationMs</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">item</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryDurationFormat</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;compact&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;clock&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;none&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryMessages</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> empty</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryOptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> container</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> HTMLElement</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> items</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">[]</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> labels</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Readonly</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">Record</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">TrajectoryLabelStyle</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;&gt;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> axis</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryAxisOptions</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> durationFormat</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryDurationFormat</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> formatDuration</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryFormatDuration</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> messages</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Partial</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">TrajectoryMessages</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> selectedId</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> renderDetails</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryDetailsRenderer</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> onEvent</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">event</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryEvent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryDetailsRenderContext</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> document</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Document</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> item</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryDetailsRenderer</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">context</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryDetailsRenderContext</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Node</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryUpdateOptions</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Partial</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">Omit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">TrajectoryOptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;container&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;items&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;&gt;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectorySelectSource</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;timeline&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;message&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;api&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryRangeSelection</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> startTime</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> endTime</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> number</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryEvent</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  |</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;select&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> itemId</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> source</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectorySelectSource</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> item</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  |</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;rangeSelect&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">; </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> range</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryRangeSelection</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  |</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;update&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  |</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;error&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">; </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> error</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Error</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryInstance</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> setItems</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">items</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">[]) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> select</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">id</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> clearSelection</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> getSelectedId</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> getSelectedRange</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryRangeSelection</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> clearRangeSelection</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> updateOptions</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">options</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryUpdateOptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> destroy</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><code>label</code> 和 <code>message</code> 支持任意值。字符串、数字、布尔值和 bigint 会直接显示；其他值会优先转换为 JSON 文本。循环引用或其他无法 JSON 序列化的值会回退到 <code>String(value)</code>，如果仍无法转换则显示 <code>[unserializable]</code>。复杂工具调用结果建议由宿主先提取摘要或转换为可读文本后再传入。</p><h3 id="css-variables" tabindex="-1">CSS Variables <a class="header-anchor" href="#css-variables" aria-label="Permalink to &quot;CSS Variables&quot;">​</a></h3><table tabindex="0"><thead><tr><th>变量名</th><th>说明</th><th>默认值</th></tr></thead><tbody><tr><td><code>--tr-trajectory-bg</code></td><td>组件背景颜色。</td><td><code>#ffffff</code></td></tr><tr><td><code>--tr-trajectory-text</code></td><td>主文字颜色。</td><td><code>#191919</code></td></tr><tr><td><code>--tr-trajectory-muted</code></td><td>次要文字和时长颜色。</td><td><code>#595959</code></td></tr><tr><td><code>--tr-trajectory-track</code></td><td>时间轴轨道背景。</td><td><code>#eef2f7</code></td></tr><tr><td><code>--tr-trajectory-hover</code></td><td>hover 背景颜色。</td><td><code>#f8fafc</code></td></tr><tr><td><code>--tr-trajectory-selected</code></td><td>选中消息背景。</td><td><code>#eff6ff</code></td></tr><tr><td><code>--tr-trajectory-selected-border</code></td><td>选中时间轴边框。</td><td><code>#93c5fd</code></td></tr></tbody></table><p>文字颜色默认复用项目已有的 Vanilla Theme；暗色主题下轨道、hover 和选中态也会跟随已有主题变量变化。</p><p>组件会自动接入 Vanilla Theme。<code>configureVanillaTheme({ colorMode: &#39;dark&#39; })</code> 的配置作用域是传入的 <code>Document</code>（省略时使用当前文档），同一文档中已接入 Vanilla Theme 的 Trace、QuickAssist 等组件都会同步切换主题；它不会只修改某一个 Trace。若只需要调整单个 Trace，请在其挂载容器上覆盖上述 CSS 变量。</p><h2 id="交互与限制" tabindex="-1">交互与限制 <a class="header-anchor" href="#交互与限制" aria-label="Permalink to &quot;交互与限制&quot;">​</a></h2><ul><li>当前版本是单轴模型；重叠记录会在同一条主时间轴内叠加显示，不支持独立的多轴时间范围。</li><li><code>endTime</code> 必须大于等于 <code>startTime</code>；相同时间点会使用最小可见宽度显示。</li><li><code>axis</code> 可以只配置 <code>startTime</code> 或 <code>endTime</code>；另一侧会根据数据范围计算。</li><li>记录按照传入数组顺序渲染，建议开发者按时间顺序传入数据。</li><li>时间轴片段颜色来自单条记录或标签类型配置。</li><li><code>none</code> 模式只隐藏时长列，不影响时间轴的时间计算。</li><li>组件不依赖任何框架，可以直接在原生 HTML、Vue、React 或其他宿主中使用。</li></ul>`,45))])}}});export{J as __pageData,Y as default};
