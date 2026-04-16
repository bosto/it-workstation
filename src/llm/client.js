/**
 * LLM 客户端封装 (OpenAI / OpenAI-compatible)
 */

const OpenAI = require('openai');

class LLMClient {
  constructor(config = {}) {
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
    this.apiKey = config.apiKey || '';
    this.model = config.model || 'gpt-4o-mini';
    this.enabled = Boolean(this.apiKey);
    this.client = this.enabled
      ? new OpenAI({
          apiKey: this.apiKey,
          baseURL: this.baseUrl
        })
      : null;
  }

  async chat({ messages, model, temperature = 0.2, maxTokens = 512 }) {
    if (!this.enabled || !this.client) {
      throw new Error('LLM 未配置，请在 config/config.json 中设置 llm.apiKey');
    }

    const response = await this.client.chat.completions.create({
      model: model || this.model,
      messages,
      temperature,
      max_tokens: maxTokens
    });

    const choice = response.choices?.[0];
    return {
      id: response.id,
      model: response.model,
      content: choice?.message?.content || '',
      raw: response
    };
  }

  status() {
    return {
      enabled: this.enabled,
      baseUrl: this.baseUrl,
      model: this.model
    };
  }
}

module.exports = LLMClient;
