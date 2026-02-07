import Anthropic from '@anthropic-ai/sdk';
import { launchApp } from '../tools/app-launcher.js';
import { openUrl } from '../tools/url-opener.js';
import {
  controlVolume,
  controlBrightness,
  lockScreen,
  getSystemInfo,
  runCommand,
} from '../tools/system-control.js';

export const tools: Anthropic.Tool[] = [
  {
    name: 'open_app',
    description:
      'Launch an application by name. Supports common apps like firefox, discord, code (VS Code), spotify, slack, telegram, etc.',
    input_schema: {
      type: 'object' as const,
      properties: {
        app_name: {
          type: 'string',
          description: 'Name of the application to launch (e.g., firefox, discord, code)',
        },
      },
      required: ['app_name'],
    },
  },
  {
    name: 'open_url',
    description: 'Open a URL in the default web browser',
    input_schema: {
      type: 'object' as const,
      properties: {
        url: {
          type: 'string',
          description: 'The URL to open (e.g., https://github.com)',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'control_volume',
    description: 'Control system audio volume',
    input_schema: {
      type: 'object' as const,
      properties: {
        action: {
          type: 'string',
          enum: ['up', 'down', 'mute', 'unmute', 'set'],
          description: 'Volume action to perform',
        },
        value: {
          type: 'number',
          description: 'Volume percentage (0-100) when action is "set"',
        },
      },
      required: ['action'],
    },
  },
  {
    name: 'control_brightness',
    description: 'Control screen brightness',
    input_schema: {
      type: 'object' as const,
      properties: {
        action: {
          type: 'string',
          enum: ['up', 'down', 'set'],
          description: 'Brightness action to perform',
        },
        value: {
          type: 'number',
          description: 'Brightness percentage (0-100) when action is "set"',
        },
      },
      required: ['action'],
    },
  },
  {
    name: 'lock_screen',
    description: 'Lock the screen using hyprlock',
    input_schema: {
      type: 'object' as const,
      properties: {},
      required: [],
    },
  },
  {
    name: 'get_system_info',
    description: 'Get system information including CPU, memory, disk usage, and uptime',
    input_schema: {
      type: 'object' as const,
      properties: {},
      required: [],
    },
  },
  {
    name: 'run_command',
    description:
      'Execute a shell command. Use with caution - for simple system operations only.',
    input_schema: {
      type: 'object' as const,
      properties: {
        command: {
          type: 'string',
          description: 'The shell command to execute',
        },
      },
      required: ['command'],
    },
  },
];

export async function executeTool(
  name: string,
  input: Record<string, unknown>
): Promise<string> {
  try {
    switch (name) {
      case 'open_app':
        return await launchApp(input.app_name as string);
      case 'open_url':
        return await openUrl(input.url as string);
      case 'control_volume':
        return await controlVolume(
          input.action as string,
          input.value as number | undefined
        );
      case 'control_brightness':
        return await controlBrightness(
          input.action as string,
          input.value as number | undefined
        );
      case 'lock_screen':
        return await lockScreen();
      case 'get_system_info':
        return await getSystemInfo();
      case 'run_command':
        return await runCommand(input.command as string);
      default:
        return `Unknown tool: ${name}`;
    }
  } catch (error) {
    return `Error executing ${name}: ${error instanceof Error ? error.message : String(error)}`;
  }
}
