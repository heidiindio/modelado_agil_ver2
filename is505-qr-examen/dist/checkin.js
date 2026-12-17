// Reglas de control de acceso. Funciones puras: no tocan el DOM ni la red.

export const MENSAJES = {
  otroEvento: 'El código no corresponde a este evento.',
  yaUsada: 'Esta entrada ya se utilizó. Se rechazó el segundo ingreso.'
}

// Registra el ingreso de una entrada. Un mismo código solo puede ingresar una vez.
export function registrarIngreso(tickets, eventId, code) {
  const buscado = String(code).trim().toUpperCase()
  const ticket = tickets.find(t => t.code.toUpperCase() === buscado)
  if (!ticket || ticket.eventId !== eventId) return {ok: false, error: MENSAJES.otroEvento}
  if (ticket.checkedIn) return {ok: false, error: MENSAJES.yaUsada}
  const usada = {...ticket, checkedIn: true}
  return {ok: true, ticket: usada, tickets: tickets.map(t => t.id === ticket.id ? usada : t)}
}

// Porcentaje (entero) de entradas emitidas que ya ingresaron.
export function asistencia(tickets) {
  if (!tickets.length) return 0
  return Math.round(100 * tickets.filter(t => t.checkedIn).length / tickets.length)
}
