import { spawn } from 'child_process';
import { exec } from 'child_process';
import { promisify } from 'util';
import { readdir, readFile } from 'fs/promises';
import { join } from 'path';

const execAsync = promisify(exec);

// Common app name mappings
const appMappings: Record<string, string[]> = {
  firefox: ['firefox', 'Firefox', 'firefox-esr'],
  chrome: ['google-chrome', 'chromium', 'google-chrome-stable'],
  discord: ['discord', 'Discord'],
  code: ['code', 'Code', 'visual-studio-code', 'VSCodium'],
  vscode: ['code', 'Code', 'visual-studio-code'],
  spotify: ['spotify', 'Spotify'],
  slack: ['slack', 'Slack'],
  telegram: ['telegram-desktop', 'Telegram', 'telegramdesktop'],
  terminal: ['alacritty', 'kitty', 'gnome-terminal', 'konsole', 'xterm'],
  files: ['nautilus', 'dolphin', 'thunar', 'nemo', 'pcmanfm'],
  steam: ['steam', 'Steam'],
  obs: ['obs', 'com.obsproject.Studio'],
  gimp: ['gimp', 'Gimp'],
  vlc: ['vlc', 'VLC'],
  thunderbird: ['thunderbird', 'Thunderbird'],
};

function launchDetached(command: string): void {
  const child = spawn('sh', ['-c', command], {
    detached: true,
    stdio: 'ignore',
  });
  child.unref();
}

async function findDesktopFile(appName: string): Promise<string | null> {
  const searchDirs = [
    '/usr/share/applications',
    '/usr/local/share/applications',
    join(process.env.HOME || '', '.local/share/applications'),
    '/var/lib/flatpak/exports/share/applications',
    join(process.env.HOME || '', '.local/share/flatpak/exports/share/applications'),
  ];

  const possibleNames = appMappings[appName.toLowerCase()] || [appName];

  for (const dir of searchDirs) {
    try {
      const files = await readdir(dir);
      for (const name of possibleNames) {
        const match = files.find(
          (f) =>
            f.toLowerCase().includes(name.toLowerCase()) && f.endsWith('.desktop')
        );
        if (match) {
          return join(dir, match);
        }
      }
    } catch {
      // Directory doesn't exist, continue
    }
  }

  return null;
}

async function getExecFromDesktop(desktopPath: string): Promise<string | null> {
  try {
    const content = await readFile(desktopPath, 'utf-8');
    const execMatch = content.match(/^Exec=(.+)$/m);
    if (execMatch) {
      // Remove field codes like %u, %U, %f, %F
      return execMatch[1].replace(/%[uUfFdDnNickvm]/g, '').trim();
    }
  } catch {
    return null;
  }
  return null;
}

export async function launchApp(appName: string): Promise<string> {
  // First try direct command
  const directNames = appMappings[appName.toLowerCase()] || [appName];

  for (const name of directNames) {
    try {
      // Check if command exists
      await execAsync(`which ${name}`);
      // Launch detached
      launchDetached(name);
      return `Launched ${appName} successfully`;
    } catch {
      // Command not found, try next
    }
  }

  // Try .desktop file
  const desktopFile = await findDesktopFile(appName);
  if (desktopFile) {
    const execCmd = await getExecFromDesktop(desktopFile);
    if (execCmd) {
      launchDetached(execCmd);
      return `Launched ${appName} via desktop file`;
    }
  }

  // Try gtk-launch as fallback
  try {
    launchDetached(`gtk-launch ${appName}`);
    return `Launched ${appName} via gtk-launch`;
  } catch {
    // Last resort: try the name directly
    try {
      launchDetached(appName);
      return `Attempted to launch ${appName}`;
    } catch {
      return `Could not find or launch application: ${appName}`;
    }
  }
}
