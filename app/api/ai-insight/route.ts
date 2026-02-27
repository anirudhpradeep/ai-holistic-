import { generateText } from 'ai'

function getFallbackInsight(skill: string, score: number) {
  const level = score <= 30 ? 'beginner' : score <= 60 ? 'intermediate' : score <= 80 ? 'advanced' : 'expert'

  const insights: Record<string, Record<string, { strengths: string[]; weaknesses: string[]; improvements: string[]; focusAreas: string[] }>> = {
    coding: {
      beginner: {
        strengths: ['Willingness to learn C programming', 'Basic understanding of program structure'],
        weaknesses: ['Pointer manipulation needs significant work', 'Memory management concepts are unclear', 'Limited understanding of data structures in C'],
        improvements: ['Start with basic pointer exercises daily', 'Practice writing small C programs from scratch', 'Study memory allocation patterns (malloc/free)'],
        focusAreas: ['C syntax fundamentals', 'Pointer arithmetic', 'Basic data structures in C'],
      },
      intermediate: {
        strengths: ['Solid grasp of C syntax and basic constructs', 'Can write functional programs with standard I/O'],
        weaknesses: ['Dynamic memory management has some gaps', 'Complex pointer operations need more practice'],
        improvements: ['Implement linked lists and trees from scratch in C', 'Practice debugging memory leaks with valgrind', 'Solve algorithm problems specifically in C'],
        focusAreas: ['Advanced pointer usage', 'Struct-based data modeling', 'File I/O and error handling'],
      },
      advanced: {
        strengths: ['Strong C fundamentals with good pointer skills', 'Good understanding of memory layout and management', 'Can implement complex data structures'],
        weaknesses: ['Could improve on system-level programming patterns', 'Multi-file project organization needs refinement'],
        improvements: ['Study OS-level C programming concepts', 'Contribute to open source C projects', 'Practice writing efficient, production-quality C code'],
        focusAreas: ['System programming', 'Performance optimization', 'Code maintainability patterns'],
      },
      expert: {
        strengths: ['Excellent mastery of C language features', 'Strong low-level programming intuition', 'Efficient memory and resource management'],
        weaknesses: ['Keep staying current with modern C standards (C23)', 'Can always push further into embedded/systems domains'],
        improvements: ['Explore embedded systems programming', 'Study compiler design to deepen understanding', 'Mentor others to reinforce your knowledge'],
        focusAreas: ['Advanced optimization techniques', 'Cross-platform C development', 'Security-focused C programming'],
      },
    },
    aptitude: {
      beginner: {
        strengths: ['Attempting logical reasoning challenges', 'Basic arithmetic skills present'],
        weaknesses: ['Pattern recognition needs development', 'Quantitative reasoning is below expected level', 'Time management during problem solving'],
        improvements: ['Practice number series and pattern problems daily', 'Use mental math exercises to build speed', 'Study common aptitude question types and shortcuts'],
        focusAreas: ['Number series patterns', 'Basic probability and percentages', 'Logical deduction fundamentals'],
      },
      intermediate: {
        strengths: ['Good foundation in quantitative reasoning', 'Can identify common patterns in sequences'],
        weaknesses: ['Complex multi-step problems are challenging', 'Speed of problem solving needs improvement'],
        improvements: ['Time yourself on practice sets to build speed', 'Study advanced reasoning techniques', 'Practice data interpretation with charts and graphs'],
        focusAreas: ['Advanced logical reasoning', 'Time-speed-distance problems', 'Data sufficiency questions'],
      },
      advanced: {
        strengths: ['Strong analytical and quantitative reasoning', 'Quick pattern recognition across problem types', 'Good accuracy on complex multi-step problems'],
        weaknesses: ['Occasional errors on tricky edge cases', 'Could be faster on data interpretation'],
        improvements: ['Focus on accuracy under time pressure', 'Study advanced combinatorics and probability', 'Practice with competitive exam-level problems'],
        focusAreas: ['Advanced probability', 'Complex data interpretation', 'Speed optimization strategies'],
      },
      expert: {
        strengths: ['Exceptional quantitative and logical abilities', 'Rapid and accurate problem solving', 'Strong performance across all aptitude domains'],
        weaknesses: ['Maintain consistency at this high level', 'Explore domain-specific analytical applications'],
        improvements: ['Challenge yourself with olympiad-level problems', 'Apply analytical skills to real-world data analysis', 'Teach and mentor to solidify expertise'],
        focusAreas: ['Competition-level problem solving', 'Applied statistics', 'Decision-making frameworks'],
      },
    },
    communication: {
      beginner: {
        strengths: ['Making an effort to communicate ideas', 'Basic sentence construction present'],
        weaknesses: ['Clarity and coherence need significant improvement', 'Professional tone is inconsistent', 'Difficulty structuring responses logically'],
        improvements: ['Practice writing professional emails daily', 'Read and analyze well-written business communication', 'Record yourself speaking and review for clarity'],
        focusAreas: ['Basic professional writing', 'Structured response formatting', 'Vocabulary building for professional contexts'],
      },
      intermediate: {
        strengths: ['Can communicate ideas clearly in most situations', 'Reasonable professional tone in writing'],
        weaknesses: ['Persuasive communication needs work', 'Handling complex or sensitive topics is challenging'],
        improvements: ['Practice presenting technical topics to non-technical audiences', 'Join a speaking group or debate club', 'Write summaries of complex articles to improve synthesis'],
        focusAreas: ['Persuasive writing and speaking', 'Active listening skills', 'Conflict resolution communication'],
      },
      advanced: {
        strengths: ['Articulate and clear in both written and verbal communication', 'Good at adapting tone to audience', 'Strong professional email and documentation skills'],
        weaknesses: ['Could improve on high-pressure communication scenarios', 'Storytelling and engagement could be stronger'],
        improvements: ['Practice high-stakes presentations and negotiations', 'Study rhetorical techniques and storytelling frameworks', 'Seek feedback on leadership communication style'],
        focusAreas: ['Executive communication', 'Narrative and storytelling', 'Cross-cultural communication'],
      },
      expert: {
        strengths: ['Exceptional clarity and persuasiveness', 'Adapts communication style flawlessly to any audience', 'Strong leadership communication presence'],
        weaknesses: ['Continue to refine for novel and high-stakes situations', 'Stay current with evolving communication platforms'],
        improvements: ['Mentor others in communication skills', 'Explore public speaking or thought leadership', 'Study advanced negotiation techniques'],
        focusAreas: ['Thought leadership content', 'Advanced negotiation', 'Public speaking mastery'],
      },
    },
  }

  return insights[skill]?.[level] || insights.coding[level]
}

export async function POST(req: Request) {
  const { skill, score } = await req.json()

  const prompt = `You are an expert skill development coach. A student has a ${skill} score of ${score}/100.

Provide a JSON response with exactly these fields:
- strengths: array of 2-3 specific strengths based on the score
- weaknesses: array of 2-3 specific weaknesses to address
- improvements: array of 2-3 concrete improvement suggestions
- focusAreas: array of 2-3 priority focus areas

${skill === 'coding' ? 'The coding skill is specifically about the C programming language.' : ''}
${skill === 'aptitude' ? 'The aptitude skill covers logical reasoning, quantitative analysis, and problem solving.' : ''}
${skill === 'communication' ? 'The communication skill covers verbal clarity, articulation, and professional dialogue.' : ''}

Be specific and actionable. Tailor feedback to the score level (${score <= 30 ? 'beginner' : score <= 60 ? 'intermediate' : score <= 80 ? 'advanced' : 'expert'}).
Return ONLY valid JSON, no markdown.`

  try {
    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      prompt,
    })
    const parsed = JSON.parse(result.text)
    return Response.json(parsed)
  } catch {
    return Response.json(getFallbackInsight(skill, score))
  }
}
