const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/chunks/duration-format.UmGQPYfO.js","assets/chunks/framework.ByLjY7oa.js","assets/chunks/style.DRK4x9uv.js","assets/chunks/labels-custom.BYguIQS5.js","assets/chunks/labels-default.DP9aqJmK.js","assets/chunks/basic.CgkEU4Uk.js"])))=>i.map(i=>d[i]);
import{aD as k,bQ as d,aZ as A,aL as B,v,H as r,bL as o,bB as c,J as i,bk as a,bJ as n,G as y,w as l,I as h,b7 as E,aU as D}from"./chunks/framework.ByLjY7oa.js";import{L as g,N as F}from"./chunks/index.BnbXBq7J.js";const T=`<template>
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
`,f=`<template><div ref="container" class="trace-labels-vue-demo" /></template>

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
`,_=`<template><div ref="container" class="trace-labels-vue-demo" /></template>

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
`,x=`<template>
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
`,w=JSON.parse('{"title":"Trace 轨迹","description":"","frontmatter":{"outline":[1,3]},"headers":[],"relativePath":"components/trace.md","filePath":"components/trace.md"}'),j={name:"components/trace.md"},P=Object.assign(j,{setup(S){const u=E();k(async()=>{u.value=(await d(async()=>{const{default:e}=await import("./chunks/duration-format.UmGQPYfO.js");return{default:e}},__vite__mapDeps([0,1,2]))).default});const m=E();k(async()=>{m.value=(await d(async()=>{const{default:e}=await import("./chunks/labels-custom.BYguIQS5.js");return{default:e}},__vite__mapDeps([3,2,1]))).default});const C=E();k(async()=>{C.value=(await d(async()=>{const{default:e}=await import("./chunks/labels-default.DP9aqJmK.js");return{default:e}},__vite__mapDeps([4,2,1]))).default});const t=D(!0),b=E();return k(async()=>{b.value=(await d(async()=>{const{default:e}=await import("./chunks/basic.CgkEU4Uk.js");return{default:e}},__vite__mapDeps([5,2,1]))).default}),(e,s)=>{const p=A("ClientOnly");return B(),v("div",null,[s[4]||(s[4]=r("",23)),o(i(a(g),null,null,512),[[c,t.value]]),i(p,null,{default:n(()=>[i(a(F),{title:"基础轨迹",description:"使用最小配置渲染两条轨迹记录。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[0]||(s[0]=()=>{t.value=!1}),vueCode:a(x)},y({_:2},[b.value?{name:"vue",fn:n(()=>[i(a(b))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[5]||(s[5]=r("",7)),o(i(a(g),null,null,512),[[c,t.value]]),i(p,null,{default:n(()=>[i(a(F),{title:"默认标签颜色",description:"只配置 type 时，使用组件内置的浅色标签和时间轴颜色。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[1]||(s[1]=()=>{t.value=!1}),vueCode:a(_)},y({_:2},[C.value?{name:"vue",fn:n(()=>[i(a(C))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[6]||(s[6]=l("h4",{id:"自定义标签颜色",tabindex:"-1"},[h("自定义标签颜色 "),l("a",{class:"header-anchor",href:"#自定义标签颜色","aria-label":'Permalink to "自定义标签颜色"'},"​")],-1)),s[7]||(s[7]=l("p",null,[h("可以通过 "),l("code",null,"labels"),h(" 增加新的类型，也可以为单条数据覆盖 "),l("code",null,"color"),h(" 和 "),l("code",null,"textColor"),h("。Demo 的源码面板中可以查看完整配置。")],-1)),o(i(a(g),null,null,512),[[c,t.value]]),i(p,null,{default:n(()=>[i(a(F),{title:"自定义标签颜色",description:"通过 labels 增加自定义类型，并支持渐变背景和渐变文字。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[2]||(s[2]=()=>{t.value=!1}),vueCode:a(f)},y({_:2},[m.value?{name:"vue",fn:n(()=>[i(a(m))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[8]||(s[8]=r("",9)),o(i(a(g),null,null,512),[[c,t.value]]),i(p,null,{default:n(()=>[i(a(F),{title:"时长格式",description:"在同一条轨迹中切换 compact、clock 和 none。",locale:"",select:"vue",order:"vue,react,html",github:"",gitlab:"",theme:"",lightTheme:"",darkTheme:"",stackblitz:"%7B%22show%22%3Afalse%7D",codesandbox:"%7B%22show%22%3Afalse%7D",codeplayer:"%7B%22show%22%3Afalse%7D",playground:"%7B%22show%22%3Atrue%7D",files:"%7B%22vue%22%3A%7B%7D%2C%22react%22%3A%7B%7D%2C%22html%22%3A%7B%7D%7D",scope:"",htmlWriteWay:"write",background:"undefined",visible:!0,onMount:s[3]||(s[3]=()=>{t.value=!1}),vueCode:a(T)},y({_:2},[u.value?{name:"vue",fn:n(()=>[i(a(u))]),key:"0"}:void 0]),1032,["vueCode"])]),_:1}),s[9]||(s[9]=r("",33))])}}});export{w as __pageData,P as default};
