const express = require("express");
const db = require("../config//database");
const router = express.Router();

router.post("/login", (req, res) => {
  const { CPF, Senha_Hash } = req.body;

console.log (CPF, Senha_Hash); 
if (!CPF || !Senha_Hash) {
    return res.status(400).json({ err: "CPF e Senha são obrigatórios" });
  }

  db.query(
    "SELECT * FROM Professor WHERE CPF = ?",
    [CPF],
    (err, results) => {
      if (err) {
        console.error("Erro ao consultar seu acesso:", err);
        return res.status(500).json({ err: "Erro no servidor" });
      }

      if (results.length === 0) {
        return res.status(404).json({ err: "Professor não encontrado" });
      }
      const Professor = results[0];

      if (Professor.Senha_Hash !==Senha_Hash) {
        return res.status(401).json({ err: "Senha inválida" });
      }

      req.session.Professor = {
        ID_Professor: Professor.ID_Professor,
        nome: Professor.Nome,
        CPF: Professor.CPF,
      };

      return res.status(200).json({
        sucesso: true,
        Professor: { nome: req.session.Professor.Nome, CPF: req.session.Professor.CPF },
      });
    }
  );
});

router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ err: "Erro ao encerrar sessão" });
    }
    res.status(200).json({ mensagem: "Logout bem-sucedido" });
  });
});

router.get("/sessao", (req, res) => {
  if (req.session.Professor) {
    res
      .status(200)
      .json({ logado: true, Professor: req.session.Professor });
  } else {
    res.status(401).json({ err: "Nenhuma sessão ativa" });
  }
});

module.exports = router;