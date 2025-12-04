const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/', async (req, res) => {
  try {
    const { nome, categoria, preco, estoque } = req.body;

    const [result] = await pool.query(
      'INSERT INTO produtos (nome, categoria, preco, estoque) VALUES (?, ?, ?, ?)',
      [nome, categoria, preco, estoque]
    );

    res.json({ message: "Produto criado com sucesso", id: result.insertId });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Erro ao criar produto" });
  }
});


router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM produtos');
  res.json(rows);
});


router.delete('/:codigo', async (req, res) => {
  try {
    const { codigo } = req.params;

    const [result] = await pool.query('DELETE FROM produtos WHERE codigo = ?', [codigo]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Produto não encontrado" });
    }

    res.json({ message: "Produto deletado com sucesso" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Erro ao deletar produto" });
  }
});


module.exports = router;
