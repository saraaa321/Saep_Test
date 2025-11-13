const express = require("express");
const db = require("../config/database"); // Presumo que este caminho esteja correto
const router = express.Router();

function verificarAutenticacao(req, res, next) {
    // Certifique-se de que 'req.session.Professor' é o objeto de sessão correto
    if (!req.session.Professor) {
        return res.status(401).json({ erro: "Não autorizado" });
    }
    next();
}

// Rota GET /api/disciplinas
router.get("/", verificarAutenticacao, (req, res) => {
    db.query("SELECT * FROM Disciplina", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Erro no servidor ao listar disciplinas" });
        }
        res.json(results);
    });
});

// Rota GET /api/disciplinas/buscar?termo=...
router.get("/buscar", verificarAutenticacao, (req, res) => {
    const termo = req.query.termo || "";
    const termoBusca = `%${termo}%`;

    // A busca por Carga_Horaria (INT) com LIKE funciona, mas pode ser otimizada.
    // Mantido como estava, mas filtrando explicitamente Carga_Horaria
    db.query(
        "SELECT * FROM Disciplina WHERE Nome_Disciplina LIKE ? OR Carga_Horaria LIKE ?",
        [termoBusca, termoBusca],
        (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Erro ao buscar disciplinas" });
            }
            res.json(results);
        }
    );
});

// Rota POST /api/disciplinas
router.post("/", verificarAutenticacao, (req, res) => {
    const { Nome_Disciplina, Carga_Horaria } = req.body;

    if (!Nome_Disciplina || !Carga_Horaria) {
        return res.status(400).json({ erro: "Campos obrigatórios ausentes" });
    }

    db.query(
        "INSERT INTO Disciplina (Nome_Disciplina, Carga_Horaria) VALUES (?, ?)",
        [Nome_Disciplina, Carga_Horaria],
        (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Erro ao criar disciplina" });
            }
            res.status(201).json({
                mensagem: "Disciplina criada com sucesso",
                id: results.insertId,
            });
        }
    );
});

// Rota PUT /api/disciplinas/:id
router.put("/:id", verificarAutenticacao, (req, res) => {
    const id = req.params.id;
    const { Nome_Disciplina, Carga_Horaria } = req.body;

    if (!Nome_Disciplina || !Carga_Horaria) {
        return res.status(400).json({ error: "Campos obrigatórios ausentes" });
    }

    db.query(
        // CORRIGIDO: Usando ID_Disciplina
        "UPDATE Disciplina SET Nome_Disciplina = ?, Carga_Horaria = ? WHERE ID_Disciplina = ?",
        [Nome_Disciplina, Carga_Horaria, id],
        (erro, result) => {
            if (erro) {
                console.error(erro);
                return res.status(500).json({ error: "Erro ao atualizar disciplina" });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ error: "Disciplina não encontrada" });
            }
            res.json({ message: "Disciplina atualizada com sucesso" });
        }
    );
});

// Rota DELETE /api/disciplinas/:id
router.delete("/:id", verificarAutenticacao, (req, res) => {
    const id = req.params.id;

    // CORRIGIDO: Usando ID_Disciplina
    db.query("DELETE FROM Disciplina WHERE ID_Disciplina = ?", [id], (erro, result) => {
        if (erro) {
            console.error(erro);
            return res.status(500).json({ error: "Erro ao deletar disciplina" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Disciplina não encontrada" });
        }
        res.json({ message: "Disciplina deletada com sucesso" });
    });
});

module.exports = router;