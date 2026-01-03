<script setup lang="ts">
import { usePatternStore } from "../stores/patternStore";
import PatternCanvas from "./PatternCanvas.vue";
import Ruler from "./Ruler.vue";
import GradingPanel from "./GradingPanel.vue"; // New component
import { MovePointCommand } from "../commands/MovePointCommand";

import { exportToDXF } from "../utils/dxfExport";
import { useMeasurements } from "../composables/useMeasurements";

const store = usePatternStore();
const {
  activePieceId,
  pieces,
  renderedPieces,
  zoomLevel,
  panOffset,
  measurements,
} = store;

const { values: measurementValues } = useMeasurements(
  store.measurements,
  store.pieces
);

const handleWheel = (e: WheelEvent) => {
  if (e.ctrlKey) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    store.zoomLevel.value *= delta;
  } else {
    store.panOffset.value.x -= e.deltaX;
    store.panOffset.value.y -= e.deltaY;
  }
};

const handleUndo = () => store.undo();
const handleRedo = () => store.redo();

const addPiece = (type: "front" | "back" | "sleeve") => {
  const id = `${type}-${Date.now()}`;
  const newPiece = {
    id,
    name: type.charAt(0).toUpperCase() + type.slice(1),
    isVisible: true,
    color:
      type === "front" ? "#FF0000" : type === "back" ? "#0000FF" : "#00FF00",
    position: { x: 50, y: 50 },
    segments: [
      {
        start: { x: 0, y: 0 },
        control1: { x: 50, y: 0 },
        control2: { x: 100, y: 50 },
        end: { x: 100, y: 100 },
      }, // Basic curve
    ],
  };
  store.addPiece(newPiece);
};

const addConstraint = () => {
  // MVP: Lock the first segment of the active piece
  const piece = pieces.value.find((p) => p.id === activePieceId.value);
  if (!piece) return;

  // Check if already exists
  const exists = measurements.value.find(
    (m) =>
      m.from.pieceId === piece.id &&
      m.from.segmentIndex === 0 &&
      m.to.pointType === "end"
  );
  if (exists) return;

  store.addMeasurement({
    id: `m-${Date.now()}`,
    label: `${piece.name} Seg 0`,
    from: { pieceId: piece.id, segmentIndex: 0, pointType: "start" },
    to: { pieceId: piece.id, segmentIndex: 0, pointType: "end" },
    locked: true,
    desiredValue: 100, // Default or current length? Store enforces current if not set, but better set it.
  });
};

const toggleLock = (mId: string) => {
  const m = measurements.value.find((meas) => meas.id === mId);
  if (m) m.locked = !m.locked;
};

