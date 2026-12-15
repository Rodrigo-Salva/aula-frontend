export interface ActionDialogOptions {
  title: string
  text?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'primary' | 'danger'
  input?: {
    label: string
    placeholder?: string
    initialValue?: string
    required?: boolean
    multiline?: boolean
  }
}

interface ActionDialogState extends ActionDialogOptions {
  id: number
  mode: 'confirm' | 'prompt'
}

let resolver: ((value: boolean | string | null) => void) | null = null

export function useActionDialog() {
  const dialog = useState<ActionDialogState | null>('action-dialog', () => null)

  function open(options: ActionDialogOptions, mode: ActionDialogState['mode']) {
    if (resolver) resolver(mode === 'confirm' ? false : null)
    dialog.value = { ...options, id: Date.now(), mode }
    return new Promise<boolean | string | null>((resolve) => { resolver = resolve })
  }

  async function confirm(options: ActionDialogOptions): Promise<boolean> {
    return (await open(options, 'confirm')) === true
  }

  async function prompt(options: ActionDialogOptions): Promise<string | null> {
    const value = await open({ ...options, input: options.input || { label: 'Motivo', required: true } }, 'prompt')
    return typeof value === 'string' ? value : null
  }

  function finish(value: boolean | string | null) {
    const done = resolver
    resolver = null
    dialog.value = null
    done?.(value)
  }

  return { dialog: readonly(dialog), confirm, prompt, finish }
}
