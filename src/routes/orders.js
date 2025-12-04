const express = require('express');
const router = express.Router();
const pool = require('../db');

// ROTA: POST / (CRIA pedido com múltiplos itens)
router.post('/', async (req, res) => {
  const { id_fornecedor, data_pedido, itens } = req.body;

  const fornecedorIdNumerico = parseInt(id_fornecedor, 10);

  // Validação de Bad Request (400)
  if (!id_fornecedor || isNaN(fornecedorIdNumerico) || !itens || itens.length === 0) {
    console.log('Bad Request Data:', req.body);
    return res.status(400).json({ error: "Dados incompletos. ID do fornecedor inválido ou nenhum item de pedido enviado." });
  }

  const createdOrderIds = [];

  try {
    for (const item of itens) {
      const { id_produto, quantidade, preco_unitario } = item;

      if (!id_produto || !quantidade || !preco_unitario || quantidade <= 0) {
        continue;
      }

      // Tratamento do preço e cálculo do total
      const preco = parseFloat(preco_unitario);
      const valor_total = preco * quantidade;
      console.log('Parâmetros de Inserção:', [data_pedido, id_produto, quantidade, id_fornecedor, preco, valor_total]);

      // Inserção no banco de dados
      const [result] = await pool.query(
        // 🛑 CORREÇÃO AQUI: Removemos 'valor_total' e o último '?'
        'INSERT INTO pedidos (data_pedido, id_produto, quantidade, id_fornecedor, preco_unitario) VALUES (?, ?, ?, ?, ?)',
        [data_pedido, id_produto, quantidade, fornecedorIdNumerico, preco] // Usando o 'fornecedorIdNumerico' que foi parseado
      );

      createdOrderIds.push(result.insertId);
    }


    if (createdOrderIds.length === 0) {
      return res.status(400).json({ error: "Nenhum item válido foi encontrado para criação do pedido." });
    }

    res.json({ message: "Pedido(s) criado(s) com sucesso", ids_criados: createdOrderIds });

  } catch (error) {
    console.error('========= ERRO NO BANCO DE DADOS: =========');
    console.error('Requisição Recebida:', req.body); // Adicionei isso
    console.error(error); // Mantive o log do erro detalhado
    res.status(500).json({ error: "Erro interno ao processar os itens do pedido." });
  }
});


// ROTA: GET / (listar todos os pedidos)
router.get('/', async (req, res) => {
  const [rows] = await pool.query(`
      SELECT p.id, p.data_pedido, p.quantidade, p.valor_total, prod.nome AS produto, f.nome AS fornecedor 
      FROM pedidos p
      JOIN produtos prod ON prod.codigo = p.id_produto
      JOIN fornecedores f ON f.id = p.id_fornecedor
    `);
  res.json(rows);
});

// ROTA: GET /filter (filtrar pedidos)
router.get('/filter', async (req, res) => {
  try {
    const { fornecedor, produto, dataInicio, dataFim } = req.query;

    let query = `
        SELECT p.id, p.data_pedido, p.quantidade, p.valor_total, prod.nome AS produto, f.nome AS fornecedor
        FROM pedidos p
        JOIN produtos prod ON prod.codigo = p.id_produto
        JOIN fornecedores f ON f.id = p.id_fornecedor
        WHERE 1=1
      `;

    const params = [];

    if (fornecedor) {
      query += " AND f.id = ?";
      params.push(fornecedor);
    }

    if (produto) {
      query += " AND prod.codigo = ?";
      params.push(produto);
    }

    if (dataInicio) {
      query += " AND p.data_pedido >= ?";
      params.push(dataInicio);
    }

    if (dataFim) {
      query += " AND p.data_pedido <= ?";
      params.push(dataFim);
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Erro ao filtrar pedidos" });
  }
});

// ROTA: GET /report/produtos (Relatório por produto)
router.get('/report/produtos', async (req, res) => {
  try {
    const [rows] = await pool.query(`
        SELECT prod.nome AS produto,
             SUM(p.quantidade) AS quantidade_total,
             SUM(p.valor_total) AS total_vendido
        FROM pedidos p
        JOIN produtos prod ON prod.codigo = p.id_produto
        GROUP BY prod.nome
        ORDER BY total_vendido DESC;
      `);

    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Erro ao gerar relatório" });
  }
});

// ROTA: GET /report/fornecedores (Relatório por fornecedor)
router.get('/report/fornecedores', async (req, res) => {
  try {
    const [rows] = await pool.query(`
        SELECT f.nome AS fornecedor,
             SUM(p.quantidade) AS quantidade_total,
             SUM(p.valor_total) AS total_vendido
        FROM pedidos p
        JOIN fornecedores f ON f.id = p.id_fornecedor
        GROUP BY f.nome
        ORDER BY total_vendido DESC;
      `);

    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Erro ao gerar relatório" });
  }
});

// ROTA: GET /report/total (Relatório total geral)
router.get('/report/total', async (req, res) => {
  try {
    const [rows] = await pool.query(`
        SELECT SUM(valor_total) AS total_geral
        FROM pedidos;
      `);

    res.json(rows[0]);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Erro ao gerar total geral" });
  }
});


// ROTA: DELETE /:id (apagar pedido)
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM pedidos WHERE id = ?', [req.params.id]);
    res.json({ message: "Pedido apagado com sucesso" });
  } catch (error) {
    res.status(500).json({ error: "Erro ao apagar pedido" });
  }
});

module.exports = router;