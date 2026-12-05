// Local demo generator — topic-aware templates, no API key needed.
// Results are labelled "Demo mode" in the UI. When a chapter text is supplied,
// summaries, key points and flashcards use real sentences from that text.

function sentences(text) {
  if (!text) return []
  return text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 25)
}
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s }

const MCQ_TEMPLATES = [
  (t) => ({ q: `What is the main idea of ${t}?`, a: `The central concept and process of ${t}`, wrong: [`A side detail of ${t}`, `An unrelated topic`, `Only the history of ${t}`], why: `The main idea is the central concept of ${t}.` }),
  (t) => ({ q: `Which of the following best describes ${t}?`, a: `A process with clear steps and a purpose`, wrong: [`A single random event`, `A list of unrelated facts`, `A rule with no exceptions`], why: `${t} follows clear steps towards a purpose.` }),
  (t) => ({ q: `Why is ${t} important?`, a: `It helps us understand how things work and solve problems`, wrong: [`It is only for exams`, `It has no real use`, `It is important only for teachers`], why: `Understanding ${t} helps in real life and in exams.` }),
  (t) => ({ q: `Which step comes first when studying ${t}?`, a: `Understanding the basic definition and key terms`, wrong: [`Memorising the hardest questions`, `Skipping the introduction`, `Starting with the final test`], why: `Start with the definition and key terms.` }),
  (t) => ({ q: `A student is asked to explain ${t} in simple words. What should they do?`, a: `Use a daily-life example and short sentences`, wrong: [`Copy a long paragraph by heart`, `Use only difficult words`, `Skip the explanation`], why: `Simple words and an example show real understanding.` }),
  (t) => ({ q: `Which of these is an example related to ${t}?`, a: `A real situation where ${t} can be seen or used`, wrong: [`A topic from a different chapter`, `A word with no connection`, `An empty page`], why: `Examples connect ${t} to real life.` }),
  (t) => ({ q: `What should you revise first before a test on ${t}?`, a: `The key points and the definitions`, wrong: [`Only the last page`, `Only the pictures`, `Nothing — revision is not needed`], why: `Key points and definitions are the base of the chapter.` }),
  (t) => ({ q: `If a question on ${t} is difficult, what is the best next step?`, a: `Break it into small parts and recall the steps`, wrong: [`Leave the whole paper blank`, `Guess without reading`, `Ask a friend during the test`], why: `Breaking a hard question into parts makes it easier.` }),
]

function buildMcqs(topic, count, difficulty) {
  const out = []
  const diffs = difficulty === 'Mixed' ? ['Easy', 'Medium', 'Difficult'] : [difficulty || 'Medium']
  for (let i = 0; i < count; i++) {
    const tpl = MCQ_TEMPLATES[i % MCQ_TEMPLATES.length](topic)
    const options = [tpl.a, ...tpl.wrong]
    // rotate correct answer position so it is not always first
    const rot = i % 4
    const opts = options.slice(rot).concat(options.slice(0, rot))
    out.push({
      id: 'q' + (i + 1), type: 'MCQ', question: tpl.q, options: opts,
      answer: opts.indexOf(tpl.a), explanation: tpl.why,
      difficulty: diffs[i % diffs.length], marks: 1,
    })
  }
  return out
}

export function generatePaper(spec) {
  const topic = spec.topic || 'the chapter'
  const period = Number(spec.period) || 40
  const mcqCount = Number(spec.mcqCount) || 10
  const shortCount = spec.types && spec.types.includes('Short') ? 5 : 0
  const intro = Math.max(5, Math.round(period * 0.12))
  const main = period - intro - 5
  const a1 = Math.round(main * 0.55)
  const a2 = main - a1
  const focus = spec.focus ? ` Focus: ${spec.focus}.` : ''
  const custom = spec.custom ? ` Teacher's instruction: ${spec.custom}` : ''
  const plan = {
    title: `${cap(topic)} — Class ${spec.classNo} ${spec.subject}`,
    objectives: [
      `Define and explain ${topic} in simple words.`,
      `Describe the main steps and key terms of ${topic}.`,
      `Apply ${topic} to a daily-life example.`,
      `Answer questions on ${topic} with confidence.`,
    ],
    intro: `Start with a question from daily life about ${topic}, then introduce the key terms.${focus}${custom}`,
    activities: [
      { name: 'Introduction and key terms', minutes: intro },
      { name: `Main teaching — ${topic}`, minutes: a1 },
      { name: 'Guided practice and examples', minutes: a2 },
      { name: 'Quick check and homework', minutes: 5 },
    ],
    materials: ['Textbook chapter', 'Board / chart', 'Daily-life example', 'Worksheet', 'Chalk or marker', 'Student notebooks', 'Quiz paper'],
    assessment: `Short oral questions during the lesson, then the ${mcqCount}-question quiz on ${topic}.`,
    homework: `Write 5 lines about ${topic} in your own words and revise the key terms.`,
  }
  const questions = buildMcqs(topic, mcqCount, spec.difficulty)
  const shortQs = []
  for (let i = 0; i < shortCount; i++) {
    shortQs.push({
      id: 's' + (i + 1), type: 'Short',
      question: `Explain in 2–3 lines: ${['the main idea', 'one important step', 'one daily-life example', 'why it matters', 'one key term'][i % 5]} of ${topic}.`,
      modelAnswer: `A short answer in the student's own words covering that point of ${topic}.`,
    })
  }
  return { plan, questions, shortQs }
}

