// Ao entrar no campo, seleciona todo o texto para trocar o valor de uma vez.
// O setTimeout evita que o toque (no iPhone) desfaça a seleção logo depois do foco.
export const selectAllOnFocus = {
  onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    setTimeout(() => input.setSelectionRange(0, input.value.length), 0)
  },
}

// Tecla de "enter" do teclado vira "OK/Concluído" e fecha o teclado.
export const doneKey = {
  enterKeyHint: 'done' as const,
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.currentTarget.blur()
  },
}
