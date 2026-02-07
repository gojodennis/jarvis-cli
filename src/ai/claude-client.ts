import Anthropic from '@anthropic-ai/sdk';
import { tools, executeTool } from './tools.js';
import { output } from '../ui/output.js';

const client = new Anthropic({
  baseURL: 'http://localhost:8080',
  apiKey: 'not-needed', // Proxy handles auth
});

export class ClaudeClient {
  private conversationHistory: Anthropic.MessageParam[] = [];
  private systemPrompt = `You are JARVIS, a highly capable AI assistant inspired by Iron Man's AI. You help the user control their system, open applications, browse the web, and perform various tasks.

You have access to tools for:
- Opening applications (Firefox, Discord, VS Code, etc.)
- Opening URLs in the browser
- Controlling system volume
- Controlling screen brightness
- Locking the screen
- Getting system information
- Running shell commands (with user confirmation)

Be helpful, efficient, and slightly witty like JARVIS. Keep responses concise but informative.`;

  async chat(userMessage: string): Promise<string> {
    this.conversationHistory.push({
      role: 'user',
      content: userMessage,
    });

    let response = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 4096,
      system: this.systemPrompt,
      tools,
      messages: this.conversationHistory,
    });

    // Handle tool use loop
    while (response.stop_reason === 'tool_use') {
      const assistantContent = response.content;
      this.conversationHistory.push({
        role: 'assistant',
        content: assistantContent,
      });

      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of assistantContent) {
        if (block.type === 'tool_use') {
          output.tool(block.name, JSON.stringify(block.input));
          const result = await executeTool(block.name, block.input as Record<string, unknown>);
          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: result,
          });
        }
      }

      this.conversationHistory.push({
        role: 'user',
        content: toolResults,
      });

      response = await client.messages.create({
        model: 'claude-sonnet-4-5',
        max_tokens: 4096,
        system: this.systemPrompt,
        tools,
        messages: this.conversationHistory,
      });
    }

    // Extract text response
    const textContent = response.content.find((block) => block.type === 'text');
    const assistantMessage = textContent?.type === 'text' ? textContent.text : '';

    this.conversationHistory.push({
      role: 'assistant',
      content: response.content,
    });

    return assistantMessage;
  }

  clearHistory(): void {
    this.conversationHistory = [];
  }
}
