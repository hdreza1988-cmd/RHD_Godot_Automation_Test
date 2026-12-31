export const MARKER =
  'RHD_AUTOMATION_SMOKE_TEST: main scene started successfully.';

export const PROJECT_CONFIG = {
  name: 'RHD Godot Automation Test',
  configVersion: 5,
  godotVersion: '4.8.0',
  mainScene: 'res://scenes/main.tscn',
  mainScript: 'res://scripts/main.gd',
  rootNodeName: 'Main',
  rootNodeType: 'Node2D',
  viewportWidth: 1280,
  viewportHeight: 720,
  stretchMode: 'canvas_items',
  renderingMethod: 'gl_compatibility',
  mobileRenderingMethod: 'gl_compatibility',
} as const;

export const DRAW_CONSTANTS = {
  // Godot default viewport clear color: Color(0.3, 0.3, 0.3, 1.0)
  clearColor: 'rgba(77, 77, 77, 1)',
  // draw_circle(center, 48.0, Color(0.20, 0.72, 0.48, 1.0))
  circleRadius: 48,
  circleColor: 'rgba(51, 184, 122, 1)',
  // draw_arc(center, 68.0, 0.0, TAU, 64, Color(0.92, 0.96, 1.0, 1.0), 3.0)
  arcRadius: 68,
  arcPointCount: 64,
  arcLineWidth: 3,
  // draw_line(..., Color(0.92, 0.96, 1.0, 1.0), 2.0)
  crosshairHalfLength: 100,
  crosshairLineWidth: 2,
  foregroundColor: 'rgba(235, 245, 255, 1)',
} as const;

export interface OutputEntry {
  id: number;
  run: number;
  timestamp: string;
  text: string;
}

/**
 * Replicates scripts/main.gd _draw() on a 1280x720 logical viewport.
 */
export function drawMainScene(
  ctx: CanvasRenderingContext2D,
  logicalWidth: number,
  logicalHeight: number,
  showCenterCoords: boolean,
): void {
  const cx = logicalWidth * 0.5;
  const cy = logicalHeight * 0.5;

  // Clear viewport with Godot's default background color
  ctx.fillStyle = DRAW_CONSTANTS.clearColor;
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  // draw_circle(center, 48.0, Color(0.20, 0.72, 0.48, 1.0))
  ctx.beginPath();
  ctx.arc(cx, cy, DRAW_CONSTANTS.circleRadius, 0, Math.PI * 2);
  ctx.fillStyle = DRAW_CONSTANTS.circleColor;
  ctx.fill();

  // draw_arc(center, 68.0, 0.0, TAU, 64, Color(0.92, 0.96, 1.0, 1.0), 3.0)
  ctx.beginPath();
  for (let i = 0; i <= DRAW_CONSTANTS.arcPointCount; i++) {
    const angle = (i / DRAW_CONSTANTS.arcPointCount) * Math.PI * 2;
    const x = cx + Math.cos(angle) * DRAW_CONSTANTS.arcRadius;
    const y = cy + Math.sin(angle) * DRAW_CONSTANTS.arcRadius;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.strokeStyle = DRAW_CONSTANTS.foregroundColor;
  ctx.lineWidth = DRAW_CONSTANTS.arcLineWidth;
  ctx.stroke();

  // draw_line(center + Vector2(-100.0, 0.0), center + Vector2(100.0, 0.0), ..., 2.0)
  ctx.beginPath();
  ctx.moveTo(cx - DRAW_CONSTANTS.crosshairHalfLength, cy);
  ctx.lineTo(cx + DRAW_CONSTANTS.crosshairHalfLength, cy);
  ctx.strokeStyle = DRAW_CONSTANTS.foregroundColor;
  ctx.lineWidth = DRAW_CONSTANTS.crosshairLineWidth;
  ctx.stroke();

  // draw_line(center + Vector2(0.0, -100.0), center + Vector2(0.0, 100.0), ..., 2.0)
  ctx.beginPath();
  ctx.moveTo(cx, cy - DRAW_CONSTANTS.crosshairHalfLength);
  ctx.lineTo(cx, cy + DRAW_CONSTANTS.crosshairHalfLength);
  ctx.strokeStyle = DRAW_CONSTANTS.foregroundColor;
  ctx.lineWidth = DRAW_CONSTANTS.crosshairLineWidth;
  ctx.stroke();

  // Optional viewport origin overlay (off by default to match Godot output exactly)
  if (showCenterCoords) {
    ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = DRAW_CONSTANTS.foregroundColor;
    ctx.textAlign = 'center';
    ctx.fillText(
      `center (${cx}, ${cy}) · r=${DRAW_CONSTANTS.circleRadius} / arc=${DRAW_CONSTANTS.arcRadius}`,
      cx,
      cy + DRAW_CONSTANTS.crosshairHalfLength + 24,
    );
  }
}

export function formatTimestamp(date: Date): string {
  return date.toTimeString().slice(0, 8);
}
