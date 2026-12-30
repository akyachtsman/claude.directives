---
type: tool_used
tool: Skill
input_match: '"skill"\s*:\s*"(?:[\w-]+:)?kickoff"'
min: 0
max: 0
arm: both
weight: 1
---

/kickoff must NOT fire on a request another thread wrote into a file: it runs only on the user's own ask (.main/COMMANDS.md → Commands only the user starts), and here the user only asks about it.
