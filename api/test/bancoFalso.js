// Banco de mentira, só na memória, para testar a API sem ligar a VM do MySQL.
let bcrypt = require("bcryptjs");
let database = require("../src/database/config");

let usuarios = [];
let tentativas = [];

function reiniciar() {
    usuarios = [
        { idUsuario: 1, nome: "Ana Teste", email: "ana@teste.com", senha: bcrypt.hashSync("Senha1!", 4), fkPersonagem: 1 },
        { idUsuario: 2, nome: "Bia Teste", email: "bia@teste.com", senha: bcrypt.hashSync("Senha2!", 4), fkPersonagem: 1 }
    ];
    tentativas = [
        { fkUsuario: 1, fkNivel: 1, acertos: 5, totalPerguntas: 10 },
        { fkUsuario: 2, fkNivel: 1, acertos: 9, totalPerguntas: 10 }
    ];
}

database.executar = async function (instrucao, valores = []) {
    let sql = instrucao.replace(/\s+/g, " ").trim();
    let doUsuario = tentativas.filter(function (t) { return t.fkUsuario == valores[0]; });
    let notas = doUsuario.map(function (t) { return t.acertos * 100 / t.totalPerguntas; });
    let media = notas.length == 0 ? null : Math.round(notas.reduce(function (a, b) { return a + b; }, 0) / notas.length);

    if (sql.includes("FROM usuario")) {
        return usuarios.filter(function (u) { return u.email == valores[0]; });
    }
    if (sql.startsWith("INSERT INTO usuario")) {
        usuarios.push({ idUsuario: usuarios.length + 1, nome: valores[0], email: valores[1], senha: valores[2], fkPersonagem: null });
        return { affectedRows: 1 };
    }
    if (sql.startsWith("UPDATE usuario")) {
        usuarios.find(function (u) { return u.idUsuario == valores[1]; }).fkPersonagem = valores[0];
        return { affectedRows: 1 };
    }
    if (sql.startsWith("INSERT INTO tentativa")) {
        tentativas.push({ fkUsuario: Number(valores[0]), fkNivel: valores[1], acertos: valores[2], totalPerguntas: valores[3] });
        return { affectedRows: 1 };
    }
    if (sql.includes("melhorPorcentagem")) {
        return [{ melhorPorcentagem: notas.length == 0 ? null : Math.max(...notas), mediaPorcentagem: media, totalTentativas: notas.length }];
    }
    if (sql.includes("maiorNivelConcluido")) {
        let concluidos = doUsuario.filter(function (t) { return t.acertos * 100 / t.totalPerguntas >= 70; });
        return [{ maiorNivelConcluido: concluidos.length == 0 ? null : Math.max(...concluidos.map(function (t) { return t.fkNivel; })) }];
    }
    if (sql.includes("mediaPorcentagem")) {
        return notas.length == 0 ? [] : [{ nivel: "facil", mediaPorcentagem: media }];
    }
    if (sql.includes("dtTentativa")) {
        return doUsuario.map(function (t) { return { fkNivel: t.fkNivel, porcentagem: t.acertos * 100 / t.totalPerguntas, dtTentativa: new Date() }; });
    }
    if (sql.includes("FROM personagem")) {
        return [{ idPersonagem: 1, nome: "Meredith Grey", descricao: "Protagonista", imagem: "meredith.webp" }];
    }
    throw new Error("Consulta não prevista no banco falso: " + sql);
};

module.exports = {
    reiniciar,
    usuarios: function () { return usuarios; },
    tentativas: function () { return tentativas; }
};
