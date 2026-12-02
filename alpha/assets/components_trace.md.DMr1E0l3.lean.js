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
`,P=JSON.parse('{"title":"Trace 轨迹","description":"","frontmatter":{"outline":[1,3]},"headers":[],"relativePath":"components/trace.md","filePath":"components/trace.md"}'),q={name:"components/trace.md"},M=Object.assign(q,{setup(w){const u=y();d(async()=>{u.value=(await r(async()=>{const{default:t}=await import("./chunks/conversation.gcJHOXSv.js");return{default:t}},__vite__mapDeps([0,1,2]))).default});const m=y();d(async()=>{m.value=(await r(async()=>{const{default:t}=await import("./chunks/duration-format.UmGQPYfO.js");return{default:t}},__vite__mapDeps([3,2,1]))).default});const v=y();d(async()=>{v.value=(await r(async()=>{const{default:t}=await import("./chunks/labels-custom.BYguIQS5.js");return{default:t}},__vite__mapDeps([4,1,2]))).default});const b=y();d(async()=>{b.value=(await r(async()=>{const{default:t}=await import("./chunks/labels-default.DP9aqJmK.js");return{default:t}},__vite__mapDeps([5,1,2]))).default});const e=B(!0),C=y();return d(async()=>{C.value=(await r(async()=>{const{default:t}=await import("./chunks/basic.CgkEU4Uk.js");return{default:t}},__vite__mapDeps([6,1,2]))).default}),(t,s)=>{const p=T("ClientOnly");return A(),f("div",null,[s[5]||(s[5]=F("",23)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"基础轨迹",description:"使用最小配置渲染两条轨迹记录。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[0]||(s[0]=()=>{e.value=!1}),vueCode:a(j)},c({_:2},[C.value?{name:"vue",fn:n(()=>[i(a(C))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[6]||(s[6]=F("",7)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"默认标签颜色",description:"只配置 type 时，使用组件内置的浅色标签和时间轴颜色。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[1]||(s[1]=()=>{e.value=!1}),vueCode:a(I)},c({_:2},[b.value?{name:"vue",fn:n(()=>[i(a(b))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[7]||(s[7]=l("h4",{id:"自定义标签颜色",tabindex:"-1"},[h("自定义标签颜色 "),l("a",{class:"header-anchor",href:"#自定义标签颜色","aria-label":'Permalink to "自定义标签颜色"'},"​")],-1)),s[8]||(s[8]=l("p",null,[h("可以通过 "),l("code",null,"labels"),h(" 增加新的类型，也可以为单条数据覆盖 "),l("code",null,"color"),h(" 和 "),l("code",null,"textColor"),h("。Demo 的源码面板中可以查看完整配置。")],-1)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"自定义标签颜色",description:"通过 labels 增加自定义类型，并支持渐变背景和渐变文字。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[2]||(s[2]=()=>{e.value=!1}),vueCode:a(x)},c({_:2},[v.value?{name:"vue",fn:n(()=>[i(a(v))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[9]||(s[9]=F("",9)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"时长格式",description:"在同一条轨迹中切换 compact、clock 和 none。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[3]||(s[3]=()=>{e.value=!1}),vueCode:a(_)},c({_:2},[m.value?{name:"vue",fn:n(()=>[i(a(m))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[10]||(s[10]=l("h3",{id:"典型场景",tabindex:"-1"},[h("典型场景 "),l("a",{class:"header-anchor",href:"#典型场景","aria-label":'Permalink to "典型场景"'},"​")],-1)),s[11]||(s[11]=l("p",null,"下面的 Demo 展示多轮会话，包括用户消息、模型请求、推理摘要、工具调用、工具结果和最终回复，并支持按轮次追加对话。",-1)),k(i(a(g),null,null,512),[[o,e.value]]),i(p,null,{default:n(()=>[i(a(E),{title:"综合场景",description:"按轮次追加真实会话，并展示多种事件标签和渐变样式。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[4]||(s[4]=()=>{e.value=!1}),vueCode:a(D)},c({_:2},[u.value?{name:"vue",fn:n(()=>[i(a(u))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[12]||(s[12]=F("",33))])}}});export{P as __pageData,M as default};
