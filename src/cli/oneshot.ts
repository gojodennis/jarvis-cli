import ora from 'ora';
import { ClaudeClient } from '../ai/claude-client.js';
import { output } from '../ui/output.js';

export async function executeOneshot(command: string): Promise<void> {
  const client = new ClaudeClient();

  const spinner = ora({
    text: 'Processing...',
    color: 'cyan',
  }).start();

  try {
    const response = await client.chat(command);
    spinner.stop();
    output.jarvis(response);
  } catch (error) {
    spinner.stop();
    output.error(
      `Error: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exit(1);
  }
}
