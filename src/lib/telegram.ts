import 'server-only'

export function telegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chat = process.env.TELEGRAM_CHAT_ID?.trim()
  // Contact details must go only to a private chat, never a group or channel.
  if (!token || !/^\d+:[A-Za-z0-9_-]+$/.test(token) || !chat || !/^[1-9]\d{0,15}$/.test(chat))
    return null
  return { token, chat }
}

export type Bot = NonNullable<ReturnType<typeof telegramBot>>

// Plain text only. Keep the token (part of the Bot API URL) out of all error logs.
export async function notify(bot: Bot, text: string, messageId?: number) {
  const method = messageId ? 'editMessageText' : 'sendMessage'
  try {
    const response = await fetch('https://api.telegram.org/bot' + bot.token + '/' + method, {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: bot.chat,
        message_id: messageId,
        text,
        link_preview_options: { is_disabled: true },
        ...(messageId ? {} : { protect_content: true }),
      }),
      signal: AbortSignal.timeout(3500),
    })
    const data = await response.json()
    const id = data?.result?.message_id
    if (response.ok && data?.ok && Number.isSafeInteger(id) && id > 0) return id as number
    if (messageId && data?.description?.includes('message is not modified')) return messageId
    console.warn('Telegram notification rejected', response.status)
  } catch {
    console.warn('Telegram notification unavailable')
  }
  return null
}
