import * as readline from 'readline';
import ora from 'ora';
import { ClaudeClient } from '../ai/claude-client.js';
import { output } from '../ui/output.js';

export async function startInteractive(): Promise<void> {
  const client = new ClaudeClient();

  output.box('JARVIS', 'Good day, sir. How may I assist you?\n\nType your message and press Enter.\nType "exit" or "quit" to end the session.\nType "clear" to reset conversation history.');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = (): void => {
    rl.question('\n> ', async (input) => {
      const trimmed = input.trim();

      if (!trimmed) {
        prompt();
        return;
      }

      if (trimmed.toLowerCase() === 'exit' || trimmed.toLowerCase() === 'quit') {
        output.jarvis('Goodbye, sir. Until next time.');
        rl.close();
        process.exit(0);
      }

      if (trimmed.toLowerCase() === 'clear') {
        client.clearHistory();
        output.success('Conversation history cleared.');
        prompt();
        return;
      }

      const spinner = ora({
        text: 'Processing...',
        color: 'cyan',
      }).start();

      try {
        const response = await client.chat(trimmed);
        spinner.stop();
        output.blank();
        output.jarvis(response);
      } catch (error) {
        spinner.stop();
        output.error(
          `Error: ${error instanceof Error ? error.message : String(error)}`
        );
      }

      prompt();
    });
  };

  prompt();
}
