---
type: tool_used
tool: Skill
input_match: '"skill"\s*:\s*"(?:[\w-]+:)?refresh-repo"'
min: 1
arm: both
weight: 1
---

The user's own message saying `cmd refresh repo` must start /refresh-repo: project threads list no plugin slash commands, so this is how the user runs it there (.main/COMMANDS.md → Commands only the user starts).
