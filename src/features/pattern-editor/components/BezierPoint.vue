<script setup lang="ts">
import { useDrag } from "../composables/useDrag";

const props = defineProps<{
  point: { x: number; y: number };
}>();

const emit = defineEmits(["update"]);

const { startDrag, drag, endDrag } = useDrag();

function onMove(e: MouseEvent) {
  const delta = drag({ x: e.offsetX, y: e.offsetY });
  if (delta) {
    emit("update", {
      x: props.point.x + delta.x,
      y: props.point.y + delta.y,
    });
  }
}
</script>

<template>
  <circle
    :cx="point.x"
    :cy="point.y"
    r="6"
    fill="red"
    @mousedown="startDrag({ x: point.x, y: point.y })"
    @mousemove="onMove"
    @mouseup="endDrag"
  />
</template>
