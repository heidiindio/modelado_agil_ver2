import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registrarIngreso, asistencia, MENSAJES} from './checkin.js'
import {example, invalidExample, validate} from './server/domain.mjs'

const entradas = () => [
  {id: 't1', eventId: 'e1', name: 'Ana', code: 'PASE-AAAA1111', checkedIn: false},
  {id: 't2', eventId: 'e1', name: 'Luis', code: 'PASE-BBBB2222', checkedIn: false},
  {id: 't3', eventId: 'e2', name: 'Eva', code: 'PASE-CCCC3333', checkedIn: false}
]

test('El mismo código no permite dos ingresos', () => {
  const primero = registrarIngreso(entradas(), 'e1', 'PASE-AAAA1111')
  assert.equal(primero.ok, true)
  assert.equal(primero.ticket.checkedIn, true)
  const segundo = registrarIngreso(primero.tickets, 'e1', 'PASE-AAAA1111')
  assert.equal(segundo.ok, false)
  assert.equal(segundo.error, MENSAJES.yaUsada)
})

test('El código se acepta sin importar mayúsculas ni espacios', () => {
  assert.equal(registrarIngreso(entradas(), 'e1', '  pase-bbbb2222 ').ok, true)
})

test('Un código de otro evento o inexistente se rechaza', () => {
  assert.equal(registrarIngreso(entradas(), 'e1', 'PASE-CCCC3333').error, MENSAJES.otroEvento)
  assert.equal(registrarIngreso(entradas(), 'e1', 'NO-EXISTE').ok, false)
})

test('El ingreso no modifica la lista original', () => {
  const original = entradas()
  registrarIngreso(original, 'e1', 'PASE-AAAA1111')
  assert.equal(original[0].checkedIn, false)
})

test('El porcentaje de asistencia se calcula sobre las entradas emitidas', () => {
  assert.equal(asistencia([]), 0)
  const lista = entradas().map((t, i) => ({...t, checkedIn: i < 1}))
  assert.equal(asistencia(lista), 33)
  assert.equal(asistencia(lista.map(t => ({...t, checkedIn: true}))), 100)
})

test('El aforo no admite más entradas que cupos', () => {
  assert.equal(validate(example), undefined)
  assert.equal(validate(invalidExample), 'No quedan cupos disponibles.')
})
