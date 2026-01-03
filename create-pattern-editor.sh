#!/usr/bin/env bash

set -e

PROJECT_ROOT="/home/elsayed/Downloads/projects/pattern-app"
BASE_DIR="$PROJECT_ROOT/src/features/pattern-editor"

echo "🚀 Creating Pattern Editor Architecture at:"
echo "📁 $BASE_DIR"
echo ""

# -------------------------------
# Create directories explicitly
# -------------------------------
mkdir -p "$BASE_DIR/components"
mkdir -p "$BASE_DIR/composables"
mkdir -p "$BASE_DIR/models"
mkdir -p "$BASE_DIR/utils"
mkdir -p "$BASE_DIR/__tests__"

# -------------------------------
# Components
# -------------------------------
touch "$BASE_DIR/components/PatternEditor.vue"
touch "$BASE_DIR/components/PatternCanvas.vue"
touch "$BASE_DIR/components/PatternPiece.vue"
touch "$BASE_DIR/components/BezierEditor.vue"
touch "$BASE_DIR/components/BezierPoint.vue"

# -------------------------------
# Composables
# -------------------------------
touch "$BASE_DIR/composables/useGrading.ts"
touch "$BASE_DIR/composables/useDrag.ts"
touch "$BASE_DIR/composables/useBezierPath.ts"
touch "$BASE_DIR/composables/useGrid.ts"
touch "$BASE_DIR/composables/useSeamAllowance.ts"

# -------------------------------
# Models
# -------------------------------
touch "$BASE_DIR/models/Point.ts"
touch "$BASE_DIR/models/BezierSegment.ts"
touch "$BASE_DIR/models/PatternPiece.ts"

# -------------------------------
# Utils
# -------------------------------
touch "$BASE_DIR/utils/math.ts"

# -------------------------------
# Tests
# -------------------------------
touch "$BASE_DIR/__tests__/grading.spec.ts"
touch "$BASE_DIR/__tests__/bezier.spec.ts"
touch "$BASE_DIR/__tests__/grid.spec.ts"
touch "$BASE_DIR/__tests__/seam.spec.ts"

echo ""
echo "✅ Pattern Editor architecture created successfully!"
echo ""
echo "📁 Final Structure:"
find "$BASE_DIR" -type f
