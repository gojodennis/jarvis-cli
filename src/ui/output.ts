import chalk from 'chalk';
import boxen from 'boxen';

export const output = {
  info(message: string): void {
    console.log(chalk.blue('ℹ'), message);
  },

  success(message: string): void {
    console.log(chalk.green('✓'), message);
  },

  error(message: string): void {
    console.log(chalk.red('✗'), message);
  },

  warning(message: string): void {
    console.log(chalk.yellow('⚠'), message);
  },

  jarvis(message: string): void {
    console.log(chalk.cyan.bold('JARVIS:'), message);
  },

  user(message: string): void {
    console.log(chalk.gray('You:'), message);
  },

  tool(name: string, result: string): void {
    console.log(chalk.magenta(`[${name}]`), chalk.dim(result));
  },

  box(title: string, content: string): void {
    console.log(
      boxen(content, {
        title,
        titleAlignment: 'center',
        padding: 1,
        margin: 1,
        borderStyle: 'round',
        borderColor: 'cyan',
      })
    );
  },

  divider(): void {
    console.log(chalk.dim('─'.repeat(50)));
  },

  blank(): void {
    console.log();
  },
};
