let database = require("../database/config");

function registrar(idUsuario, idNivel, acertos, totalPerguntas) {
    let instrucaoSql = `
        INSERT INTO tentativa (fkUsuario, fkNivel, acertos, totalPerguntas)
        VALUES (?, ?, ?, ?);
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [idUsuario, idNivel, acertos, totalPerguntas]);
}

function buscarEvolucao(idUsuario) {
    let instrucaoSql = `
        SELECT fkNivel,
               ROUND(acertos * 100 / totalPerguntas) AS porcentagem,
               dtTentativa
            FROM tentativa
            WHERE fkUsuario = ?
            ORDER BY idTentativa;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [idUsuario]);
}

function buscarMediaPorNivel(idUsuario) {
    let instrucaoSql = `
        SELECT nivel.nome AS nivel,
               ROUND(AVG(acertos * 100 / totalPerguntas)) AS mediaPorcentagem
            FROM tentativa JOIN nivel
                ON fkNivel = idNivel
            WHERE fkUsuario = ?
            GROUP BY idNivel, nivel.nome
            ORDER BY idNivel;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [idUsuario]);
}

function buscarKpis(idUsuario) {
    let instrucaoSql = `
        SELECT ROUND(MAX(acertos * 100 / totalPerguntas)) AS melhorPorcentagem,
               ROUND(AVG(acertos * 100 / totalPerguntas)) AS mediaPorcentagem,
               COUNT(idTentativa) AS totalTentativas
            FROM tentativa
            WHERE fkUsuario = ?;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [idUsuario]);
}

function buscarNivelConcluido(idUsuario) {
    let instrucaoSql = `
        SELECT MAX(fkNivel) AS maiorNivelConcluido
            FROM tentativa
            WHERE fkUsuario = ?
              AND acertos * 100 / totalPerguntas >= 70;
    `;

    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [idUsuario]);
}

module.exports = {
    registrar,
    buscarEvolucao,
    buscarMediaPorNivel,
    buscarKpis,
    buscarNivelConcluido
};