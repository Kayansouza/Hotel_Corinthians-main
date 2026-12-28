# Contêineres locais

A composição prepara uma instância Spring e a interface React servida por Nginx. O banco H2 fica em memória e seus dados são descartados ao encerrar o backend. Esta composição serve para desenvolvimento local.

```powershell
docker compose up --build
```

A interface usa `http://127.0.0.1:18081` e a API usa `http://127.0.0.1:18080`. As variáveis `HOTEL_WEB_PORT`, `HOTEL_API_PORT` e `HOTEL_JAVA_OPTIONS` permitem ajustar a execução local.

```powershell
docker compose ps
docker compose logs backend
docker compose down
```

A composição foi validada com `docker compose config`. O JAR foi compilado e seu health check respondeu UP em execução local. A construção e execução das imagens ficaram pendentes porque o daemon Docker não estava ativo na máquina.

A composição ainda não suporta várias réplicas com banco compartilhado. A persistência MongoDB da aplicação e a validação com múltiplas instâncias devem preceder a etapa de balanceamento.
