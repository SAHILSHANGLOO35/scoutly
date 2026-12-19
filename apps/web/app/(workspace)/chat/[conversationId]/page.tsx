import Link from "next/link"

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>
}) {
  const { conversationId } = await params

  return (
    <main>
      <h2>Conversation</h2>
      <p>{conversationId}</p>
      <Link href="/chat">Back to conversations</Link>
    </main>
  )
}
