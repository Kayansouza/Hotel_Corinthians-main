# Reservas e quartos

## Executar localmente

Use Java 21 e Node.js 24. Na pasta `Kotlin-app`, execute `bash gradlew bootRun` no Linux ou `.\gradlew.bat bootRun` no Windows. Na pasta `Front-end`, execute `npm ci` e `npm run dev`.

O Vite encaminha `/backend` para `http://localhost:8080` durante o desenvolvimento. Em uma implantação, configure `VITE_API_URL` com o endereço base da API e a rota correspondente no servidor.

## Operações

- `GET /rooms`, `GET /rooms/{id}`, `POST /rooms`, `PUT /rooms/{id}` e `DELETE /rooms/{id}`
- `GET /reservations` e `POST /reservations/book`
- `POST /reservations/{id}/cancel`, `POST /reservations/{id}/check-in` e `POST /reservations/{id}/check-out`

Para criar um quarto, informe `number`, `type`, `baseRate` e, opcionalmente, `available`. Para reservar, informe `roomId`, `guestName`, `guestEmail`, `checkIn` e `checkOut` em formato ISO. A tarifa é calculada em BRL a partir do quarto. O campo opcional `isNearEvent` aplica o adicional de evento.

A duração usa a diferença entre as datas de entrada e saída, com mínimo de uma diária para períodos menores que um dia. A ocupação considera quartos habilitados e reservas ativas sobrepostas ao período. Reservas adjacentes são permitidas. Quartos com histórico de reservas devem ser desabilitados em vez de excluídos.

## Verificação

Na pasta `Kotlin-app`, execute o wrapper com `test`. Na pasta `Front-end`, execute `npm run lint` e `npm run build`.

A suíte usa H2 para testar as regras de reserva. A concorrência no Oracle Database ainda precisa de um teste de integração específico. Bancos existentes precisam de uma migração para a coluna de status das reservas e para a unicidade do número do quarto antes de usar esta versão.