export function generateStudySet(topic, text) {
  const sents = sentences(text)
  const useText = sents.length >= 3
  const summary = useText
    ? [
        { heading: 'What this chapter is about', body: sents.slice(0, 3).join(' ') },
        { heading: 'Main ideas', body: sents.slice(3, 6).join(' ') || sents.slice(0, 2).join(' ') },
        { heading: 'Key steps', body: sents.slice(6, 9).join(' ') || 'Follow the steps in order: learn the terms, understand the process, then practise with examples.' },
        { heading: 'Why it matters', body: `Understanding ${topic} helps in daily life and in exams — it connects what you read to what you see around you.` },
        { heading: 'How to revise', body: 'Read the Must Remember points, flip the flashcards, then take the practice quiz. Repeat the questions you got wrong.' },
      ]
    : [
        { heading: 'What this chapter is about', body: `${cap(topic)} is the main topic of this chapter. Start with its definition and key terms, then learn how it works step by step.` },
        { heading: 'Main ideas', body: `The chapter explains the meaning, the main steps, and the importance of ${topic}. Each part builds on the one before it.` },
        { heading: 'Key steps', body: 'First learn the terms, then understand the process, then practise with examples and questions.' },
        { heading: 'Why it matters', body: `Understanding ${topic} helps in daily life and in exams — it connects what you read to what you see around you.` },
        { heading: 'How to revise', body: 'Read the Must Remember points, flip the flashcards, then take the practice quiz. Repeat the questions you got wrong.' },
      ]
  const mustRemember = useText
    ? sents.slice(0, 7).map((s) => (s.length > 140 ? s.slice(0, 140) + '…' : s))
    : [
        `Definition of ${topic}`, `Main steps of ${topic}`, `Key terms of ${topic}`,
        `One daily-life example of ${topic}`, `Why ${topic} matters`,
        `Common mistake: mixing up the steps`, `Revise key points before the test`,
      ]
  const flashcards = mustRemember.slice(0, 10).map((point, i) => ({
    id: 'f' + (i + 1),
    front: useText ? `Key point ${i + 1} — ${topic}` : `What is a key point of ${topic}?`,
    back: point,
  }))
  const questions = buildMcqs(topic, 10, 'Mixed')
  return { topic, summary, mustRemember, flashcards, questions }
}

export function practiceQuestions(topic, weakTopic, count = 5) {
  const t = weakTopic || topic
  return buildMcqs(t, count, 'Medium').map((q, i) => ({ ...q, id: 'p' + (i + 1) }))
}

// Chapter-grounded tutor: answers only from the chapter/topic.
// Returns { answer, citation, refused }.
export function tutorAnswer(question, topic, chapterText) {
  const q = (question || '').toLowerCase()
  const text = (chapterText || topic || '').toLowerCase()
  const stop = new Set(['what', 'is', 'the', 'of', 'in', 'a', 'an', 'how', 'why', 'does', 'do', 'explain', 'tell', 'me', 'about', 'please', 'can', 'you', 'to', 'and', 'or', 'for'])
  const words = q.split(/[^a-z]+/).filter((w) => w.length > 3 && !stop.has(w))
  const inChapter = words.some((w) => text.includes(w)) || words.length === 0
  const sents = sentences(chapterText)
  if (!inChapter) {
    return {
      refused: true,
      answer: `That isn't in this chapter (${topic}). I can only help with this chapter. Try: "What is ${topic}?" or "Explain ${topic} in simple words."`,
      citation: topic,
    }
  }
  const match = sents.find((s) => words.some((w) => s.toLowerCase().includes(w)))
  const base = match || `In this chapter, ${topic} is explained step by step: first the definition and key terms, then how it works, then examples.`
  return {
    refused: false,
    answer: `${base} In simple words: ${topic} means the main idea of this chapter — learn the terms, follow the steps, and use a daily-life example to remember it.`,
    citation: `Chapter: ${topic}`,
  }
}

export function weakTopicFrom(questions, answers) {
  // questions: [{difficulty, topic}], answers: {qid: chosenIndex}
  // Demo heuristic: the difficulty with the most wrong answers is the weak area.
  const wrongBy = {}
  questions.forEach((q) => {
    if (answers[q.id] !== q.answer) wrongBy[q.difficulty || 'Mixed'] = (wrongBy[q.difficulty || 'Mixed'] || 0) + 1
  })
  const entries = Object.entries(wrongBy).sort((a, b) => b[1] - a[1])
  return entries.length ? entries[0][0] + ' questions' : 'Key terms'
}
