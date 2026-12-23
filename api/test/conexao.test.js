let { test, before, after } = require("node:test");
let assert = require("node:assert/strict");
let net = require("node:net");

let servidor;

// Finge ser um MySQL que derruba a conexão assim que alguém tenta entrar.
before(function (t, pronto) {
    servidor = net.createServer(function (conexao) { conexao.destroy(); });
    servidor.listen(0, "127.0.0.1", function () {
        process.env.AMBIENTE_PROCESSO = "desenvolvimento";
        process.env.DB_HOST = "127.0.0.1";
        process.env.DB_PORT = servidor.address().port;
        pronto();
    });
});

after(function () { servidor.close(); });

test("falha no banco vira erro tratado e não derruba o site", async function () {
    console.log = function () { };
    let database = require("../src/database/config");
    await assert.rejects(database.executar("SELECT 1;"));
    await assert.rejects(database.executar("SELECT 1;"));
});

test("a chave do MySQL só é buscada quando o banco está neste computador", function () {
    let { bancoLocal } = require("../src/database/config");
    assert.equal(bancoLocal("127.0.0.1"), true);
    assert.equal(bancoLocal("localhost"), true);
    assert.equal(bancoLocal("192.168.0.10"), false);
    assert.equal(bancoLocal("banco.exemplo.com"), false);
    assert.equal(bancoLocal(undefined), false);
});
