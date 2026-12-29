# Confirmação de reserva por e-mail

Após a gravação de uma nova reserva, o backend publica um evento de confirmação.
O envio é iniciado depois do commit da transação e ocorre em segundo plano.
O destinatário é o e-mail informado no formulário de reserva.

## Configuração do serviço

Para habilitar o envio, configure um servidor de e-mail compatível com Spring Mail
no ambiente de execução. O Spring reconhece `SPRING_MAIL_HOST` e
`SPRING_MAIL_PORT`, e o endereço remetente é definido por `HOTEL_MAIL_FROM`.
As demais opções dependem do provedor de e-mail escolhido.

Sem o serviço e o remetente configurados, a reserva funciona normalmente e
nenhuma mensagem é enviada. Reinicie o backend após alterar a configuração.

## Comportamento atual

O e-mail contém nome, número da reserva, quarto, datas e valor. Uma falha de
envio não desfaz a reserva. O envio é uma tentativa em segundo plano, sem fila
persistente ou novas tentativas automáticas. Para uso operacional, planeje
registro de entrega e retentativas.

O teste automatizado verifica o conteúdo da mensagem. A entrega real depende
de um provedor configurado e ainda precisa ser validada com uma caixa de teste.

Referência: [Spring Boot Mail](https://docs.spring.io/spring-boot/3.3/reference/io/email.html).
