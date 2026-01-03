<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  orientation: "horizontal" | "vertical";
  zoom: number;
  pan: number; // The pan offset in the relevant direction (x or y)
  size: number; // Length of the ruler in pixels (width or height)
}>();

const ticks = computed(() => {
  const tickList = [];
  const start = -props.pan / props.zoom;
  const end = (-props.pan + props.size) / props.zoom;

  // Round start to nearest multiple of TICK_SPACING / zoom?
  // Actually, we want efficient rendering.
  // Visual pixels = (ModelValue * Zoom) + Pan
  // We want ticks at fixed Model intervals (e.g. every 10cm, 50cm, etc)

  // Let's step in Model units.
  const step = 50; // units (e.g. pixels in model space)

  const firstTick = Math.floor(start / step) * step;
  const lastTick = Math.ceil(end / step) * step;

  for (let val = firstTick; val <= lastTick; val += step) {
    const screenPos = val * props.zoom + props.pan;
    tickList.push({ pos: screenPos, label: val });
  }

  return tickList;
});
</script>

<template>
  <div class="ruler" :class="orientation">
    <div
      v-for="tick in ticks"
      :key="tick.label"
      class="tick"
      :style="{
        left: orientation === 'horizontal' ? tick.pos + 'px' : undefined,
        top: orientation === 'vertical' ? tick.pos + 'px' : undefined,
      }"
    >
      <span class="label">{{ tick.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.ruler {
  background: #f9f9f9;
  border: 1px solid #e0e0e0;
  position: absolute;
  overflow: hidden;
  user-select: none;
}

.ruler.horizontal {
  height: 20px;
  width: 100%;
  left: 0;
  top: 0;
  border-bottom: 1px solid #ccc;
}

.ruler.vertical {
  width: 20px;
  height: 100%;
  top: 0;
  left: 0;
  border-right: 1px solid #ccc;
}

.tick {
  position: absolute;
  background: black;
}

.horizontal .tick {
  width: 1px;
  height: 5px;
  bottom: 0;
}

.vertical .tick {
  height: 1px;
  width: 5px;
  right: 0;
}

.label {
  position: absolute;
  font-size: 8px;
  color: #666;
}

.horizontal .label {
  top: 0;
  left: 2px;
}

.vertical .label {
  left: 0;
  top: 2px;
}
</style>
