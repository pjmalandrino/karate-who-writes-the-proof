<script setup lang="ts">
// Two ways to get a green build. Row 1: the code seat tests itself. Row 2 (click): QA tests from the spec.
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $clicks, $renderContext } = useSlideContext()
const still = !['slide', 'presenter'].includes($renderContext.value as string)
const second = computed(() => still || $clicks.value >= 1)
</script>

<template>
  <div class="lanes">
    <div class="lane self">
      <div class="who">same seat</div>
      <div class="flow">
        <span class="chip">code</span><span class="arr">→</span><span class="chip">tests</span>
      </div>
      <div class="verdict"><span class="dot" />green means<br><b>the code agrees with itself</b></div>
    </div>

    <div class="lane qa" :class="{ on: second }">
      <div class="who">QA seat</div>
      <div class="flow">
        <span class="chip spec">PRD · OpenAPI</span><span class="arr">→</span><span class="chip">tests</span><span class="arr">→</span><span class="chip run">real UI + API</span>
      </div>
      <div class="verdict"><span class="dot" />green means<br><b>the product does what was asked</b></div>
    </div>
  </div>
</template>

<style scoped>
.lanes { display: flex; flex-direction: column; gap: 28px; }
.lane { display: grid; grid-template-columns: 120px 1fr 400px; align-items: center; gap: 28px; padding: 26px 0; border-top: 1px solid var(--rule); }
.who { font-family: var(--mono); font-size: 13px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
.flow { display: flex; align-items: center; gap: 14px; }
.chip { font-family: var(--serif); font-size: 30px; padding: 6px 18px; border: 1.5px solid var(--ink); border-radius: 4px; background: #fff; white-space: nowrap; }
.arr { font-size: 28px; color: var(--ink-3); }
.verdict { font-family: var(--mono); font-size: 13px; letter-spacing: .04em; color: var(--ink-3); line-height: 1.6; position: relative; padding-left: 26px; }
.verdict b { font-family: var(--serif); font-size: 24px; font-weight: 450; letter-spacing: 0; color: var(--ink); }
.dot { position: absolute; left: 0; top: 6px; width: 12px; height: 12px; border-radius: 50%; background: var(--green); }

.self .chip { border-color: var(--violet); color: var(--violet); }
.self .verdict b { color: var(--ink-3); }

.qa { opacity: 0; transform: translateY(10px); transition: opacity .6s, transform .6s; }
.qa.on { opacity: 1; transform: none; }
.qa .chip { border-color: var(--green); color: var(--green); }
.qa .chip.spec { background: var(--ink); color: #fff; border-color: var(--ink); font-family: var(--mono); font-size: 20px; padding: 12px 18px; }
.qa .chip.run { border-style: dashed; color: var(--ink); border-color: var(--ink); font-family: var(--mono); font-size: 18px; padding: 12px 16px; }
.qa .verdict b { color: var(--green); }
</style>
