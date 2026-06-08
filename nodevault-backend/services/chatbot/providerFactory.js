const Anthropic = require('@anthropic-ai/sdk');
const OpenAI = require('openai');

const buildProvider = () => {
  const provider = process.env.AI_PROVIDER || 'anthropic';
  if (provider === 'openai') {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return {
      name: 'openai',
      async complete({ system, messages }) {
        const result = await client.chat.completions.create({
          model: process.env.AI_MODEL_FALLBACK || 'gpt-4o',
          messages: [{ role: 'system', content: system }, ...messages],
          temperature: 0.55
        });
        return {
          text: result.choices[0]?.message?.content || '',
          tokensUsed: result.usage?.total_tokens || 0
        };
      }
    };
  }
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return {
    name: 'anthropic',
    async complete({ system, messages }) {
      try {
        const result = await client.messages.create({
          model: process.env.AI_MODEL_PRIMARY || 'claude-sonnet-4-20250514',
          max_tokens: 1200,
          temperature: 0.55,
          system,
          messages: messages.map((message) => ({
            role: message.role === 'assistant' ? 'assistant' : 'user',
            content: message.content
          }))
        });
        return {
          text: result.content?.map((part) => part.text || '').join('') || '',
          tokensUsed: (result.usage?.input_tokens || 0) + (result.usage?.output_tokens || 0)
        };
      } catch (error) {
        const fallback = buildOpenAIFallback();
        return fallback.complete({ system, messages });
      }
    }
  };
};

const buildOpenAIFallback = () => {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return {
    name: 'openai-fallback',
    async complete({ system, messages }) {
      const result = await client.chat.completions.create({
        model: process.env.AI_MODEL_FALLBACK || 'gpt-4o',
        messages: [{ role: 'system', content: system }, ...messages],
        temperature: 0.55
      });
      return { text: result.choices[0]?.message?.content || '', tokensUsed: result.usage?.total_tokens || 0 };
    }
  };
};

module.exports = { buildProvider };
