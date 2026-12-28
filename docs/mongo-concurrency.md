# Prova de concorrência no MongoDB

## Resultado

Em 27/12/2026, o teste `MongoReservationConcurrencyTest` passou com MongoDB Community 8.0.40 em replica set local de um membro.

- 20 sessões disputaram o mesmo quarto e intervalo.
- Exatamente uma reserva foi aceita e persistida.
- Uma estadia adjacente foi aceita.
- Após cancelar a reserva original, uma nova reserva para o intervalo foi aceita.

O teste é um protótipo independente em `src/test/kotlin/.../mongo`. A aplicação Spring continua usando JPA. O ensaio não valida disponibilidade, failover, várias réplicas Spring ou carga de produção.

## Protocolo testado

Cada transação atualiza a revisão do documento do quarto antes de consultar sobreposições e inserir a reserva. Todas as operações que alteram a ocupação devem atualizar a mesma guarda. Uma disputa de escrita exige repetir a transação inteira. O protótipo usa o callback transacional do driver, leitura snapshot e confirmação majoritária.

A consulta considera intervalos semiabertos, com entrada anterior à saída solicitada e saída posterior à entrada solicitada. A guarda por quarto serializa também períodos independentes do mesmo quarto. Essa contenção deve ser medida antes de escolher o modelo definitivo.

## Reproduzir

Use um replica set MongoDB local e descartável na porta 27018, com nome `hotel-test` e membro `localhost:27018`. O teste cria um banco de nome aleatório e deixa os dados nesse ambiente descartável.

Com o processo local iniciado, execute na pasta `Kotlin-app` em PowerShell:

```powershell
$env:MONGO_INIT_REPLICA_SET = '1'
.\gradlew.bat test --tests '*MongoReplicaSetBootstrapTest' --rerun-tasks
Remove-Item Env:MONGO_INIT_REPLICA_SET
$env:MONGODB_TEST_URI = 'mongodb://localhost:27018/?replicaSet=hotel-test'
.\gradlew.bat test --tests '*MongoReservationConcurrencyTest' --rerun-tasks
Remove-Item Env:MONGODB_TEST_URI
```

Os testes são ignorados sem as variáveis correspondentes. O bootstrap é exclusivo do replica set de teste.

## Próxima etapa

Integrar o protocolo à aplicação e migrar os demais dados necessários. Repetir a disputa pela API com múltiplas instâncias Spring, testar falhas de primário e verificar idempotência e limites de repetição. Planejar capacidade e disponibilidade do MongoDB independentemente dos Pods da API.
