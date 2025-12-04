const express = require('express');
const router = express.Router();
const pool = require('../db');

// CRIA(CREATE) fornecedor
router.post('/', async (req, res) => {
  try {
    const { nome, cnpj, cidade } = req.body;
    const [result] = await pool.query(
      'INSERT INTO fornecedores (nome, cnpj, cidade) VALUES (?, ?, ?)',
      [nome, cnpj, cidade]
    );
    res.json({ message: "Fornecedor criado com sucesso", id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: "Erro ao criar fornecedor" });
  }
});

// LE TODOS(READ ALL) fornecedores
router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM fornecedores');
  res.json(rows);
});

// LE(READ) fornecedor específico
router.get('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM fornecedores WHERE id = ?', [req.params.id]);
  res.json(rows[0]);
});

// ATUALIZA(UPDATE) fornecedor
router.put('/:id', async (req, res) => {
  try {
    const { nome, cnpj, cidade } = req.body;
    await pool.query(
      'UPDATE fornecedores SET nome = ?, cnpj = ?, cidade = ? WHERE id = ?',
      [nome, cnpj, cidade, req.params.id]
    );
    res.json({ message: "Fornecedor atualizado com sucesso" });
  } catch (error) {
    res.status(500).json({ error: "Erro ao atualizar fornecedor" });
  }
});

// DELETA(DELETE) fornecedor
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM fornecedores WHERE id = ?', [req.params.id]);
    res.json({ message: "Fornecedor apagado com sucesso" });
  } catch (error) {
    res.status(500).json({ error: "Erro ao apagar fornecedor" });
  }
});

module.exports = router;
