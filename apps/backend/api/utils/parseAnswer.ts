export function parseAnswer(rawAnswer: string) {
  const startTag = "<FOLLOW_UPS>"
  const endTag = "</FOLLOW_UPS>"

  const startIndex = rawAnswer.lastIndexOf(startTag)

  if (startIndex === -1) {
    return {
      content: rawAnswer.trim(),
      followUps: [],
    }
  }

  const content = rawAnswer.slice(0, startIndex).trim()

  const endIndex = rawAnswer.indexOf(endTag, startIndex + startTag.length)

  if (endIndex === -1) {
    return {
      content,
      followUps: [],
    }
  }

  try {
    const rawFollowUps = rawAnswer
      .slice(startIndex + startTag.length, endIndex)
      .trim()

    const parsed: unknown = JSON.parse(rawFollowUps)

    if (!Array.isArray(parsed)) {
      return { content, followUps: [] }
    }

    const followUps = parsed
      .filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0
      )
      .map((item) => item.trim())
      .filter((item) => item.length <= 300)

    return {
      content,
      followUps: [...new Set(followUps)].slice(0, 4),
    }
  } catch {
    return {
      content,
      followUps: [],
    }
  }
}
