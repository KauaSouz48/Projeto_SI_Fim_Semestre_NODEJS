const express = require('express');
const app = express();
const path = require('path');
const cors = require('cors'); // Opcional, mas recomendado para desenvolvimento
const pool = require('./db');

// Importações dos arquivos de rota (AGORA COM O CAMINHO CORRETO)
const ordersRouter = require('./routes/orders');
const productsRouter = require('./routes/products');
const suppliersRouter = require('./routes/suppliers');

// Middlewares
app.use(cors()); // Permite que o Frontend e Backend rodem em portas diferentes
app.use(express.json()); // Habilita o parsing de JSON no corpo das requisições

// 1. Configurar Servidor de Arquivos Estáticos (Frontend)
// O '..' volta um nível para sair da pasta 'src' e acessar 'public'
app.use(express.static(path.join(__dirname, '..', 'public'))); 

// 2. Conectar as Rotas
app.use('/api/orders', ordersRouter); 
app.use('/api/products', productsRouter);
app.use('/api/suppliers', suppliersRouter);

// 3. Rota Raiz
// Redireciona o acesso a http://localhost:3000/ para a sua página principal
app.get('/', (req, res) => {
    res.redirect('/cadastro.html'); 
});


// Configuração da Porta
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

// Nota: Remova qualquer outro 'app.listen' duplicado que você possa ter.