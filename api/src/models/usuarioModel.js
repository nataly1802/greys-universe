let database = require("../database/config");

function buscarPorEmail(email) {
    let instrucaoSql = `
        SELECT idUsuario, nome, email, senha, fkPersonagem
            FROM usuario
            WHERE email = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [email]);
}

function cadastrar(nome, email, senhaHash) {
    let instrucaoSql = `
        INSERT INTO usuario (nome, email, senha)
            VALUES (?, ?, ?);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [nome, email, senhaHash]);
}

function atualizarPersonagem(idUsuario, idPersonagem) {
    let instrucaoSql = `
        UPDATE usuario SET fkPersonagem = ?
            WHERE idUsuario = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [idPersonagem, idUsuario]);
}

module.exports = {
    buscarPorEmail,
    cadastrar,
    atualizarPersonagem
};