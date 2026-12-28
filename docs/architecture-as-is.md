# Arquitetura atual (AS-IS)

Referência do código inicial: `c948a6e`. Descoberta realizada em 27/12/2026.

## Componentes

| Componente | Local | Responsabilidade e dependências |
|---|---|---|
| Interface | `Front-end/src` | React/Vite, Axios, galeria ilustrativa, formulários e gestão de quartos e reservas. O proxy de desenvolvimento encaminha `/backend` ao Spring. |
| API | `Kotlin-app/src/main/kotlin` | Monólito Spring Boot 3.3.5 em Kotlin, Java 21, Tomcat, Bean Validation, Spring Data JPA e Hibernate. |
| Reservas | `ReservationController`, `ReservationService`, `ReservationRepository` | Criação, cancelamento, entrada e saída. Consultas JPA e transações relacionais. |
| Quartos | `RoomController`, `RoomRepository`, `Room` | Cadastro, consulta, alteração e exclusão de quartos sem histórico. |
| Preços | `PricingService`, `DynamicPricingEngine` | Diárias, tarifa do quarto e adicionais de ocupação e evento. |
| Pagamentos | pacote `payment` | Operações de registro, consulta e mudança de estado. A integração com reservas exige trabalho adicional. |
| Outros domínios | hóspedes, eventos, funcionários, relatórios e serviços de quarto | Parte dos controladores é apenas um esqueleto. O serviço de câmbio consulta uma API externa e usa cache de taxas. |
| Persistência | entidades JPA | H2 e driver MySQL no Gradle. A execução de referência usou H2 em memória. Não existe implementação MongoDB nesta revisão. |
| Backend Node | `Arena Bridger` | Projeto separado com arquivos JSON. O frontend atual consome o Spring. |
| Entrega | `.github/workflows/build.yml` | Build e testes do backend e frontend. Não há implantação Kubernetes nesta revisão. |

## Endpoints encontrados

| Método | Caminho | Uso |
|---|---|---|
| GET, POST | `/rooms` | Listar e criar quartos |
| GET, PUT, DELETE | `/rooms/{id}` | Consultar, editar e excluir quarto |
| GET | `/reservations` | Listar reservas |
| POST | `/reservations/book` | Criar reserva |
| POST | `/reservations/{id}/cancel`, `/check-in`, `/check-out` | Alterar o ciclo de vida |
| GET | `/api/hotel/boas-vindas` | Mensagem de apresentação |
| POST | `/api/hotel/reservar` | Entrada alternativa para reserva |
| GET, POST | `/guests` | Consultar e cadastrar hóspedes |
| GET | `/reports/summary`, `/reports/list-guests` | Relatórios |
| GET, POST | `/payments` | Consultar e registrar pagamentos |
| GET | `/payments/reservation/{reservationId}` | Consultar pagamentos por reserva |
| PATCH | `/payments/{id}/approve`, `/payments/{id}/refuse` | Alterar estado de pagamento |

Os controladores de funcionários, eventos, usuários e ar-condicionado não declaram rotas HTTP nesta revisão.

## Fluxo de reserva

1. A API valida a entrada e a ordem das datas.
2. O serviço busca o quarto com bloqueio pessimista JPA dentro da transação.
3. A consulta procura reservas ativas com entrada anterior à saída solicitada e saída posterior à entrada solicitada.
4. Havendo sobreposição, a API responde com conflito. Caso contrário, calcula ocupação no período, diárias e preço.
5. A reserva é persistida. Cancelamento e saída deixam de contar como reservas ativas.

Reservas adjacentes são permitidas. O teste concorrente executado em H2 é descrito no relatório de desempenho. A garantia em MySQL e MongoDB ainda precisa de testes próprios.

## Gargalos potenciais

- Listagens de reservas retornam todos os registros. O volume da resposta cresce com o histórico.
- A contagem de ocupação consulta reservas e quartos para cada criação.
- A disputa pelo mesmo quarto serializa operações no bloqueio JPA.
- CPU e alocações de serialização podem crescer com listagens grandes. A medição local não isola a contribuição de cada componente.
- H2 em memória e gerador de carga no mesmo computador limitam a extrapolação para um ambiente distribuído.

## Destino proposto

Load Balancer → réplicas Spring Boot → MongoDB. Prometheus coleta métricas das aplicações e da infraestrutura, Grafana apresenta os indicadores, e HPA ajusta apenas as réplicas stateless do Spring. O MongoDB terá planejamento independente de capacidade, armazenamento, replicação e recuperação.

### Consistência no MongoDB

A migração da aplicação ainda não foi implementada. Um [protótipo em MongoDB](mongo-concurrency.md) validou uma guarda por quarto em um replica set local. Uma opção é manter um documento de guarda por quarto. Na mesma transação, atualizar esse documento antes de consultar sobreposições e gravar a reserva. Escritas concorrentes na guarda do mesmo quarto devem gerar conflito de escrita, com repetição limitada da transação inteira. Todos os caminhos que alteram ocupação devem participar do protocolo. É preciso testar cancelamentos, tentativas repetidas e falhas de confirmação.

Outra opção, se a regra do hotel usar noites discretas, é uma coleção de ocupação com índice único composto por quarto e noite. A reserva e as noites devem ser gravadas na mesma transação. Essa opção exige definir a semântica das datas e estadias de curta duração.

Transações multidocumento exigem replica set ou cluster compatível. Ver [transações](https://www.mongodb.com/docs/manual/core/transactions/), [replicação](https://www.mongodb.com/docs/manual/replication/) e [índices únicos](https://www.mongodb.com/docs/manual/core/index-unique/).

### Critérios antes de escalar

- Testar múltiplas instâncias Spring contra o mesmo MongoDB.
- Confirmar exatamente uma reserva ativa por quarto e intervalo em disputas repetidas.
- Medir conflitos, tentativas, p95 e comportamento durante troca de primário.
- Dimensionar armazenamento e índices a partir de volume e retenção reais.
- Definir metas de disponibilidade e recuperação com o responsável pelo serviço.

A [composição local](containers.md) foi preparada e sua configuração validada. A execução em Docker, o balanceamento, Kubernetes, a observabilidade completa e a entrega em nuvem continuam pendentes.

Nota sobre a árvore de trabalho: durante a execução surgiram alterações locais de organização por domínio e paginação. A descrição e os números de referência acima correspondem à revisão inicial indicada.
