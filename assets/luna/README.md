# Miss Luna character pose sprites

The story controller now looks for transparent 512x512 PNG poses in this directory.

Expected filenames:
- `luna_standing.png`
- `luna_greeting.png`
- `luna_pointing.png`
- `luna_guiding_star.png`
- `luna_holding_magic_wand.png`
- `luna_running.png`
- `luna_kneeling.png`
- `luna_showing_star.png`
- `luna_reaching_down.png`
- `luna_looking_with_magnifier.png`
- `luna_reading_map.png`
- `luna_thinking.png`
- `luna_celebrating.png`
- `luna_hugging_rabbit.png`
- `luna_welcoming.png`
- `luna_back_view.png`
- `luna_side_view.png`
- `luna_three_quarter_view.png`
- `luna_feeding_rabbit.png`
- `luna_rabbit_friend.png`

These files are generated as a separate sprite pack and must be added here before the browser can display the new poses. Until then, the page falls back to the existing Luna portrait. The pose controller maps story beats to the corresponding filenames.