const handleExport = () => {
  const dxfContent = exportToDXF(pieces.value);
  const blob = new Blob([dxfContent], { type: "application/dxf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pattern.dxf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const handleUpdatePoint = (
  pieceId: string,
  segmentIndex: number,
  pointKey: "start" | "control1" | "control2" | "end",
  newPos: { x: number; y: number }
) => {
  // @ts-ignore
  store.updatePiecePoint(pieceId, segmentIndex, pointKey, newPos);
};

const handleCommitMove = (
  pieceId: string,
  segmentIndex: number,
  pointKey: "start" | "control1" | "control2" | "end",
  oldPos: { x: number; y: number },
  newPos: { x: number; y: number }
) => {
  const piece = pieces.value.find((p) => p.id === pieceId);
  if (piece) {
    const cmd = new MovePointCommand(
      piece,
      segmentIndex,
      pointKey,
      oldPos,
      newPos
    );
    store.executeCommand(cmd);
  }
};
</script>

<template>
  <div class="pattern-editor-layout">
    <div class="toolbar">
      <button @click="handleUndo">Undo</button>
      <button @click="handleRedo">Redo</button>
      <div class="separator"></div>
      <div>Zoom: {{ (zoomLevel * 100).toFixed(0) }}%</div>
      <div class="separator"></div>
      <button @click="handleExport">Export DXF</button>
    </div>

    <div class="main-area">
      <!-- Rulers and Canvas Container -->
      <div class="viewport-grid">
        <div class="ruler-corner"></div>
        <div class="ruler-h-container">
          <Ruler
            orientation="horizontal"
            :zoom="zoomLevel"
            :pan="panOffset.x"
            :size="2000"
          />
        </div>
        <div class="ruler-v-container">
          <Ruler
            orientation="vertical"
            :zoom="zoomLevel"
            :pan="panOffset.y"
            :size="2000"
          />
        </div>

        <div class="canvas-container" @wheel="handleWheel">
          <PatternCanvas
            v-for="piece in renderedPieces"
            :key="piece.id"
            :piece="piece"
            :isActive="piece.id === activePieceId"
            :zoom="zoomLevel"
            :pan="panOffset"
            @update-point="handleUpdatePoint"
            @commit-move="handleCommitMove"
            @select="store.setActivePiece"
          />
        </div>
      </div>

      <div class="sidebar">
        <h3>Pieces</h3>
        <div class="button-group">
          <button @click="addPiece('front')">+ Front</button>
          <button @click="addPiece('back')">+ Back</button>
          <button @click="addPiece('sleeve')">+ Sleeve</button>
        </div>
        <div
          v-for="piece in pieces"
          :key="piece.id"
          class="piece-item"
          :class="{ active: piece.id === activePieceId }"
          @click="store.setActivePiece(piece.id)"
        >
          <input type="checkbox" v-model="piece.isVisible" @click.stop />
          <span :style="{ color: piece.color }">●</span>
          {{ piece.name }}
        </div>

        <div class="measurements-panel">
          <h3>Measurements</h3>
          <button @click="addConstraint" :disabled="!activePieceId">
            Lock Seg 0
          </button>
          <div
            v-for="m in measurementValues"
            :key="m.id"
            class="measurement-item"
          >
            <span>{{ m.label }}: {{ m.value.toFixed(1) }}</span>
            <input
              type="checkbox"
              :checked="m.locked"
              @change="toggleLock(m.id)"
            />
          </div>
        </div>

        <GradingPanel />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pattern-editor-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 1200px;
  overflow: hidden;
}

.toolbar {
  height: 48px;
  background: #f0f0f0;
  border-bottom: 1px solid #ccc;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 8px;
}

.main-area {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.viewport-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 20px 1fr;
  grid-template-rows: 20px 1fr;
  overflow: hidden;
  background: #e0e0e0;
}

.ruler-corner {
  grid-area: 1 / 1 / 2 / 2;
  background: #f0f0f0;
  border-right: 1px solid #ccc;
  border-bottom: 1px solid #ccc;
  z-index: 10;
}

.ruler-h-container {
  grid-area: 1 / 2 / 2 / 3;
  position: relative;
  overflow: hidden;
  background: #f9f9f9;
  z-index: 5;
}

.ruler-v-container {
  grid-area: 2 / 1 / 3 / 2;
  position: relative;
  overflow: hidden;
  background: #f9f9f9;
  z-index: 5;
}

.canvas-container {
  grid-area: 2 / 2 / 3 / 3;
  background: #e5e5e5;
  position: relative;
  overflow: hidden;
  cursor: grab;
  z-index: 1;
}

.canvas-container:active {
  cursor: grabbing;
}

.sidebar {
  width: 250px;
  background: white;
  border-left: 1px solid #ccc;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.measurements-panel {
  border-top: 1px solid #ccc;
  padding-top: 8px;
}

.measurement-item {
  font-size: 12px;
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
}

.button-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.button-group button {
  flex: 1;
  font-size: 11px;
  padding: 4px;
}

.piece-item {
  padding: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 4px;
}

.piece-item:hover {
  background: #f5f5f5;
}

.piece-item.active {
  background: #e3f2fd;
}
</style>
