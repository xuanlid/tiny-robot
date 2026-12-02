const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/chunks/conversation.gcJHOXSv.js","assets/chunks/style.DRK4x9uv.js","assets/chunks/framework.ByLjY7oa.js","assets/chunks/duration-format.UmGQPYfO.js","assets/chunks/labels-custom.BYguIQS5.js","assets/chunks/labels-default.DP9aqJmK.js","assets/chunks/basic.CgkEU4Uk.js"])))=>i.map(i=>d[i]);
import{aD as d,bQ as r,aZ as T,aL as A,v as f,H as F,bL as k,bB as o,J as i,bk as a,bJ as n,G as c,w as l,I as h,b7 as y,aU as B}from"./chunks/framework.ByLjY7oa.js";import{L as g,N as E}from"./chunks/index.BnbXBq7J.js";const D=`<template>
  <div class="trace-event-types-demo">
    <div class="trace-event-types-demo__controls">
      <button type="button" :disabled="visibleRoundCount >= rounds.length" @click="advanceRound">
        {{ visibleRoundCount >= rounds.length ? '会话已完成' : '新增一轮对话' }}
      </button>
      <button type="button" @click="restart">重新开始</button>
      <span>已完成 {{ visibleRoundCount }} / {{ rounds.length }} 轮对话</span>
    </div>

    <div ref="container" class="trace-event-types-demo__trace" />

    <p class="trace-event-types-demo__active" aria-live="polite">
      当前模拟：{{ labels[activeItem.type]?.text ?? activeItem.type }} · {{ activeItem.message }}
    </p>

    <div v-if="selectedItem" class="trace-event-types-demo__detail" aria-live="polite">
      <strong>{{ labels[selectedItem.type]?.text ?? selectedItem.type }}</strong>
      <span>{{ selectedItem.message }}</span>
    </div>
    <p v-else class="trace-event-types-demo__hint">点击记录查看完整的 Agent 事件内容。</p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createTrace, type TrajectoryInstance, type TrajectoryItem } from '@opentiny/tiny-robot/vanilla'
import '@opentiny/tiny-robot/vanilla/style.css'

const container = ref<HTMLElement>()
const selectedItem = ref<TrajectoryItem>()
const visibleRoundCount = ref(0)
let trace: TrajectoryInstance | undefined

const labels = {
  session_status: {
    text: 'session_status',
    color: '#e0f2fe',
    textColor: '#0369a1',
  },
  message: {
    text: 'message',
    color: '#dcfce7',
    textColor: '#15803d',
  },
  model_request_start: {
    text: 'model_request_start',
    color: 'linear-gradient(90deg, #dbeafe 0%, #e0e7ff 100%)',
    textColor: '#4338ca',
  },
  reasoning: {
    text: 'reasoning',
    color: 'linear-gradient(90deg, #ede9fe 0%, #fce7f3 100%)',
    textColor: 'linear-gradient(90deg, #7c3aed 0%, #db2777 100%)',
  },
  tool_call: {
    text: 'tool_call',
    color: 'linear-gradient(90deg, #ffedd5 0%, #fef3c7 100%)',
    textColor: '#c2410c',
  },
  tool_call_output: {
    text: 'tool_call_output',
    color: 'linear-gradient(90deg, #cffafe 0%, #dbeafe 100%)',
    textColor: '#0369a1',
  },
  Agent: {
    text: 'Agent',
    color: 'linear-gradient(90deg, #dcfce7 0%, #d1fae5 100%)',
    textColor: '#047857',
  },
}

const sessionItem: TrajectoryItem = {
  id: 'session-start',
  type: 'session_status',
  message: 'Session started · timezone=America/Los_Angeles · workspace and tools are ready',
  startTime: 0,
  endTime: 180,
}

const rounds: TrajectoryItem[][] = [
  [
    {
      id: 'round-1-message',
      type: 'message',
      message: '你好',
      startTime: 180,
      endTime: 520,
    },
    {
      id: 'round-1-model-request',
      type: 'model_request_start',
      message: 'model request started · turn=1 · no tool call required',
      startTime: 520,
      endTime: 760,
    },
    {
      id: 'round-1-reasoning',
      type: 'reasoning',
      message: 'The user said hello, so I will send a short greeting and wait for the next request.',
      startTime: 760,
      endTime: 1260,
    },
    {
      id: 'round-1-tool-call',
      type: 'tool_call',
      message: 'session_context {}',
      startTime: 1260,
      endTime: 1660,
    },
    {
      id: 'round-1-tool-output',
      type: 'tool_call_output',
      message: 'session_context → timezone=America/Los_Angeles · tools=ready',
      startTime: 1660,
      endTime: 1840,
    },
    {
      id: 'round-1-agent',
      type: 'Agent',
      message: '你好！有什么可以帮你？我可以帮你处理代码、文件、文档或数据分析等任务。',
      startTime: 1840,
      endTime: 2140,
    },
  ],
  [
    {
      id: 'round-2-message',
      type: 'message',
      message: '今天天气怎么样',
      startTime: 2140,
      endTime: 2440,
    },
    {
      id: 'round-2-model-request',
      type: 'model_request_start',
      message: 'model request started · turn=2 · location is not available',
      startTime: 2440,
      endTime: 2660,
    },
    {
      id: 'round-2-reasoning',
      type: 'reasoning',
      message: 'I do not know the user location yet, so I need to ask for a city before searching the weather.',
      startTime: 2660,
      endTime: 3040,
    },
    {
      id: 'round-2-tool-call',
      type: 'tool_call',
      message:
        'ask_user_question {"questions":[{"id":"location","header":"城市","question":"你想查询哪个城市的天气？"}]}',
      startTime: 3040,
      endTime: 3900,
    },
    {
      id: 'round-2-tool-output',
      type: 'tool_call_output',
      message: 'ask_user_question → waiting for the user to provide a city',
      startTime: 3900,
      endTime: 4100,
    },
    {
      id: 'round-2-agent',
      type: 'Agent',
      message: '你想查询哪个城市的天气？',
      startTime: 4100,
      endTime: 4460,
    },
  ],
  [
    {
      id: 'round-3-message',
      type: 'message',
      message: '西安',
      startTime: 4460,
      endTime: 4620,
    },
    {
      id: 'round-3-model-request',
      type: 'model_request_start',
      message: 'model request started · turn=3 · location=西安',
      startTime: 4620,
      endTime: 4840,
    },
    {
      id: 'round-3-reasoning',
      type: 'reasoning',
      message: '用户已提供城市。我会先搜索西安今天的天气，再抓取可靠来源核对温度和降水信息。',
      startTime: 4840,
      endTime: 5200,
    },
    {
      id: 'round-3-agent',
      type: 'Agent',
      message: 'User said 西安 (Xi’an). Let me search the web for Xi’an weather today.',
      startTime: 5200,
      endTime: 5480,
    },
    {
      id: 'round-3-search-call',
      type: 'tool_call',
      message: 'web_search {"queries":["西安 今天 天气 预报","Xi\\'an weather today"]}',
      startTime: 5480,
      endTime: 5900,
    },
    {
      id: 'round-3-search-output',
      type: 'tool_call_output',
      message: 'web_search → found weather.com.cn and local meteorological results',
      startTime: 5900,
      endTime: 6120,
    },
    {
      id: 'round-3-fetch-call',
      type: 'tool_call',
      message: 'web_fetch {"url":"https://www.weather.com.cn/weather1d/101110101.shtml"}',
      startTime: 6120,
      endTime: 6560,
    },
    {
      id: 'round-3-fetch-output',
      type: 'tool_call_output',
      message: 'web_fetch → 西安：晴间多云，3°C–12°C，西北风 3 级；来源时间：今日 08:00',
      startTime: 6560,
      endTime: 6760,
    },
    {
      id: 'round-3-final-agent',
      type: 'Agent',
      message:
        '西安今天以晴间多云为主，气温约 3°C–12°C，西北风 3 级。早晚温差较大，建议分层穿衣；外出前可再确认实时降水信息。',
      startTime: 6760,
      endTime: 7240,
    },
  ],
]

const visibleItems = (): TrajectoryItem[] => [sessionItem, ...rounds.slice(0, visibleRoundCount.value).flat()]

const activeItem = ref<TrajectoryItem>(sessionItem)

function updateVisibleRounds(nextCount: number): void {
  visibleRoundCount.value = nextCount
  const nextItems = visibleItems()
  activeItem.value = nextItems[nextItems.length - 1] ?? sessionItem
  trace?.setItems(nextItems)
}

function advanceRound(): void {
  if (visibleRoundCount.value < rounds.length) updateVisibleRounds(visibleRoundCount.value + 1)
}

function restart(): void {
  selectedItem.value = undefined
  updateVisibleRounds(0)
}

onMounted(() => {
  trace = createTrace({
    container: container.value!,
    durationFormat: 'none',
    labels,
    items: visibleItems(),
    onEvent: (event) => {
      if (event.type === 'select') selectedItem.value = event.item
    },
  })
})

onBeforeUnmount(() => trace?.destroy())
<\/script>

<style scoped>
.trace-event-types-demo {
  width: 100%;
}

.trace-event-types-demo__trace {
  width: 100%;
  height: 300px;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--vp-c-bg);
}

.trace-event-types-demo__controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-event-types-demo__controls button {
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}

.trace-event-types-demo__controls button:disabled {
  cursor: default;
  opacity: 0.6;
}

.trace-event-types-demo__active {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-event-types-demo__detail,
.trace-event-types-demo__hint {
  display: flex;
  gap: 8px;
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.trace-event-types-demo__detail strong {
  color: var(--vp-c-text-1);
  white-space: nowrap;
}
</style>
`,_=`<template>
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
`,x=`<template><div ref="container" class="trace-labels-vue-demo" /></template>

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
`,I=`<template><div ref="container" class="trace-labels-vue-demo" /></template>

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
`,j=`<template>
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
`,P=JSON.parse('{"title":"Trace 轨迹","description":"","frontmatter":{"outline":[1,3]},"headers":[],"relativePath":"components/trace.md","filePath":"components/trace.md"}'),q={name:"components/trace.md"},M=Object.assign(q,{setup(w){const u=y();d(async()=>{u.value=(await r(async()=>{const{default:t}=await import("./chunks/conversation.gcJHOXSv.js");return{default:t}},__vite__mapDeps([0,1,2]))).default});const m=y();d(async()=>{m.value=(await r(async()=>{const{default:t}=await import("./chunks/duration-format.UmGQPYfO.js");return{default:t}},__vite__mapDeps([3,2,1]))).default});const v=y();d(async()=>{v.value=(await r(async()=>{const{default:t}=await import("./chunks/labels-custom.BYguIQS5.js");return{default:t}},__vite__mapDeps([4,1,2]))).default});const b=y();d(async()=>{b.value=(await r(async()=>{const{default:t}=await import("./chunks/labels-default.DP9aqJmK.js");return{default:t}},__vite__mapDeps([5,1,2]))).default});const e=B(!0),C=y();return d(async()=>{C.value=(await r(async()=>{const{default:t}=await import("./chunks/basic.CgkEU4Uk.js");return{default:t}},__vite__mapDeps([6,1,2]))).default}),(t,s)=>{const p=T("ClientOnly");return A(),f("div",null,[s[5]||(s[5]=F(`<h1 id="trace-轨迹" tabindex="-1">Trace 轨迹 <a class="header-anchor" href="#trace-轨迹" aria-label="Permalink to &quot;Trace 轨迹&quot;">​</a></h1><p>Trace 是一个与框架无关的单轴轨迹组件，使用原生 DOM 展示按时间排列的执行记录。它适合展示 Agent 执行步骤、任务流程、请求过程和操作日志等内容。</p><p>组件上方是由各条记录颜色组成的时间轴，下方每条记录包含标签、消息和可选的时长。</p><p><a href="#基础用法">立即体验</a></p><h2 id="概览" tabindex="-1">概览 <a class="header-anchor" href="#概览" aria-label="Permalink to &quot;概览&quot;">​</a></h2><h3 id="适用场景" tabindex="-1">适用场景 <a class="header-anchor" href="#适用场景" aria-label="Permalink to &quot;适用场景&quot;">​</a></h3><ul><li>展示 Agent 或任务的执行步骤和耗时。</li><li>展示请求、工具调用、数据处理等按时间排列的过程。</li><li>在原生 HTML 或任意框架宿主中嵌入轻量级轨迹视图。</li></ul><h2 id="安装与引入" tabindex="-1">安装与引入 <a class="header-anchor" href="#安装与引入" aria-label="Permalink to &quot;安装与引入&quot;">​</a></h2><h3 id="npm-esm" tabindex="-1">NPM / ESM <a class="header-anchor" href="#npm-esm" aria-label="Permalink to &quot;NPM / ESM&quot;">​</a></h3><div class="language-bash vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">bash</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">npm</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> install</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> @opentiny/tiny-robot</span></span></code></pre></div><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createTrace } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@opentiny/tiny-robot/vanilla&#39;</span></span>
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
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;/</span><span style="--shiki-light:#22863A;--shiki-dark:#85E89D;">script</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;</span></span></code></pre></div><p>将 <code>VERSION</code> 替换为实际发布版本。UMD 脚本提供 <code>window.TinyRobotVanilla.createTrace</code> 和 <code>window.TinyRobotVanilla.createTrajectory</code>。</p><h2 id="用法示例" tabindex="-1">用法示例 <a class="header-anchor" href="#用法示例" aria-label="Permalink to &quot;用法示例&quot;">​</a></h2><h3 id="基础用法" tabindex="-1">基础用法 <a class="header-anchor" href="#基础用法" aria-label="Permalink to &quot;基础用法&quot;">​</a></h3><p>下面的 Demo 展示最小配置和运行效果，源码面板中可以查看完整实现。</p>`,23)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"基础轨迹",description:"使用最小配置渲染两条轨迹记录。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[0]||(s[0]=()=>{e.value=!1}),vueCode:a(j)},c({_:2},[C.value?{name:"vue",fn:n(()=>[i(a(C))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[6]||(s[6]=F(`<p>点击时间轴片段或消息可以查看选中状态；事件监听和程序化选中方式见 <a href="#events">Events</a> 与 <a href="#methods-expose">Methods / Expose</a>。</p><p>数字时间使用毫秒。<code>Date</code> 和 ISO 时间字符串也可以直接传入：</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">{</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  startTime</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">new</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Date</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;2026-11-19T10:00:00.000Z&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">),</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  endTime</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;2026-11-19T10:00:01.200Z&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><h3 id="标签与颜色" tabindex="-1">标签与颜色 <a class="header-anchor" href="#标签与颜色" aria-label="Permalink to &quot;标签与颜色&quot;">​</a></h3><p><code>type</code> 用于匹配标签类型的默认样式，组件内置 <code>info</code>、<code>success</code>、<code>warning</code>、<code>error</code> 和 <code>analysis</code> 类型。</p><h4 id="默认标签颜色" tabindex="-1">默认标签颜色 <a class="header-anchor" href="#默认标签颜色" aria-label="Permalink to &quot;默认标签颜色&quot;">​</a></h4><p>只配置 <code>type</code>、不配置颜色时，组件使用内置的浅色标签和时间轴颜色。</p>`,7)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"默认标签颜色",description:"只配置 type 时，使用组件内置的浅色标签和时间轴颜色。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[1]||(s[1]=()=>{e.value=!1}),vueCode:a(I)},c({_:2},[b.value?{name:"vue",fn:n(()=>[i(a(b))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[7]||(s[7]=l("h4",{id:"自定义标签颜色",tabindex:"-1"},[h("自定义标签颜色 "),l("a",{class:"header-anchor",href:"#自定义标签颜色","aria-label":'Permalink to "自定义标签颜色"'},"​")],-1)),s[8]||(s[8]=l("p",null,[h("可以通过 "),l("code",null,"labels"),h(" 增加新的类型，也可以为单条数据覆盖 "),l("code",null,"color"),h(" 和 "),l("code",null,"textColor"),h("。Demo 的源码面板中可以查看完整配置。")],-1)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"自定义标签颜色",description:"通过 labels 增加自定义类型，并支持渐变背景和渐变文字。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[2]||(s[2]=()=>{e.value=!1}),vueCode:a(x)},c({_:2},[v.value?{name:"vue",fn:n(()=>[i(a(v))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[9]||(s[9]=F(`<h4 id="颜色优先级" tabindex="-1">颜色优先级 <a class="header-anchor" href="#颜色优先级" aria-label="Permalink to &quot;颜色优先级&quot;">​</a></h4><div class="language-text vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">text</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>item.color / item.textColor</span></span>
<span class="line"><span>  &gt; labels[item.type].color / labels[item.type].textColor</span></span>
<span class="line"><span>  &gt; 内置类型颜色</span></span>
<span class="line"><span>  &gt; 未知类型的默认灰色</span></span></code></pre></div><p>颜色值支持普通 CSS 颜色和 CSS 渐变。渐变文字通过 <code>textColor</code> 传入 <code>linear-gradient(...)</code> 即可。</p><h3 id="时间轴与时长" tabindex="-1">时间轴与时长 <a class="header-anchor" href="#时间轴与时长" aria-label="Permalink to &quot;时间轴与时长&quot;">​</a></h3><p>时间轴范围默认取所有数据的最早开始时间和最晚结束时间，也可以通过 <code>axis.startTime</code> 和 <code>axis.endTime</code> 指定范围。单轴允许时间区间重叠，重叠记录会自动排列到不同的时间轴层级，保证每条记录都可以从时间轴点击选中。与轴范围相交的记录会裁剪到轴范围内显示，但消息列表中的时长仍按原始 <code>startTime</code> 和 <code>endTime</code> 计算；完全位于轴范围之外的记录只保留在消息列表中，不显示时间轴片段。时间轴只展示颜色轨道，不展示时间刻度文字。</p><p>当 <code>axis.startTime</code> 和 <code>axis.endTime</code> 相同时，相交记录会以居中的点标记显示。</p><h4 id="时长格式" tabindex="-1">时长格式 <a class="header-anchor" href="#时长格式" aria-label="Permalink to &quot;时长格式&quot;">​</a></h4><p>可以在下方 Demo 中切换三种时长格式，记录内容保持不变，方便直接比较显示效果：</p><ul><li><code>compact</code>：适合快速扫描，显示 <code>420ms</code>、<code>1.2s</code> 和 <code>1m 5s</code>。</li><li><code>clock</code>：适合需要统一时分秒格式的场景，显示 <code>00:00:00</code>。</li><li><code>none</code>：隐藏右侧时长，消息区域自动占满。</li></ul>`,9)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"时长格式",description:"在同一条轨迹中切换 compact、clock 和 none。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[3]||(s[3]=()=>{e.value=!1}),vueCode:a(_)},c({_:2},[m.value?{name:"vue",fn:n(()=>[i(a(m))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[10]||(s[10]=l("h3",{id:"典型场景",tabindex:"-1"},[h("典型场景 "),l("a",{class:"header-anchor",href:"#典型场景","aria-label":'Permalink to "典型场景"'},"​")],-1)),s[11]||(s[11]=l("p",null,"下面的 Demo 展示多轮会话，包括用户消息、模型请求、推理摘要、工具调用、工具结果和最终回复，并支持按轮次追加对话。",-1)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"综合场景",description:"按轮次追加真实会话，并展示多种事件标签和渐变样式。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[4]||(s[4]=()=>{e.value=!1}),vueCode:a(D)},c({_:2},[u.value?{name:"vue",fn:n(()=>[i(a(u))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[12]||(s[12]=F(`<h2 id="可访问性与设计约束" tabindex="-1">可访问性与设计约束 <a class="header-anchor" href="#可访问性与设计约束" aria-label="Permalink to &quot;可访问性与设计约束&quot;">​</a></h2><h3 id="键盘与焦点" tabindex="-1">键盘与焦点 <a class="header-anchor" href="#键盘与焦点" aria-label="Permalink to &quot;键盘与焦点&quot;">​</a></h3><p>时间轴片段和消息记录使用可聚焦按钮渲染，用户可以通过键盘聚焦并使用 Enter 或 Space 触发选中。选中状态通过 <code>aria-pressed</code> 反映。选中后组件会保留当前按钮的键盘焦点，并展开消息内容。</p><h3 id="响应式与长内容" tabindex="-1">响应式与长内容 <a class="header-anchor" href="#响应式与长内容" aria-label="Permalink to &quot;响应式与长内容&quot;">​</a></h3><p>消息区域默认使用单行省略，标签根据内容自适应并限制最大宽度。点击或使用键盘选中消息后会展开完整内容，触屏设备不依赖鼠标悬停也可以查看全文。</p><h2 id="api" tabindex="-1">API <a class="header-anchor" href="#api" aria-label="Permalink to &quot;API&quot;">​</a></h2><h3 id="props" tabindex="-1">Props <a class="header-anchor" href="#props" aria-label="Permalink to &quot;Props&quot;">​</a></h3><p>Trace 是命令式 vanilla 组件，以下 Props 对应 <code>createTrace(options)</code> 的 Options。<code>createTrajectory</code> 是 <code>createTrace</code> 的同义别名。</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> trace</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createTrace</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(options)</span></span></code></pre></div><table tabindex="0"><thead><tr><th>属性名</th><th>说明</th><th>类型</th><th>默认值</th><th>必填</th></tr></thead><tbody><tr><td><code>container</code></td><td>组件挂载容器。</td><td><code>HTMLElement</code></td><td>-</td><td>是</td></tr><tr><td><code>items</code></td><td>要展示的轨迹记录数组。</td><td><code>readonly TrajectoryItem[]</code></td><td>-</td><td>是</td></tr><tr><td><code>labels</code></td><td>自定义标签类型、背景色和文字颜色。</td><td><code>Record&lt;string, TrajectoryLabelStyle&gt;</code></td><td>内置类型</td><td>否</td></tr><tr><td><code>axis</code></td><td>指定时间轴范围。</td><td><code>TrajectoryAxisOptions</code></td><td>自动计算</td><td>否</td></tr><tr><td><code>durationFormat</code></td><td>时长显示格式，<code>none</code> 隐藏时长列。</td><td><code>&#39;compact&#39; | &#39;clock&#39; | &#39;none&#39;</code></td><td><code>&#39;compact&#39;</code></td><td>否</td></tr><tr><td><code>formatDuration</code></td><td>自定义时长文本，<code>none</code> 时不会调用。</td><td><code>(durationMs, item) =&gt; string</code></td><td>内置格式化</td><td>否</td></tr><tr><td><code>messages</code></td><td>空状态文案。</td><td><code>{ empty?: string }</code></td><td><code>&#39;暂无轨迹&#39;</code></td><td>否</td></tr><tr><td><code>selectedId</code></td><td>初始选中的记录 ID。</td><td><code>string | null</code></td><td><code>null</code></td><td>否</td></tr><tr><td><code>onEvent</code></td><td>监听选中、更新和错误事件。</td><td><code>(event: TrajectoryEvent) =&gt; void</code></td><td>-</td><td>否</td></tr></tbody></table><h3 id="events" tabindex="-1">Events <a class="header-anchor" href="#events" aria-label="Permalink to &quot;Events&quot;">​</a></h3><table tabindex="0"><thead><tr><th>事件名</th><th>触发时机</th><th>回调参数</th></tr></thead><tbody><tr><td><code>select</code></td><td>用户激活记录，或 <code>select()</code> / <code>clearSelection()</code> 改变选中状态时。</td><td><code>{ type: &#39;select&#39;, itemId, source, item? }</code></td></tr><tr><td><code>update</code></td><td>数据或配置更新完成时。</td><td><code>{ type: &#39;update&#39; }</code></td></tr><tr><td><code>error</code></td><td>实例创建成功后，更新数据、配置或重新渲染发生错误时。</td><td><code>{ type: &#39;error&#39;, error }</code></td></tr></tbody></table><p><code>select.source</code> 的值为：</p><table tabindex="0"><thead><tr><th>值</th><th>来源</th></tr></thead><tbody><tr><td><code>timeline</code></td><td>点击上方时间轴。</td></tr><tr><td><code>message</code></td><td>点击下方消息。</td></tr><tr><td><code>api</code></td><td>调用实例方法。</td></tr></tbody></table><p>事件行为说明：</p><ul><li><code>onEvent</code> 的事件对象始终包含 <code>type</code>。</li><li>用户重复点击当前记录时仍会触发 <code>select</code>，用于表示一次交互激活。</li><li>通过 <code>select(id)</code> 选择已经选中的记录时不会重复触发事件。</li><li><code>updateOptions({ selectedId })</code> 属于配置更新，成功后触发 <code>update</code>，不会额外触发 <code>select</code>。</li></ul><h3 id="slots" tabindex="-1">Slots <a class="header-anchor" href="#slots" aria-label="Permalink to &quot;Slots&quot;">​</a></h3><p>Trace 是原生 DOM 组件，不提供 Vue Slots。需要扩展内容时，请通过宿主容器或 <code>meta</code> 数据实现应用层展示。</p><h3 id="methods-expose" tabindex="-1">Methods / Expose <a class="header-anchor" href="#methods-expose" aria-label="Permalink to &quot;Methods / Expose&quot;">​</a></h3><table tabindex="0"><thead><tr><th>方法名</th><th>说明</th><th>签名</th></tr></thead><tbody><tr><td><code>setItems</code></td><td>替换记录，并重新计算时间轴范围和每条记录的时长；如果当前选中 ID 不在新记录中，会清除选中状态。</td><td><code>(items: readonly TrajectoryItem[]) =&gt; void</code></td></tr><tr><td><code>select</code></td><td>选中指定记录，传入 <code>null</code> 清除选中。</td><td><code>(id: string | null) =&gt; void</code></td></tr><tr><td><code>clearSelection</code></td><td>清除当前选中记录。</td><td><code>() =&gt; void</code></td></tr><tr><td><code>getSelectedId</code></td><td>获取当前选中的记录 ID。</td><td><code>() =&gt; string | null</code></td></tr><tr><td><code>updateOptions</code></td><td>更新配置并重新渲染。</td><td><code>(options: TrajectoryUpdateOptions) =&gt; void</code></td></tr><tr><td><code>destroy</code></td><td>移除组件创建的 DOM 和事件监听。</td><td><code>() =&gt; void</code></td></tr></tbody></table><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">select</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;complete&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">trace.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">clearSelection</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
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
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> onEvent</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">event</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryEvent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryUpdateOptions</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Partial</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">Omit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&lt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">TrajectoryOptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;container&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;items&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">&gt;&gt;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectorySelectSource</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;timeline&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;message&#39;</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;api&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">type</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryEvent</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  |</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;select&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> itemId</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> source</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectorySelectSource</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">      readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> item</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">?:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  |</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;update&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  |</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> type</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;error&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">; </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">readonly</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;"> error</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> Error</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">interface</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryInstance</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> setItems</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">items</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryItem</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">[]) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> select</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">id</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> clearSelection</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> getSelectedId</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> |</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> null</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> updateOptions</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">options</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TrajectoryUpdateOptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  readonly</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> destroy</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> void</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><code>label</code> 和 <code>message</code> 支持任意值。字符串、数字、布尔值和 bigint 会直接显示；其他值会优先转换为 JSON 文本。循环引用或其他无法 JSON 序列化的值会回退到 <code>String(value)</code>，如果仍无法转换则显示 <code>[unserializable]</code>。复杂工具调用结果建议由宿主先提取摘要或转换为可读文本后再传入。</p><h3 id="css-variables" tabindex="-1">CSS Variables <a class="header-anchor" href="#css-variables" aria-label="Permalink to &quot;CSS Variables&quot;">​</a></h3><table tabindex="0"><thead><tr><th>变量名</th><th>说明</th><th>默认值</th></tr></thead><tbody><tr><td><code>--tr-trajectory-bg</code></td><td>组件背景颜色。</td><td><code>#ffffff</code></td></tr><tr><td><code>--tr-trajectory-text</code></td><td>主文字颜色。</td><td><code>#191919</code></td></tr><tr><td><code>--tr-trajectory-muted</code></td><td>次要文字和时长颜色。</td><td><code>#595959</code></td></tr><tr><td><code>--tr-trajectory-track</code></td><td>时间轴轨道背景。</td><td><code>#eef2f7</code></td></tr><tr><td><code>--tr-trajectory-hover</code></td><td>hover 背景颜色。</td><td><code>#f8fafc</code></td></tr><tr><td><code>--tr-trajectory-selected</code></td><td>选中消息背景。</td><td><code>#eff6ff</code></td></tr><tr><td><code>--tr-trajectory-selected-border</code></td><td>选中时间轴边框。</td><td><code>#93c5fd</code></td></tr></tbody></table><p>文字颜色默认复用项目已有的 Vanilla Theme；暗色主题下轨道、hover 和选中态也会跟随已有主题变量变化。</p><p>组件会自动接入 Vanilla Theme。<code>configureVanillaTheme({ colorMode: &#39;dark&#39; })</code> 的配置作用域是传入的 <code>Document</code>（省略时使用当前文档），同一文档中已接入 Vanilla Theme 的 Trace、QuickAssist 等组件都会同步切换主题；它不会只修改某一个 Trace。若只需要调整单个 Trace，请在其挂载容器上覆盖上述 CSS 变量。</p><h2 id="交互与限制" tabindex="-1">交互与限制 <a class="header-anchor" href="#交互与限制" aria-label="Permalink to &quot;交互与限制&quot;">​</a></h2><ul><li>当前版本是单轴模型；重叠记录会在同一时间轴内分层显示，不支持独立的多轴时间范围。</li><li><code>endTime</code> 必须大于等于 <code>startTime</code>；相同时间点会使用最小可见宽度显示。</li><li><code>axis</code> 可以只配置 <code>startTime</code> 或 <code>endTime</code>；另一侧会根据数据范围计算。</li><li>记录按照传入数组顺序渲染，建议开发者按时间顺序传入数据。</li><li>时间轴片段颜色来自单条记录或标签类型配置。</li><li><code>none</code> 模式只隐藏时长列，不影响时间轴的时间计算。</li><li>组件不依赖任何框架，可以直接在原生 HTML、Vue、React 或其他宿主中使用。</li></ul>`,33))])}}});export{P as __pageData,M as default};
