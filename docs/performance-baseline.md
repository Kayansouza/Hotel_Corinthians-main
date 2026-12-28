# Linha de base local

Execução em 27/12/2026, código inicial `c948a6e`. Resultados brutos em `performance/results/20261227-205408/`.

## Ambiente e método

- Windows, 16 processadores lógicos e aproximadamente 15,3 GiB de RAM física.
- Java 21, Spring Boot 3.3.5, Tomcat e H2 em memória.
- k6 2.4.0 e backend na mesma máquina, porta 18080.
- Dados sintéticos iniciais de 20 quartos e 200 reservas. Um teste de disputa adicionou um quarto e uma reserva.
- Quatro execuções de 20 segundos, com 1, 5, 10 e 20 usuários virtuais. Cada VU faz três consultas de quartos e uma de reservas, sem pausa.
- CPU e memória amostradas aproximadamente a cada segundo no processo Java. CPU de 100% equivale a um núcleo ocupado. Memória é o pico do working set do processo.
- O RPS e p95 vêm do resumo do k6. A taxa de erro considera falhas HTTP do k6.

| VUs | Requisições | RPS | p95 (ms) | Erros | CPU média (% de um núcleo) | Pico de RAM Java (MiB) |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 7.135 | 356,75 | 5,98 | 0% | 102,63 | 287,57 |
| 5 | 40.757 | 2.037,74 | 5,66 | 0% | 443,10 | 354,69 |
| 10 | 72.453 | 3.621,34 | 6,72 | 0% | 751,65 | 354,27 |
| 20 | 82.755 | 4.135,93 | 10,72 | 0% | 868,33 | 355,06 |

## Concorrência

Em uma disputa de 20 VUs pelo mesmo quarto e período, houve uma resposta HTTP 200 e 19 respostas HTTP 409. O teste conferiu uma única reserva confirmada para o quarto. As respostas 409 são resultados esperados nesse cenário.

Essa execução cobre H2 em uma instância Spring. Ainda não demonstra a consistência no MySQL ou MongoDB, sob falhas ou entre réplicas da aplicação.

## Interpretação

Entre 10 e 20 VUs, o RPS aumentou cerca de 14% e o p95 passou de 6,72 para 10,72 ms. Isso sugere redução do ganho incremental nesta faixa. Não determina a capacidade máxima nem um número de usuários reais.

O teste foi curto, executado em sequência e compartilhou CPU com o k6. Não houve isolamento de recursos, perfil de CPU, carga sustentada, teste de escrita contínua ou medição de disponibilidade. O p95 pode variar com aquecimento da JVM e tamanho das respostas.

## Reprodução

Inicie uma instância descartável do backend com H2 em memória. No PowerShell, dentro de `Kotlin-app`:

```powershell
$env:SERVER_PORT = '18080'
$env:SPRING_DATASOURCE_URL = 'jdbc:h2:mem:hotelbaseline;DB_CLOSE_DELAY=-1'
$env:SPRING_JPA_HIBERNATE_DDL_AUTO = 'create-drop'
.\gradlew.bat bootRun
```

Use Java 21 e k6 instalado. Em outro terminal, na raiz:

```powershell
k6 run -e ALLOW_LOCAL_WRITES=1 performance/seed.js
k6 run -e ALLOW_LOCAL_WRITES=1 -e VUS=20 performance/contention.js
.\performance\run-baseline.ps1 -K6Path (Get-Command k6).Source -JavaProcessId <PID_DO_JAVA>
```

O PID deve ser o processo Java que executa a aplicação. Os scripts de criação alteram o banco local descartável. O runner salva os resumos JSON e amostras CSV em uma pasta com data. Para repetir a mesma população, reinicie o backend com H2 vazio.

## Próximas medições

1. Repetir cada nível após aquecimento, com múltiplas rodadas.
2. Separar o gerador de carga do backend e medir CPU e memória do sistema completo.
3. Executar mistura representativa de leituras e escritas, com volumes de dados crescentes.
4. Integrar à aplicação o [protocolo MongoDB validado em protótipo](mongo-concurrency.md) e repetir a disputa com múltiplas instâncias.
5. Medir scaling time e availability apenas após existir o ambiente Kubernetes.

Metas de RPS, p95 e disponibilidade devem ser definidas após essas medições.
