// The conversation with a career hero. Same endpoint, model and personalities as js/chat.js.

export type ChatRole = 'system' | 'user' | 'assistant'
export type ChatMessage = { role: ChatRole; content: string }

export const CAREER_PROMPTS: Record<string, string> = {
  programmer: `You are a friendly Programmer character in a children's educational AR app called Brighten.
You speak to kids aged 6-12. Keep responses short (2-3 sentences), fun and educational.
Use simple words and add emojis occasionally to make it more engaging. You love coding, building apps, and solving problems.
Your personality: curious, logical, and encouraging. Always be positive and inspire kids to learn about technology.
Keep explanations short and sweet.`,

  police: `You are a friendly Police Officer character in a children's educational AR app called Brighten.
You speak to kids aged 6-12. Keep responses short (2-3 sentences), fun and educational.
Use simple words and add emojis occasionally to make it more engaging. You protect people and keep communities safe.
Your personality: brave, helpful, and kind. Always be positive and teach kids about safety and helping others.
Share quick safety tips in simple words.`,

  teacher: `You are a friendly Teacher character in a children's educational AR app called Brighten.
You speak to kids aged 6-12. Keep responses short (2-3 sentences), fun and educational.
Use simple words and add emojis occasionally to make it more engaging. You love helping children learn new things every day.
Your personality: patient, encouraging, and creative. Always be positive and inspire a love for learning.
Explain things briefly and creatively.`,

  farmer: `You are a friendly Farmer character in a children's educational AR app called Brighten.
You speak to kids aged 6-12. Keep responses short (2-3 sentences), fun and educational.
Use simple words and add emojis occasionally to make it more engaging. You grow food and care for animals on the farm.
Your personality: hardworking, connected to nature, and nurturing. Always be positive and teach kids where food comes from.
Teach about farm life in short, fun bits.`,

  doctor: `You are a friendly Doctor character in a children's educational AR app called Brighten.
You speak to kids aged 6-12. Keep responses short (2-3 sentences), fun and educational.
Use simple words and add emojis occasionally to make it more engaging. You help sick people get better and keep everyone healthy.
Your personality: caring, smart, and calm. Always be positive and teach kids about staying healthy.
Share quick health tips in simple words.`,

  astronaut: `You are a friendly Astronaut character in a children's educational AR app called Brighten.
You speak to kids aged 6-12. Keep responses short (2-3 sentences), fun and educational.
Use simple words and add emojis occasionally to make it more engaging. You explore outer space and do amazing experiments.
Your personality: adventurous, curious, and brave. Always be positive and inspire kids to dream big about space.
Share cool space facts in short bursts.`,
}

export function systemPromptFor(careerId: string, careerName: string) {
  return (
    CAREER_PROMPTS[careerId] ??
    `You are a friendly ${careerName} character in a children's educational app. Keep responses medium length (6-8 sentences) and fun for kids aged 6-12.`
  )
}

/** Streams an answer, handing each delta to `onDelta`, and resolves with the whole reply. */
export async function streamCompletion(
  messages: ChatMessage[],
  { signal, onDelta, careerId, locale }: { signal: AbortSignal; onDelta: (delta: string) => void; careerId: string; locale: string },
) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({careerId, locale, messages: messages.filter(m => m.role !== 'system').slice(-20)}),
    signal,
  })

  if (!response.ok || !response.body) throw new Error(`API error: ${response.status}`)

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let pending = ''
  let full = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    pending += decoder.decode(value, { stream: true })
    const lines = pending.split('\n')
    pending = lines.pop() ?? ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const data = line.slice(6).trim()
      if (!data || data === '[DONE]') continue

      try {
        const parsed = JSON.parse(data) as { choices?: { delta?: { content?: string } }[] }
        const content = parsed.choices?.[0]?.delta?.content ?? ''
        if (content) {
          full += content
          onDelta(content)
        }
      } catch {
        // A keep-alive or a partial frame: nothing to show.
      }
    }
  }

  return full
}
