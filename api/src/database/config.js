let mysql = require("mysql2");

// O banco na VM é acessado por 127.0.0.1, sem passar pela rede.
function bancoLocal(host) {
    return host == "127.0.0.1" || host == "localhost";
}

let mySqlConfig = {
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    allowPublicKeyRetrieval: bancoLocal(process.env.DB_HOST)
};

function executar(instrucao, valores = []) {

    if (process.env.AMBIENTE_PROCESSO != "producao" && process.env.AMBIENTE_PROCESSO != "desenvolvimento") {
        console.log("\nO AMBIENTE NÃO FOI DEFINIDO NO .env.dev\n");
        return Promise.reject("AMBIENTE NÃO CONFIGURADO");
    }

    return new Promise(function (resolve, reject) {
        let conexao = mysql.createConnection(mySqlConfig);
        conexao.on("error", function (erro) {
            console.log("Erro na conexão com o banco: ", erro.message);
        });
        conexao.execute(instrucao, valores, function (erro, resultados) {
            if (erro) {
                conexao.destroy();
                reject(erro);
            } else {
                conexao.end();
                resolve(resultados);
            }
        });
    });
}

module.exports = {
    executar,
    bancoLocal
};
