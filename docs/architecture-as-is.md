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
| Persistência | entidades JPA | H2 para desenvolvimento e JPA para persistência relacional. A execução de referência usou H2 em memória. O destino agora é Oracle Database. |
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

Reservas adjacentes são permitidas. O teste concorrente executado em H2 é descrito no relatório de desempenho. A garantia no Oracle Database ainda precisa de testes específicos.

## Gargalos potenciais

- Listagens de reservas retornam todos os registros. O volume da resposta cresce com o histórico.
- A contagem de ocupação consulta reservas e quartos para cada criação.
- A disputa pelo mesmo quarto serializa operações no bloqueio JPA.
- CPU e alocações de serialização podem crescer com listagens grandes. A medição local não isola a contribuição de cada componente.
- H2 em memória e gerador de carga no mesmo computador limitam a extrapolação para um ambiente distribuído.

## Destino proposto

Load Balancer → réplicas Spring Boot → Oracle Database. Prometheus coleta métricas das aplicações e da infraestrutura, Grafana apresenta os indicadores, e HPA ajusta apenas as réplicas stateless do Spring. O Oracle terá planejamento independente de capacidade, armazenamento, disponibilidade e recuperação.

### Consistência no Oracle Database

A aplicação usa transações JPA e bloqueio pessimista do quarto. A validação em Oracle ainda está pendente. O teste deve verificar se a busca bloqueante, a consulta de sobreposição e a gravação permanecem na mesma transação e se todas as alterações de ocupação seguem o mesmo protocolo.

O ensaio deve cobrir disputas entre instâncias Spring, cancelamento e estadias adjacentes. A capacidade e a disponibilidade do banco serão planejadas independentemente das réplicas da aplicação.

### Critérios antes de escalar

- Testar múltiplas instâncias Spring contra o mesmo Oracle Database.
- Confirmar exatamente uma reserva ativa por quarto e intervalo em disputas repetidas.
- Medir conflitos, tentativas, p95 e comportamento durante troca de primário.
- Dimensionar armazenamento e índices a partir de volume e retenção reais.
- Definir metas de disponibilidade e recuperação com o responsável pelo serviço.

A [composição local](containers.md) foi preparada e sua configuração validada. A execução em Docker, o balanceamento, Kubernetes, a observabilidade completa e a entrega em nuvem continuam pendentes.

Nota sobre a árvore de trabalho: durante a execução surgiram alterações locais de organização por domínio e paginação. A descrição e os números de referência acima correspondem à revisão inicial indicada.
