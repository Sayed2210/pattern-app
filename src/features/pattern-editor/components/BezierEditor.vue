<script setup lang="ts">
import BezierPoint from "./BezierPoint.vue"
import type { BezierSegment } from "../models/BezierSegment"

defineProps<{
  segment: BezierSegment
}>()

const emit = defineEmits(["update"])
</script>

<template>
  <BezierPoint
    v-for="key in ['start','control1','control2','end']"
    :key="key"
    :point="segment[key]"
    @update="p => emit('update', key, p)"
  />
</template>
