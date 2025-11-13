const express = require("express");
const session = require("express-session");
const path = require("path");
const authRoutes = require("./routes/auth");
const cursoRouter = require('./routes/curso');
const lancamentoNotasRouter = require("./routes/lancamentoNota");

const app = express();
const PORT = 3000;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: "chave-secreta-saep",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 },
  })
);

app.use(express.static(path.join(__dirname, "../frontend"))); 

app.use("/api/auth", authRoutes);
app.use('/api/disciplinas', cursoRouter); 
app.use('/api/notas', lancamentoNotasRouter);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/login.html")); 
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
