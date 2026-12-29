export function operationError(error) {
  const status = error.response?.status
  if (!error.response) return 'Não foi possível conectar ao serviço. Confira a conexão e tente novamente.'
  if (status === 409) return 'A operação conflita com uma reserva ou registro existente. Atualize os dados e tente novamente.'
  if (status === 404) return 'O registro não foi encontrado. Atualize a página e tente novamente.'
  if (status === 400 || status === 422) return 'Confira os dados informados e tente novamente.'
  return 'O serviço não conseguiu concluir a operação. Tente novamente em instantes.'
}

export function bookingErrors(form, today) {
  const errors = {}
  if (!form.guestName.trim()) errors.guestName = 'Informe o nome do hóspede.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.guestEmail.trim())) errors.guestEmail = 'Informe um e-mail válido, como nome@email.com.'
  if (!form.roomId) errors.roomId = 'Selecione um quarto.'
  if (!form.checkIn || form.checkIn < today) errors.checkIn = 'Escolha uma data de entrada a partir de hoje.'
  if (!form.checkOut || form.checkOut <= form.checkIn) errors.checkOut = 'Escolha uma saída após a entrada.'
  return errors
}
