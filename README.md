# HOVARA PMS

**HOVARA Hospitality Technology**

*Technology behind every stay.*

A HOVARA PMS é uma plataforma de gestão hoteleira em desenvolvimento, com
mercado inicial no Brasil e visão de expansão internacional. O projeto nasceu
como Hotel Corinthians e evolui para um produto SaaS voltado a hotéis,
pousadas e redes hoteleiras.

## Produto

O sistema reúne a consulta de acomodações, reservas, gestão de quartos e
operações de check-in e check-out. A confirmação por e-mail depende de um
provedor configurado. O modelo completo de múltiplos estabelecimentos permanece
planejado.

## Tecnologias

- Frontend React e Vite em `Front-end/`
- Backend Kotlin, Java 21 e Spring Boot em `Kotlin-app/`
- Persistência com Spring Data JPA
- H2 em memória para desenvolvimento local e Oracle Database como destino planejado
- Docker Compose para composição local

## Executar localmente

Com Java 21, Node.js e as dependências do projeto disponíveis:

```powershell
cd Kotlin-app
.\gradlew.bat bootRun
```

Em outro terminal, a partir da raiz do repositório:

```powershell
cd Front-end
npm ci
npm run dev
```

O Vite apresenta o endereço local no terminal. A API usa a porta 8080 por
padrão. Dados do H2 em memória são descartados ao encerrar o backend.

## Verificação

```powershell
cd Kotlin-app
.\gradlew.bat test
```

```powershell
cd Front-end
npm test
npm run lint
npm run build
```

## Identidade e documentação

- [Símbolo HOVARA](Front-end/public/hovara-mark.svg)
- [Arquitetura atual](docs/architecture-as-is.md)
- [Oracle Database](docs/oracle-database.md)
- [Confirmação por e-mail](docs/confirmacao-email.md)
- [Versão inicial da arquitetura](docs/architecture-inicial-v1.pdf)

Os documentos históricos preservam referências ao nome Hotel Corinthians.
