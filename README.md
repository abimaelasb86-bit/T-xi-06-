# Táxi 06
Aplicativo web de reservas compartilhadas. Node 18+. Execute npm start.
Render: crie Web Service a partir do repositório; Build Command: npm install; Start Command: npm start.
Configure ADMIN_KEY com uma senha longa e exclusiva. Área do motorista usa essa senha.
Para persistência no Render, use um disco persistente (se disponível no plano) montado em /var/data e variável DATA_DIR=/var/data. Sem disco, reservas podem desaparecer em reinícios e novas publicações. Use apenas uma instância. A lista pública mostra somente vagas ocupadas; dados de contato ficam na área administrativa. Para uso comercial, adicione autenticação de clientes, proteção contra abuso e política de privacidade.
