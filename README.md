# Obsidian Heatmap Calendar

📊 A GitHub-style heatmap calendar plugin for Obsidian, showing your daily file creation activity.

<img width="2276" height="766" alt="image" src="https://github.com/user-attachments/assets/f187a22d-845d-470b-8232-a58e247c3640" />


## Features

- **📅 GitHub-style Heatmap** - Visualize your file creation activity over the past year
- **🔍 Click to Expand** - Click any day to see the files created on that day
- **🎨 Fresh Design** - Clean, modern UI with light/dark mode support
- **📊 Statistics** - View total files, active days, and daily average at a glance
- **⚙️ Customizable** - Adjust cell size and toggle day labels

## Installation

### From Obsidian Community Plugins (Recommended)
1. Open Obsidian Settings
2. Go to Community Plugins
3. Search for "Heatmap Calendar"
4. Install and enable

### Manual Installation
1. Download the latest release
2. Copy the folder to your vault's `.obsidian/plugins/` directory
3. Enable the plugin in Obsidian Settings

## Usage

### Open the Heatmap
- Click the 🔥 icon in the left sidebar
- Or use the command palette: `Ctrl/Cmd + P` → "Open Heatmap Calendar"

### View File Details
- Hover over any cell to see the date and file count
- Click on a colored cell to expand and see the files created that day
- Click any file in the expanded list to open it

### Color Levels
| Color | Files Created |
|-------|---------------|
| 🟪 Level 0 | No files |
| 🟩 Level 1 | 1-2 files |
| 🟩 Level 2 | 3-5 files |
| 🟩 Level 3 | 6-10 files |
| 🟩 Level 4 | 10+ files |

## Settings

| Setting | Description | Default |
|---------|-------------|---------|
| Cell Size | Size of each day cell (10-16px) | 12px |
| Show Day Labels | Display Mon/Wed/Fri labels | On |

## Development

```bash
# Clone the repository
git clone https://github.com/XGuider/obsidian-heatmap-calendar.git

# Install dependencies
npm install

# Build the plugin
npm run build
```

## License

MIT

## Credits

Inspired by GitHub's contribution graph.
