<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  TrContainer,
  TrDragOverlay,
  TrHistory,
  TrLayout,
  TrLayoutAsideToggle,
  TrLayoutProxyScrollbar,
} from '@opentiny/tiny-robot'
import { MOCK_HISTORY_GROUPS } from './mockData'

defineProps<{
  component: string
  scenario: string
}>()

const dragZoneRef = ref<HTMLElement | null>(null)
const dragTarget = ref<HTMLElement | null>(null)
const scrollTargetRef = ref<HTMLElement | null>(null)

onMounted(() => {
  dragTarget.value = dragZoneRef.value
})
</script>

<template>
  <section v-if="component === 'history'" class="visual-stage-box" style="max-width: 340px">
    <TrHistory v-if="scenario === 'default'" :data="MOCK_HISTORY_GROUPS" selected="hist-1" />
    <TrHistory v-else :data="[]" />
  </section>

  <section
    v-else-if="component === 'container'"
    class="visual-stage-relative"
    style="height: 520px; border: 1px solid var(--tr-border-color-default); border-radius: 12px; overflow: hidden"
  >
    <TrContainer
      :show="true"
      :fullscreen="false"
      title="TinyRobot 智能助手"
      style="--tr-container-width: min(480px, 100vw); box-sizing: border-box"
    >
      <div style="padding: 16px">
        <p style="margin: 0 0 8px; font-weight: 600">容器主体区域</p>
        <p style="margin: 0; color: var(--tr-text-secondary)">
          用于验证 Container Header / Body / Footer 在亮暗主题与窄屏下的排版一致性。
        </p>
      </div>
      <template #footer>
        <div
          style="
            padding: 12px 16px;
            border-top: 1px solid var(--tr-border-color-default);
            color: var(--tr-text-secondary);
            font-size: 13px;
          "
        >
          底部操作栏插槽
        </div>
      </template>
    </TrContainer>
  </section>

  <section
    v-else-if="component === 'layout'"
    style="height: 560px; border: 1px solid var(--tr-border-color-default); border-radius: 12px; overflow: hidden"
  >
    <TrLayout
      mode="normal"
      :left-aside="{ mode: 'dock', open: scenario === 'expanded', expandedWidth: 240, collapsedWidth: 52 }"
      :right-aside="{ mode: 'dock', open: scenario === 'expanded', expandedWidth: 220 }"
    >
      <template #left-aside>
        <div style="padding: 16px; height: 100%; background: var(--tr-container-bg-default-2)">
          <div style="font-weight: 600; margin-bottom: 12px">会话历史</div>
          <div style="font-size: 13px; color: var(--tr-text-secondary)">视觉基线评审</div>
        </div>
      </template>
      <template #header>
        <div
          class="visual-stage-row"
          style="
            padding: 12px 16px;
            border-bottom: 1px solid var(--tr-border-color-default);
            justify-content: space-between;
          "
        >
          <TrLayoutAsideToggle side="left" />
          <span style="font-weight: 600">TinyRobot Layout</span>
          <TrLayoutAsideToggle side="right" />
        </div>
      </template>
      <template #main>
        <div style="padding: 20px">
          <h3 style="margin: 0 0 8px">主对话工作区</h3>
          <p style="margin: 0; color: var(--tr-text-secondary)">验证桌面双栏展开、折叠与窄屏视口布局表现。</p>
        </div>
      </template>
      <template #footer>
        <div
          style="
            padding: 12px 16px;
            border-top: 1px solid var(--tr-border-color-default);
            color: var(--tr-text-secondary);
            font-size: 13px;
          "
        >
          Layout Footer
        </div>
      </template>
      <template #right-aside>
        <div style="padding: 16px; height: 100%; background: var(--tr-container-bg-default-2)">
          <div style="font-weight: 600; margin-bottom: 12px">扩展面板</div>
          <div style="font-size: 13px; color: var(--tr-text-secondary)">已连接 2 个 MCP 工具</div>
        </div>
      </template>
    </TrLayout>
  </section>

  <section
    v-else-if="component === 'layout-aside-toggle'"
    style="height: 480px; border: 1px solid var(--tr-border-color-default); border-radius: 12px; overflow: hidden"
  >
    <TrLayout
      data-testid="layout-toggle-surface"
      mode="normal"
      :left-aside="{ defaultOpen: true, expandedWidth: 112, collapsedWidth: 40 }"
      :right-aside="{ defaultOpen: false, expandedWidth: 144, collapsedWidth: 40 }"
      style="height: 100%; --tr-layout-main-min-width: 0px"
    >
      <template #left-aside>
        <div style="padding: 12px; color: var(--tr-text-secondary); font-size: 13px">Navigation</div>
      </template>
      <template #header>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px">
          <TrLayoutAsideToggle data-testid="layout-toggle-left-open" side="left" />
          <TrLayoutAsideToggle data-testid="layout-toggle-right-closed" side="right" />
          <TrLayoutAsideToggle data-testid="layout-toggle-disabled" side="left" disabled>
            Navigation unavailable
          </TrLayoutAsideToggle>
        </div>
      </template>
      <template #main>
        <div style="padding: 16px">
          <p style="margin: 0 0 8px; font-weight: 600">Aside toggle states</p>
          <p style="margin: 0; color: var(--tr-text-secondary); font-size: 13px">
            The left navigation is expanded and the right panel is collapsed.
          </p>
        </div>
      </template>
      <template #right-aside>
        <div style="padding: 12px; color: var(--tr-text-secondary); font-size: 13px">Side panel</div>
      </template>
    </TrLayout>
  </section>

  <section
    v-else-if="component === 'layout-proxy-scrollbar'"
    style="height: 480px; border: 1px solid var(--tr-border-color-default); border-radius: 12px; overflow: hidden"
  >
    <TrLayout
      data-testid="layout-proxy-scrollbar-surface"
      mode="normal"
      style="height: 100%; --tr-layout-main-min-width: 0px"
    >
      <template #header>
        <div style="padding: 12px 16px; font-weight: 600">Layout message history</div>
      </template>
      <template #main>
        <div style="position: relative; height: 100%; overflow: hidden">
          <div
            ref="scrollTargetRef"
            data-testid="layout-proxy-scroll-target"
            tabindex="0"
            aria-label="Layout message history"
            style="height: 100%; overflow: auto; overscroll-behavior: contain"
          >
            <div
              v-for="index in 52"
              :key="index"
              style="
                box-sizing: border-box;
                display: flex;
                align-items: center;
                height: 32px;
                padding: 0 16px;
                border-bottom: 1px solid var(--tr-border-color-default);
                color: var(--tr-text-secondary);
                font-size: 13px;
              "
            >
              Message {{ index }}
            </div>
          </div>
          <TrLayoutProxyScrollbar :scroll-target="scrollTargetRef" />
        </div>
      </template>
    </TrLayout>
  </section>

  <section v-else-if="component === 'drag-overlay'" class="visual-stage-box">
    <div ref="dragZoneRef" class="visual-stage-relative visual-stage-placeholder-box">
      <span>拖拽文件到此区域上传</span>
      <TrDragOverlay
        :is-dragging="true"
        :drag-target="dragTarget"
        :fullscreen="false"
        overlay-title="释放文件以上传"
        :overlay-description="['支持 PDF、Markdown、PNG（单文件 ≤ 10MB）']"
      />
    </div>
  </section>
</template>
