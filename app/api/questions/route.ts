import { generateText } from 'ai'

const fallbacks: Record<string, Array<{ question: string }>> = {
  coding: [
    { question: 'Explain the difference between malloc() and calloc() in C. When would you use one over the other?' },
    { question: 'Write a C function to reverse a singly linked list. Explain your pointer manipulation.' },
    { question: 'What is a dangling pointer in C? Provide an example and explain how to avoid it.' },
  ],
  aptitude: [
    { question: 'If 5 machines make 5 widgets in 5 minutes, how long would 100 machines take to make 100 widgets?' },
    { question: 'Find the next number in the series: 2, 6, 12, 20, 30, ?' },
    { question: 'A train travels 60 km/h for 2 hours, then 80 km/h for 3 hours. What is the average speed for the entire journey?' },
  ],
  communication: [
    { question: 'Write a professional email to your manager requesting a deadline extension for a project, providing a valid reason.' },
    { question: 'Explain a complex technical concept (like recursion) to a non-technical person in simple language.' },
    { question: 'How would you handle a disagreement with a colleague about a project approach? Describe your strategy.' },
  ],
  interview: [
    { question: 'Tell me about a challenging project you worked on and how you overcame the difficulties.' },
    { question: 'How do you prioritize tasks when you have multiple competing deadlines?' },
    { question: 'Describe a situation where you had to learn something completely new in a short timeframe.' },
  ],
}

export async function POST(req: Request) {
  const { skill, count } = await req.json()

  const promptMap: Record<string, string> = {
    coding: `Generate ${count || 3} C programming questions for an assessment. Mix difficulty levels.
Each question should test practical C knowledge (pointers, memory, syntax, algorithms in C).
Return a JSON array of objects with field "question" (string).
Return ONLY the JSON array, no markdown.`,
    aptitude: `Generate ${count || 3} aptitude questions covering logical reasoning, number series, and quantitative analysis.
Return a JSON array of objects with field "question" (string).
Return ONLY the JSON array, no markdown.`,
    communication: `Generate ${count || 3} communication skill assessment questions.
Questions should test professional writing, clarity, and articulation.
Return a JSON array of objects with field "question" (string).
Return ONLY the JSON array, no markdown.`,
    interview: `Generate ${count || 3} common technical interview questions that test both technical knowledge and communication skills.
Return a JSON array of objects with field "question" (string).
Return ONLY the JSON array, no markdown.`,
  }

  try {
    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      prompt: promptMap[skill] || promptMap.coding,
    })

    const parsed = JSON.parse(result.text)
    return Response.json(parsed)
  } catch {
    return Response.json(fallbacks[skill] || fallbacks.coding)
  }
}
