<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import type { PatternPiece } from "../models/PatternPiece";

const props = defineProps<{
  piece: PatternPiece;
  isActive: boolean;
  zoom: number;
  pan: { x: number; y: number };
}>();

const emit = defineEmits<{
  (
    e: "update-point",
    pieceId: string,
    segmentIndex: number,
    pointKey: "start" | "control1" | "control2" | "end",
    newPos: { x: number; y: number }
  ): void;
  (
    e: "commit-move",
    pieceId: string,
    segmentIndex: number,
    pointKey: "start" | "control1" | "control2" | "end",
    oldPos: { x: number; y: number },
    newPos: { x: number; y: number }
  ): void;
  (e: "select", pieceId: string): void;
}>();

const transform = computed(() => {
  const { x, y } = props.piece.position;
  return `translate(${props.pan.x + x * props.zoom}, ${
    props.pan.y + y * props.zoom
  }) scale(${props.zoom})`;
});

// Drag State
interface DragState {
  isDragging: boolean;
  segmentIndex: number;
  pointKey: string;
  startPos: { x: number; y: number }; // Original position for Undo
}

const dragState = ref<DragState | null>(null);

const handlePointMouseDown = (
  segmentIndex: number,
  pointKey: string,
  event: MouseEvent
) => {
  if (!props.isActive) return;
  event.stopPropagation();
  event.preventDefault();

  const segment = props.piece.segments[segmentIndex];
  // @ts-ignore
  const point = segment[pointKey];

  dragState.value = {
    isDragging: true,
    segmentIndex,
    pointKey,
    startPos: { ...point },
  };

  window.addEventListener("mousemove", handleWindowMouseMove);
  window.addEventListener("mouseup", handleWindowMouseUp);
};

const handleWindowMouseMove = (event: MouseEvent) => {
  if (!dragState.value) return;

  const dx = event.movementX / props.zoom;
  const dy = event.movementY / props.zoom;

  const { segmentIndex, pointKey } = dragState.value;
  const segment = props.piece.segments[segmentIndex];
  // @ts-ignore
  const currentPoint = segment[pointKey];

  const newPos = {
    x: currentPoint.x + dx,
    y: currentPoint.y + dy,
  };

  emit(
    "update-point",
    props.piece.id,
    segmentIndex,
    pointKey as "start" | "control1" | "control2" | "end",
    newPos
  );
};

const handleWindowMouseUp = () => {
  if (dragState.value) {
    const { segmentIndex, pointKey, startPos } = dragState.value;
    const segment = props.piece.segments[segmentIndex];
    // @ts-ignore
    const finalPos = segment[pointKey];

    // Only commit if moved
    if (finalPos.x !== startPos.x || finalPos.y !== startPos.y) {
      emit(
        "commit-move",
        props.piece.id,
        segmentIndex,
        pointKey as "start" | "control1" | "control2" | "end",
        startPos,
        finalPos
      );
    }

    dragState.value = null;
  }
  window.removeEventListener("mousemove", handleWindowMouseMove);
  window.removeEventListener("mouseup", handleWindowMouseUp);
};

const handlePathClick = (e: MouseEvent) => {
  if (!props.isActive) {
    e.stopPropagation();
    emit("select", props.piece.id);
  }
};

onUnmounted(() => {
  window.removeEventListener("mousemove", handleWindowMouseMove);
  window.removeEventListener("mouseup", handleWindowMouseUp);
});
</script>

<template>
  <svg
    class="pattern-layer"
    :style="{ pointerEvents: 'none' }"
    width="100%"
    height="100%"
  >
    <g :transform="transform">
      <path
        v-for="(seg, i) in piece.segments"
        :key="i"
        :d="`
          M ${seg.start.x} ${seg.start.y}
          C ${seg.control1.x} ${seg.control1.y},
            ${seg.control2.x} ${seg.control2.y},
            ${seg.end.x} ${seg.end.y}
        `"
        fill="none"
        :stroke="piece.color"
        stroke-width="2"
        vector-effect="non-scaling-stroke"
        :class="{ 'interactive-path': true, inactive: !isActive }"
        @click="handlePathClick"
      />

      <!-- Control points visualization (only if active) -->
      <g v-if="isActive" style="pointer-events: auto">
        <template v-for="(seg, i) in piece.segments" :key="i + '-controls'">
          <!-- Start point -->
          <circle
            :cx="seg.start.x"
            :cy="seg.start.y"
            r="4"
            fill="white"
            stroke="black"
            style="cursor: pointer"
            @mousedown="handlePointMouseDown(i, 'start', $event)"
          />
          <!-- Control 1 -->
          <line
            :x1="seg.start.x"
            :y1="seg.start.y"
            :x2="seg.control1.x"
            :y2="seg.control1.y"
            stroke="#999"
            stroke-dasharray="2 2"
          />
          <circle
            :cx="seg.control1.x"
            :cy="seg.control1.y"
            r="3"
            fill="blue"
            style="cursor: pointer"
            @mousedown="handlePointMouseDown(i, 'control1', $event)"
          />

          <!-- Control 2 -->
          <line
            :x1="seg.end.x"
            :y1="seg.end.y"
            :x2="seg.control2.x"
            :y2="seg.control2.y"
            stroke="#999"
            stroke-dasharray="2 2"
          />
          <circle
            :cx="seg.control2.x"
            :cy="seg.control2.y"
            r="3"
            fill="blue"
            style="cursor: pointer"
            @mousedown="handlePointMouseDown(i, 'control2', $event)"
          />

          <!-- End point -->
          <circle
            :cx="seg.end.x"
            :cy="seg.end.y"
            r="4"
            fill="white"
            stroke="black"
            style="cursor: pointer"
            @mousedown="handlePointMouseDown(i, 'end', $event)"
          />
        </template>
      </g>
      <!-- Measurement Visualization -->
      <g v-if="isActive">
        <text
          v-for="(seg, i) in piece.segments"
          :key="'measure-' + i"
          :x="(seg.start.x + seg.end.x) / 2"
          :y="(seg.start.y + seg.end.y) / 2"
          fill="black"
          font-size="10"
          text-anchor="middle"
        >
          {{
            Math.hypot(
              seg.end.x - seg.start.x,
              seg.end.y - seg.start.y
            ).toFixed(1)
          }}
        </text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.pattern-layer {
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
}

.interactive-path {
  pointer-events: auto;
  cursor: default;
}

.interactive-path.inactive {
  cursor: pointer;
}

.interactive-path.inactive:hover {
  stroke-width: 4;
  opacity: 0.7;
}
</style>
