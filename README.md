# another-todo-list

## Git hooks

This repo uses a shared `commit-msg` hook in `.githooks/`.

After cloning, enable it once:

**macOS / Linux / Git Bash**

```bash
./setup-hooks.sh
```

**Windows (Command Prompt or PowerShell)**

```bat
setup-hooks.bat
```

### AI-assisted commits

If your commit message includes `[ai]` (case-insensitive), the hook:

1. Removes the `[ai]` tag
2. Appends this policy line on a new line:

```
The commit is tagged as AI-assisted per policy
```

Example:

```bash
git commit -m "add login form [ai]"
```

Becomes:

```
add login form
The commit is tagged as AI-assisted per policy
```
