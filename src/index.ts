#!/usr/bin/env node

import { Command } from 'commander';
import { startInteractive } from './cli/interactive.js';
import { executeOneshot } from './cli/oneshot.js';
import { showGreeting } from './cli/greeting.js';

const program = new Command();

program
  .name('jarvis')
  .description('Your personal AI assistant')
  .version('1.0.0');

program
  .option('-g, --greet', 'Show greeting message with system info')
  .argument('[command...]', 'Command to execute (one-shot mode)')
  .action(async (commandParts: string[], options: { greet?: boolean }) => {
    if (options.greet) {
      await showGreeting();
      return;
    }

    const command = commandParts.join(' ').trim();

    if (command) {
      // One-shot mode
      await executeOneshot(command);
    } else {
      // Interactive mode
      await startInteractive();
    }
  });

program.parse();
