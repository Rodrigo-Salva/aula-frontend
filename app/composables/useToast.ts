export interface ToastMessage {
  id: number
  title: string
  text?: string
  tone: 'success' | 'error' | 'info'
}

export function useToast() {
  const messages = useState<ToastMessage[]>('toast-messages', () => [])

  function show(title: string, text = '', tone: ToastMessage['tone'] = 'success') {
    const duplicate = messages.value.find(message => message.title === title && message.text === text && message.tone === tone)
    if (duplicate) return duplicate.id
    const id = Date.now() + Math.floor(Math.random() * 1000)
    messages.value.push({ id, title, text, tone })
    if (messages.value.length > 4) messages.value.splice(0, messages.value.length - 4)
    setTimeout(() => remove(id), tone === 'error' ? 7000 : 4500)
    return id
  }

  function remove(id: number) {
    messages.value = messages.value.filter(message => message.id !== id)
  }

  return { messages, show, remove }
}
