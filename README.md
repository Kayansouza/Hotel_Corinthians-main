# 🏨 Hotel Corinthians

Sistema de gestão hoteleira desenvolvido com **Kotlin, Spring Boot e React**, com foco em organização modular, APIs REST, reservas e precificação dinâmica.

O projeto evolui gradualmente para uma arquitetura preparada para containerização, escalabilidade horizontal e observabilidade.

---

## 🚀 Sobre o Projeto

O **Hotel Corinthians** foi idealizado para centralizar as operações de um hotel em uma plataforma integrada.

O sistema contempla funcionalidades de gestão hoteleira e está sendo desenvolvido para atender aos seguintes domínios:

- **Hóspedes** — cadastro e gerenciamento.
- **Quartos** — gestão de acomodações e tarifas.
- **Reservas** — criação, cancelamento e controle de disponibilidade.
- **Hospedagens** — operações de check-in e check-out.
- **Pagamentos** — registro e acompanhamento.
- **Precificação** — cálculo de diárias e tarifas dinâmicas.
- **Serviços internos** — integrações operacionais.
- **Avaliações** — funcionalidade planejada.

A aplicação conta com uma interface web responsiva e uma API REST para integração com outros clientes.

---

## 🧠 Arquitetura do Sistema

O backend utiliza uma arquitetura modular baseada em domínios, com separação de responsabilidades.

### Tecnologias atuais

| Tecnologia | Finalidade |
|---|---|
| Kotlin | Linguagem principal do backend |
| Spring Boot | Desenvolvimento da API |
| Spring Data JPA | Persistência de dados |
| Hibernate | Mapeamento objeto-relacional |
| H2 | Banco local em memória |
| MySQL | Driver disponível para persistência relacional |
| React | Interface web |
| Vite | Desenvolvimento e build do frontend |
| Gradle | Gerenciamento de builds |
| JUnit | Testes automatizados |
| Docker Compose | Ambiente local com contêineres |
| GitHub Actions | Automação de build e testes |

---

## 📁 Organização do Projeto

```text
Hotel_Corinthians/
├── Kotlin-app/
│   ├── src/
│   │   ├── main/
│   │   │   └── kotlin/
│   │   │       └── .../
│   │   │           ├── controller/
│   │   │           ├── domain/
│   │   │           ├── dto/
│   │   │           ├── model/
│   │   │           ├── repository/
│   │   │           └── payment/
│   │   └── test/
│   ├── build.gradle
│   └── Dockerfile
│
├── Front-end/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── assets/
│   ├── Dockerfile
│   └── package.json
│
├── .github/
│   └── workflows/
│
└── compose.yaml
```

### Responsabilidades

- **Controller** — recebimento de requisições e respostas HTTP.
- **Domain** — regras de negócio e serviços por domínio.
- **DTO** — contratos de entrada e saída.
- **Model** — representação dos dados.
- **Repository** — operações de persistência.
- **Payment** — organização das funcionalidades de pagamentos.

---

## ⚙️ Funcionalidades

### Gestão de quartos

- Cadastro de acomodações.
- Consulta de quartos.
- Atualização de tarifas.
- Controle de disponibilidade.
- Gerenciamento de registros.

### Gestão de reservas

- Criação de reservas.
- Validação de períodos.
- Verificação de disponibilidade.
- Cancelamento.
- Check-in e check-out.
- Cálculo do valor da estadia.

### Precificação dinâmica

O cálculo considera fatores como tarifa do quarto, quantidade de diárias, ocupação e adicionais aplicáveis.

### Interface web

- Identidade visual em preto, branco e cinza.
- Galeria de acomodações.
- Planejamento de estadia.
- Formulário de reservas.
- Gestão de quartos.
- Layout responsivo.

---

## 🐳 Execução com Docker

Na raiz do projeto, execute

```bash
docker compose up --build
```

| Serviço | Endereço local |
|---|---|
| Frontend | http://localhost:18081 |
| Backend | http://localhost:18080 |
| Swagger | http://localhost:18080/swagger-ui/index.html |

O ambiente Compose utiliza H2 em memória para desenvolvimento local. Os dados dessa instância são temporários.

Para encerrar

```bash
docker compose down
```

---

## 🏗️ Evolução da Arquitetura

A evolução planejada contempla

- [x] Backend Kotlin com Spring Boot
- [x] APIs REST
- [x] Frontend React
- [x] Testes automatizados
- [x] Configuração inicial de Docker Compose
- [ ] Persistência MongoDB integrada à aplicação
- [ ] Balanceamento entre instâncias
- [ ] Kubernetes
- [ ] Autoscaling com HPA
- [ ] Prometheus e Grafana
- [ ] Deploy automatizado em cloud

A implantação completa dos componentes futuros permanece em desenvolvimento.

---

## 🧪 Testes

Para executar os testes do backend no Windows

```powershell
cd Kotlin-app
.\gradlew.bat test
```

Para verificar o frontend

```bash
cd Front-end
npm ci
npm run lint
npm run build
```

---

## 🎯 Objetivo do Projeto

Construir uma plataforma hoteleira organizada, evolutiva e preparada para integrar operações de hospedagem em uma arquitetura moderna.

O projeto prioriza a consistência das reservas, a manutenção das regras de negócio e a evolução gradual da infraestrutura.

---

## 👨‍💻 Autor

**Richard Kayan**

[GitHub](https://github.com/Kayansouza)
