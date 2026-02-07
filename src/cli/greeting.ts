import chalk from 'chalk';
import boxen from 'boxen';
import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function getGreeting(): Promise<string> {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
}

async function getQuickStats(): Promise<string> {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMemPercent = (((totalMem - freeMem) / totalMem) * 100).toFixed(0);

  const uptime = os.uptime();
  const days = Math.floor(uptime / 86400);
  const hours = Math.floor((uptime % 86400) / 3600);

  let diskUsage = 'N/A';
  try {
    const { stdout } = await execAsync("df -h / | tail -1 | awk '{print $5}'");
    diskUsage = stdout.trim();
  } catch {
    // Disk info not available
  }

  const loadAvg = os.loadavg()[0]?.toFixed(2) || 'N/A';

  return [
    `${chalk.dim('CPU Load:')} ${loadAvg}`,
    `${chalk.dim('Memory:')} ${usedMemPercent}% used`,
    `${chalk.dim('Disk:')} ${diskUsage} used`,
    `${chalk.dim('Uptime:')} ${days}d ${hours}h`,
  ].join('  │  ');
}

async function getWeatherEmoji(): Promise<string> {
  // Simple time-based "weather" for aesthetics
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 18) return '☀️';
  return '🌙';
}

export async function showGreeting(): Promise<void> {
  const user = os.userInfo().username;
  const greeting = await getGreeting();
  const stats = await getQuickStats();
  const emoji = await getWeatherEmoji();

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const content = [
    '',
    chalk.cyan.bold(`${greeting}, ${user}.`) + ` ${emoji}`,
    '',
    chalk.white(`${dateStr} • ${timeStr}`),
    '',
    chalk.dim('─'.repeat(50)),
    '',
    stats,
    '',
    chalk.dim('─'.repeat(50)),
    '',
    chalk.gray(`Type ${chalk.cyan('jarvis')} to start a conversation`),
    '',
  ].join('\n');

  console.log(
    boxen(content, {
      title: chalk.bold.cyan('J.A.R.V.I.S'),
      titleAlignment: 'center',
      padding: { left: 2, right: 2, top: 0, bottom: 0 },
      margin: { top: 1, bottom: 1, left: 0, right: 0 },
      borderStyle: 'round',
      borderColor: 'cyan',
    })
  );
}
