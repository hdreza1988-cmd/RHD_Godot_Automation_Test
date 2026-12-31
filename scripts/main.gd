extends Node2D

const MARKER := "RHD_AUTOMATION_SMOKE_TEST: main scene started successfully."

func _ready() -> void:
	print(MARKER)
	queue_redraw()

func _draw() -> void:
	var center := get_viewport_rect().size * 0.5
	draw_circle(center, 48.0, Color(0.20, 0.72, 0.48, 1.0))
	draw_arc(center, 68.0, 0.0, TAU, 64, Color(0.92, 0.96, 1.0, 1.0), 3.0)
	draw_line(center + Vector2(-100.0, 0.0), center + Vector2(100.0, 0.0), Color(0.92, 0.96, 1.0, 1.0), 2.0)
	draw_line(center + Vector2(0.0, -100.0), center + Vector2(0.0, 100.0), Color(0.92, 0.96, 1.0, 1.0), 2.0)
