import { spawn } from 'child_process';

export async function openUrl(url: string): Promise<string> {
  // Ensure URL has a protocol
  let fullUrl = url;
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    fullUrl = `https://${url}`;
  }

  return new Promise((resolve) => {
    const child = spawn('xdg-open', [fullUrl], {
      detached: true,
      stdio: 'ignore',
    });

    child.on('error', (err) => {
      resolve(`Failed to open URL: ${err.message}`);
    });

    child.unref();
    resolve(`Opened ${fullUrl} in browser`);
  });
}
