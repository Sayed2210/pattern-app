<script setup lang="ts">
import { computed, ref } from "vue";
import { usePatternStore } from "../stores/patternStore";

const store = usePatternStore();
const { sizes, activeSizeId, gradeRules, activePieceId } = store;

const newSizeName = ref("");
const newSizeStep = ref(1);

const addSize = () => {
  if (newSizeName.value) {
    store.addSize(newSizeName.value, newSizeStep.value);
    newSizeName.value = "";
  }
};

const activeRule = ref({ dx: 0, dy: 0 });
const selectedPointId = ref<string | null>(null);

// In a real app, selection would tell us which point is active.
// For MVP, we need a way to select a point for grading.
// Let's assume we can pick 'Start of Segment 0' of active piece for testing.
// Or we listen to global selection selection?
// Store doesn't have "ActivePoint" state yet.
// I will add a simple selector for MVP: "Segment Index" + "Point Type".
const targetSegmentIndex = ref(0);
const targetPointType = ref<"start" | "control1" | "control2" | "end">("end");

const currentPointRuleId = computed(() => {
  if (!activePieceId.value) return null;
  return `${activePieceId.value}-${targetSegmentIndex.value}-${targetPointType.value}`;
});

const currentRule = computed(() => {
  if (!currentPointRuleId.value) return null;
  return gradeRules.value[currentPointRuleId.value] || { dx: 0, dy: 0 };
});

const updateRule = () => {
  if (!activePieceId.value) return;
  store.updateGradeRule(
    activePieceId.value,
    targetSegmentIndex.value,
    targetPointType.value,
    activeRule.value.dx,
    activeRule.value.dy
  );
};

// Sync input with current rule when it changes
import { watch } from "vue";
watch(
  currentRule,
  (newVal) => {
    if (newVal) {
      activeRule.value = { ...newVal };
    } else {
      activeRule.value = { dx: 0, dy: 0 };
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="grading-panel">
    <h3>Grading</h3>

    <div class="section">
      <h4>Sizes</h4>
      <div class="size-list">
        <div
          v-for="size in sizes"
          :key="size.id"
          class="size-item"
          :class="{ active: size.id === activeSizeId }"
          @click="store.activeSizeId = size.id"
        >
          {{ size.name }} (Step: {{ size.stepIndex }})
        </div>
      </div>
      <div class="add-size">
        <input
          v-model="newSizeName"
          placeholder="Name (e.g. L)"
          class="sm-input"
        />
        <input
          v-model.number="newSizeStep"
          type="number"
          class="xs-input"
          placeholder="Step"
        />
        <button @click="addSize">+</button>
      </div>
    </div>

    <div class="section" v-if="activePieceId">
      <h4>Edit Rule</h4>
      <div class="selector">
        Seg:
        <input
          type="number"
          v-model.number="targetSegmentIndex"
          class="xs-input"
        />
        Pt:
        <select v-model="targetPointType">
          <option value="start">Start</option>
          <option value="end">End</option>
          <option value="control1">C1</option>
          <option value="control2">C2</option>
        </select>
      </div>
      <div class="rule-inputs">
        DX:
        <input
          type="number"
          step="0.5"
          v-model.number="activeRule.dx"
          @change="updateRule"
        />
        DY:
        <input
          type="number"
          step="0.5"
          v-model.number="activeRule.dy"
          @change="updateRule"
        />
      </div>
      <small class="hint"
        >Adjust step for
        {{ sizes.find((s) => s.id === activeSizeId)?.name }}</small
      >
    </div>
  </div>
</template>

<style scoped>
.grading-panel {
  border-top: 1px solid #ccc;
  padding-top: 8px;
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.section {
  background: #fdfdfd;
  padding: 8px;
  border: 1px solid #eee;
}
.size-list {
  margin-bottom: 8px;
}
.size-item {
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}
.size-item.active {
  background: #e3f2fd;
  font-weight: bold;
}
.add-size {
  display: flex;
  gap: 4px;
}
.sm-input {
  width: 60px;
}
.xs-input {
  width: 40px;
}
.rule-inputs {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.hint {
  color: #666;
  font-size: 10px;
}
</style>
