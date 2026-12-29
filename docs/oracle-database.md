# Oracle Database

Oracle Database é o destino definido para a persistência do Hotel Corinthians. A aplicação continua usando Spring Data JPA e Hibernate. O driver JDBC Oracle foi adicionado ao build.

## Estado atual

- H2 permanece disponível para desenvolvimento e testes locais.
- A composição local ainda usa H2 em memória.
- A conexão com uma instância Oracle ainda não foi validada.

## Próxima etapa

Disponibilizar uma instância Oracle de desenvolvimento e configurar a conexão JDBC no ambiente da aplicação. O endereço depende do serviço Oracle disponível.

Validar o esquema e a geração de identificadores com a versão do banco escolhida. Preparar migrações versionadas antes de usar dados persistentes.

## Concorrência das reservas

Executar testes de integração contra Oracle com várias requisições para o mesmo quarto e período. A busca bloqueante do quarto, a consulta de sobreposição e a gravação devem ocorrer na mesma transação.

Verificar também cancelamentos, períodos adjacentes e disputas entre múltiplas instâncias Spring. As medições anteriores foram feitas em H2 e não estabelecem a capacidade do Oracle.

## Referência

[Guia JDBC da Oracle](https://docs.oracle.com/en/database/oracle/oracle-database/21/jjdbc/JDBC-getting-started.html)
