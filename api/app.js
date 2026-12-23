let ambiente_processo = "desenvolvimento";
let caminho_env = ambiente_processo == "producao" ? ".env" : ".env.dev";

require("dotenv").config({ path: caminho_env });

let express = require("express");
let cors = require("cors");
let session = require("express-session");
let crypto = require("crypto");
let path = require("path");

let PORTA_APP = process.env.APP_PORT;
let HOST_APP = process.env.APP_HOST;

let app = express();

let usuarioRouter = require("./src/routes/usuarios");

let personagemRouter = require("./src/routes/personagens");

let tentativaRouter = require("./src/routes/tentativas");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "../front")));
app.use(cors());

app.use(session({
    name: "greys.sessao",
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 2 * 60 * 60 * 1000
    }
}));

app.use("/usuarios", usuarioRouter);

app.use("/personagens", personagemRouter);

app.use("/tentativas", tentativaRouter);

if (require.main === module) {
    app.listen(PORTA_APP, function () {
        console.log(`Grey's Universe rodando em http://${HOST_APP}:${PORTA_APP}`);
    });
}

module.exports = app;
