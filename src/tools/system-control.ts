import { spawn, exec } from 'child_process';
import { promisify } from 'util';
import * as os from 'os';

const execAsync = promisify(exec);

function launchDetached(command: string): void {
  const child = spawn('sh', ['-c', command], {
    detached: true,
    stdio: 'ignore',
  });
  child.unref();
}

export async function controlVolume(
  action: string,
  value?: number
): Promise<string> {
  try {
    switch (action) {
      case 'up':
        await execAsync('pactl set-sink-volume @DEFAULT_SINK@ +10%');
        return 'Volume increased by 10%';
      case 'down':
        await execAsync('pactl set-sink-volume @DEFAULT_SINK@ -10%');
        return 'Volume decreased by 10%';
      case 'mute':
        await execAsync('pactl set-sink-mute @DEFAULT_SINK@ 1');
        return 'Volume muted';
      case 'unmute':
        await execAsync('pactl set-sink-mute @DEFAULT_SINK@ 0');
        return 'Volume unmuted';
      case 'set':
        if (value !== undefined) {
          const safeValue = Math.max(0, Math.min(100, value));
          await execAsync(`pactl set-sink-volume @DEFAULT_SINK@ ${safeValue}%`);
          return `Volume set to ${safeValue}%`;
        }
        return 'No value provided for volume set';
      default:
        return `Unknown volume action: ${action}`;
    }
  } catch (error) {
    return `Volume control error: ${error instanceof Error ? error.message : String(error)}`;
  }
}

export async function controlBrightness(
  action: string,
  value?: number
): Promise<string> {
  try {
    switch (action) {
      case 'up':
        await execAsync('brightnessctl set +10%');
        return 'Brightness increased by 10%';
      case 'down':
        await execAsync('brightnessctl set 10%-');
        return 'Brightness decreased by 10%';
      case 'set':
        if (value !== undefined) {
          const safeValue = Math.max(0, Math.min(100, value));
          await execAsync(`brightnessctl set ${safeValue}%`);
          return `Brightness set to ${safeValue}%`;
        }
        return 'No value provided for brightness set';
      default:
        return `Unknown brightness action: ${action}`;
    }
  } catch (error) {
    return `Brightness control error: ${error instanceof Error ? error.message : String(error)}`;
  }
}

export async function lockScreen(): Promise<string> {
  try {
    launchDetached('hyprlock');
    return 'Screen locked';
  } catch (error) {
    return `Lock screen error: ${error instanceof Error ? error.message : String(error)}`;
  }
}

export async function getSystemInfo(): Promise<string> {
  try {
    const cpuInfo = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const uptime = os.uptime();

    // Get disk usage
    let diskInfo = 'N/A';
    try {
      const { stdout } = await execAsync("df -h / | tail -1 | awk '{print $3\"/\"$2\" (\"$5\" used)\"}'");
      diskInfo = stdout.trim();
    } catch {
      // Disk info not available
    }

    // Get CPU load
    const loadAvg = os.loadavg();

    // Format uptime
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);

    const info = {
      hostname: os.hostname(),
      platform: `${os.type()} ${os.release()}`,
      cpu: `${cpuInfo[0]?.model || 'Unknown'} (${cpuInfo.length} cores)`,
      loadAverage: loadAvg.map((l) => l.toFixed(2)).join(', '),
      memory: `${formatBytes(usedMem)} / ${formatBytes(totalMem)} (${((usedMem / totalMem) * 100).toFixed(1)}% used)`,
      disk: diskInfo,
      uptime: `${days}d ${hours}h ${minutes}m`,
    };

    return JSON.stringify(info, null, 2);
  } catch (error) {
    return `System info error: ${error instanceof Error ? error.message : String(error)}`;
  }
}

function formatBytes(bytes: number): string {
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toFixed(1)}GB`;
}

export async function runCommand(command: string): Promise<string> {
  // Basic safety check - block dangerous commands
  const dangerous = ['rm -rf /', 'mkfs', ':(){', 'dd if=', '> /dev/sd'];
  if (dangerous.some((d) => command.includes(d))) {
    return 'Command blocked for safety reasons';
  }

  try {
    const { stdout, stderr } = await execAsync(command, { timeout: 30000 });
    if (stderr && !stdout) {
      return `Error: ${stderr}`;
    }
    return stdout || 'Command executed successfully (no output)';
  } catch (error) {
    return `Command error: ${error instanceof Error ? error.message : String(error)}`;
  }
}
