import { read } from './common.js'

export const options = {
  vus: Number(__ENV.VUS || 1),
  duration: __ENV.DURATION || '20s',
  thresholds: { checks: ['rate==1'] },
  summaryTrendStats: ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
}
export default function () {
  // Mistura fixa de três consultas de quartos para uma de reservas.
  read(__ITER % 4 === 3 ? '/reservations' : '/rooms')
}
