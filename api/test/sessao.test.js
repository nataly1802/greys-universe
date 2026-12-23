let { test, before, after, beforeEach } = require("node:test");
let assert = require("node:assert/strict");

let banco = require("./bancoFalso");
let app = require("../app");

let servidor;
let endereco;

before(function (t, pronto) {
    console.log = function () { };
    servidor = app.listen(0, "127.0.0.1", function () {
        endereco = "http://127.0.0.1:" + servidor.address().port;
        pronto();
    });
});

after(function () { servidor.close(); });

beforeEach(function () { banco.reiniciar(); });

function enviar(caminho, corpo, cookie = "") {
    return fetch(endereco + caminho, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: cookie },
        body: JSON.stringify(corpo)
    });
}

function buscar(caminho, cookie = "") {
    return fetch(endereco + caminho, { headers: { cookie: cookie } });
}

async function entrar(email, senha) {
    let resposta = await enviar("/usuarios/autenticar", { emailServer: email, senhaServer: senha });
    assert.equal(resposta.status, 200);
    return (resposta.headers.get("set-cookie") || "").split(";")[0];
}

let consultas = ["kpis", "evolucao", "media-nivel", "nivel-concluido"];

for (let consulta of consultas) {
    test(`sem login, /tentativas/${consulta} é recusado`, async function () {
        assert.equal((await buscar(`/tentativas/${consulta}`)).status, 401);
        assert.equal((await buscar(`/tentativas/${consulta}/2`)).status, 401);
    });

    test(`Ana não consegue ver /tentativas/${consulta} da Bia pelo endereço`, async function () {
        let cookie = await entrar("ana@teste.com", "Senha1!");
        assert.equal((await buscar(`/tentativas/${consulta}/2`, cookie)).status, 404);
    });
}

test("cada pessoa recebe os próprios resultados", async function () {
    let ana = await entrar("ana@teste.com", "Senha1!");
    let bia = await entrar("bia@teste.com", "Senha2!");
    assert.equal((await (await buscar("/tentativas/kpis", ana)).json())[0].melhorPorcentagem, 50);
    assert.equal((await (await buscar("/tentativas/kpis", bia)).json())[0].melhorPorcentagem, 90);
});

test("tentativa é salva para quem está logado, mesmo se a página enviar outro id", async function () {
    let cookie = await entrar("ana@teste.com", "Senha1!");
    let resposta = await enviar("/tentativas/registrar",
        { idUsuarioServer: 2, idNivelServer: 1, acertosServer: 7, totalPerguntasServer: 10 }, cookie);
    assert.equal(resposta.status, 200);
    assert.equal(banco.tentativas().at(-1).fkUsuario, 1);
});

test("personagem é trocado só para quem está logado", async function () {
    let cookie = await entrar("ana@teste.com", "Senha1!");
    await enviar("/usuarios/atualizarPersonagem", { idUsuarioServer: 2, idPersonagemServer: 5 }, cookie);
    assert.equal(banco.usuarios()[0].fkPersonagem, 5);
    assert.equal(banco.usuarios()[1].fkPersonagem, 1);
});

test("sem login não dá para gravar nada", async function () {
    assert.equal((await enviar("/tentativas/registrar",
        { idUsuarioServer: 2, idNivelServer: 1, acertosServer: 7, totalPerguntasServer: 10 })).status, 401);
    assert.equal((await enviar("/usuarios/atualizarPersonagem", { idUsuarioServer: 2, idPersonagemServer: 5 })).status, 401);
    assert.equal(banco.tentativas().length, 2);
});

test("depois de sair, o acesso antigo para de funcionar", async function () {
    let cookie = await entrar("ana@teste.com", "Senha1!");
    assert.equal((await enviar("/usuarios/sair", {}, cookie)).status, 204);
    assert.equal((await buscar("/tentativas/kpis", cookie)).status, 401);
});

test("senha errada não cria sessão", async function () {
    let resposta = await enviar("/usuarios/autenticar", { emailServer: "ana@teste.com", senhaServer: "errada" });
    assert.equal(resposta.status, 403);
    assert.equal(resposta.headers.get("set-cookie"), null);
});
