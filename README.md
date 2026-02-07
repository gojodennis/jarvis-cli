# JARVIS CLI

A personal AI assistant CLI inspired by Iron Man's JARVIS. Control your system, launch apps, browse the web, and have conversations - all from your terminal.

## Features

- **Interactive Mode** - REPL-style conversation with context memory
- **One-shot Mode** - Execute single commands and exit
- **Login Greeting** - Beautiful styled greeting with system stats
- **System Control** - Volume, brightness, screen lock
- **App Launcher** - Launch applications by name
- **URL Opener** - Open websites in your default browser
- **Shell Commands** - Execute commands with safety checks

## Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/jarvis-cli.git
cd jarvis-cli

# Install dependencies
npm install

# Build
npm run build

# Link globally (optional)
npm link

# Or create a local alias
mkdir -p ~/bin
ln -sf $(pwd)/bin/jarvis.js ~/bin/jarvis
```

## Configuration

JARVIS uses an Anthropic-compatible API proxy. Set the proxy URL in `src/ai/claude-client.ts`:

```typescript
const client = new Anthropic({
  baseURL: 'http://localhost:8080',  // Your proxy URL
  apiKey: 'not-needed',
});
```

## Usage

### Interactive Mode

Start a conversation with JARVIS:

```bash
jarvis
```

Commands in interactive mode:
- Type your message and press Enter
- `clear` - Reset conversation history
- `exit` or `quit` - End session

### One-shot Mode

Execute a single command:

```bash
jarvis "open firefox"
jarvis "set volume to 50%"
jarvis "go to github.com"
jarvis "what's my system status?"
jarvis "lock my screen"
```

### Login Greeting

Show a styled greeting with system information:

```bash
jarvis --greet
```

Add to your `~/.bashrc` or `~/.zshrc` for automatic greeting:

```bash
echo 'jarvis --greet' >> ~/.bashrc
```

## Available Tools

JARVIS has access to these tools:

| Tool | Description |
|------|-------------|
| `open_app` | Launch applications (firefox, discord, code, spotify, etc.) |
| `open_url` | Open URLs in the default browser |
| `control_volume` | Volume up/down/mute/unmute/set (via pactl) |
| `control_brightness` | Brightness up/down/set (via brightnessctl) |
| `lock_screen` | Lock screen (via hyprlock) |
| `get_system_info` | Get CPU, memory, disk usage, uptime |
| `run_command` | Execute shell commands (with safety checks) |

## Supported Applications

The app launcher recognizes common application names:

- **Browsers**: firefox, chrome, chromium
- **Communication**: discord, slack, telegram
- **Development**: code/vscode, terminal
- **Media**: spotify, vlc, obs
- **Utilities**: files, gimp, thunderbird, steam

## System Requirements

- **Node.js** 18+
- **Linux** with:
  - `pactl` (PulseAudio) for volume control
  - `brightnessctl` for brightness control
  - `hyprlock` for screen locking
  - `xdg-open` for URL opening

## Project Structure

```
jarvis/
├── package.json
├── tsconfig.json
├── bin/jarvis.js              # Executable entry point
├── src/
│   ├── index.ts               # CLI entry (commander)
│   ├── ai/
│   │   ├── claude-client.ts   # Anthropic SDK wrapper
│   │   └── tools.ts           # Tool definitions
│   ├── cli/
│   │   ├── interactive.ts     # REPL mode
│   │   ├── oneshot.ts         # Single command mode
│   │   └── greeting.ts        # Login greeting
│   ├── tools/
│   │   ├── app-launcher.ts    # App launching logic
│   │   ├── url-opener.ts      # URL opening logic
│   │   └── system-control.ts  # System control functions
│   └── ui/
│       └── output.ts          # Styled console output
└── scripts/
    └── install.sh             # Installation helper
```

## Development

```bash
# Watch mode for development
npm run dev

# Build
npm run build

# Run directly
node dist/index.js --greet
node dist/index.js "hello"
node dist/index.js
```

## License

MIT
