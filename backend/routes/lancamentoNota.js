const express = require("express");
const db = require("../config/database");
const router = express.Router();

function verificarAutenticacao(req, res, next) {
    if (!req.session.Professor || !req.session.Professor.ID_Professor) {
        return res.status(401).json({ erro: "Não autorizado" });
    }
    next();
}

// Rota GET /api/notas/detalhes: Lista TODOS os lançamentos (incluindo alunos anteriores)
router.get("/detalhes", verificarAutenticacao, (req, res) => {
    const sql = `
        SELECT 
            n.ID_Lancamento, 
            d.Nome_Disciplina, 
            a.Nome AS Nome_Aluno,
            CAST(n.Nota_Final AS DECIMAL(3, 1)) AS Nota_Final,  /* <-- CORREÇÃO AQUI */
            p.Nome AS Nome_Professor, 
            DATE_FORMAT(n.Data_Lancamento, '%d/%m/%Y %H:%i:%s') AS Data_Lancamento_Formatada
        FROM Lancamento_Nota n
        JOIN Disciplina d ON n.ID_Disciplina = d.ID_Disciplina
        JOIN Aluno a ON n.ID_Aluno = a.ID_Aluno
        JOIN Professor p ON n.ID_Professor = p.ID_Professor
        ORDER BY n.Data_Lancamento DESC
    `;
    
    db.query(sql, (err, results) => {
        if (err) {
            // Se houver um erro, ele será impresso aqui
            console.error("Erro ao buscar detalhes das notas:", err);
            return res.status(500).json({ erro: "Erro ao buscar detalhes das notas no servidor." });
        }
        res.json(results);
    });
});


// Rota POST /api/notas: Cadastra um novo aluno (apenas com Nome) e Lança a nota
router.post("/", verificarAutenticacao, (req, res) => {
    const professor_id = req.session.Professor.ID_Professor; 
    
    // CPF removido daqui
    const { ID_Disciplina, Nome_Aluno, Nota_Final } = req.body;
    const data = new Date();

    if (!ID_Disciplina || !Nome_Aluno || Nota_Final === undefined) {
        return res.status(400).json({ erro: "Campos obrigatórios ausentes" });
    }

    // 1. Tentar criar o novo Aluno (apenas com Nome)
    const sqlAluno = `INSERT INTO Aluno (Nome) VALUES (?)`;
    
    db.query(sqlAluno, [Nome_Aluno], (errAluno, resultAluno) => {
        if (errAluno) {
            console.error("Erro ao cadastrar novo aluno:", errAluno);
            return res.status(500).json({ erro: "Erro ao cadastrar aluno no banco de dados. Verifique a restrição UNIQUE do CPF." });
        }

        const ID_Aluno_Novo = resultAluno.insertId;

        // 2. Lançar a Nota usando o ID do novo Aluno
        const sqlNota = `
            INSERT INTO Lancamento_Nota (ID_Disciplina, ID_Aluno, ID_Professor, Nota_Final, Data_Lancamento)
            VALUES (?, ?, ?, ?, ?)
        `;
        db.query(sqlNota, [ID_Disciplina, ID_Aluno_Novo, professor_id, Nota_Final, data], (errNota, resultNota) => {
            if (errNota) {
                console.error("Erro no INSERT da nota após criar aluno:", errNota); 
                return res.status(500).json({ erro: "Aluno criado, mas falha ao lançar nota. Verifique Foreign Keys." });
            }
            
            res.status(201).json({ 
                mensagem: "Aluno cadastrado e nota lançada com sucesso!", 
                ID_Aluno: ID_Aluno_Novo,
                ID_Lancamento: resultNota.insertId
            });
        });
    });
});

// Rota DELETE /api/notas/:id: Deleta um lançamento de nota
router.delete("/:id", verificarAutenticacao, (req, res) => {
    const id = req.params.id;

    db.query("DELETE FROM Lancamento_Nota WHERE ID_Lancamento = ?", [id], (erro, result) => {
        if (erro) {
            console.error("Erro ao deletar nota:", erro);
            return res.status(500).json({ error: "Erro ao deletar nota" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Lançamento de nota não encontrado" });
        }
        res.json({ message: "Lançamento de nota deletado com sucesso" });
    });
});

module.exports = router;