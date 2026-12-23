// Funções de login usadas em todas as páginas.

function esquecerUsuario(destino) {
    sessionStorage.clear();
    window.location = destino;
}

function sair() {
    fetch("/usuarios/sair", { method: "POST" })
        .then(function (resposta) {
            if (resposta.ok) {
                esquecerUsuario("index.html");
            } else {
                alert("Não foi possível sair. Tente de novo.");
            }
        })
        .catch(function (erro) {
            console.log(erro);
            alert("Não foi possível sair. Tente de novo.");
        });
}

// 401 quer dizer que a sessão acabou no servidor: volta para o login.
function sessaoAcabou(resposta) {
    if (resposta.status == 401) {
        esquecerUsuario("login.html");
        return true;
    }
    return false;
}

// Troca os caracteres especiais para o nome aparecer como texto, sem virar código na página.
function textoSeguro(texto) {
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}
