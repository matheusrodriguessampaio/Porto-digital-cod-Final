const URL_RASA = "http://localhost:5005/webhooks/rest/webhook";
const chat = document.getElementById("chat");
const campoMensagem = document.getElementById("mensagem");
const botaoEnviar = document.getElementById("enviar");

let enviando = false;

iniciarChat();

function iniciarChat() {
    adicionarMensagemBot("Olá! Eu sou seu assistente bancário. Posso ajudar com saldo, Pix e pagamento de boletos.");

    botaoEnviar.addEventListener("click", enviarMensagem);
    campoMensagem.addEventListener("keypress", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            enviarMensagem();
        }
    });
}

async function enviarMensagem() {
    if (enviando) return;

    const mensagem = campoMensagem.value.trim();
    if (mensagem === "") return;

    adicionarMensagemUsuario(mensagem);
    campoMensagem.value = "";
    
    mostrarDigitando();
    enviando = true;
    botaoEnviar.disabled = true; 

    try {
        const resposta = await fetch(URL_RASA, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sender: "usuario_banco", message: mensagem })
        });

        removerDigitando();

        if (!resposta.ok) {
            throw new Error("Erro na rede");
        }

        const dados = await resposta.json();
        if (dados.length === 0) {
            adicionarMensagemBot("Não consegui entender sua solicitação.");
        } else {
            processarRespostaRasa(dados);
        }
    } catch (erro) {
        removerDigitando();
        adicionarMensagemErro("Erro de conexão. Verifique se o servidor Rasa está em execução.");
        console.error(erro);
    } finally {
        enviando = false;
        botaoEnviar.disabled = false; 
    }
}


function criarElementoMensagem(remetente, texto, classe) {
    const div = document.createElement("div");
    div.classList.add("mensagem", classe);
    
    const titulo = document.createElement("strong");
    titulo.textContent = remetente + ": ";
    
    const span = document.createElement("span");
    span.textContent = texto;
    
    div.appendChild(titulo);
    div.appendChild(span);
    chat.appendChild(div);
    atualizarScroll();
}

function adicionarMensagemUsuario(texto) { criarElementoMensagem("Você", texto, "usuario"); }
function adicionarMensagemBot(texto) { criarElementoMensagem("Assistente", texto, "bot"); }
function adicionarMensagemErro(texto) { criarElementoMensagem("Sistema", texto, "erro"); }

function processarRespostaRasa(respostas) {
    respostas.forEach((item) => {
        if (item.text) adicionarMensagemBot(item.text);
        if (item.image) adicionarImagem(item.image);
        if (item.buttons) adicionarBotoes(item.buttons);
    });
}

function adicionarImagem(url) {
    const imagem = document.createElement("img");
    imagem.src = url;
    imagem.classList.add("imagem-chat");
    chat.appendChild(imagem);
    atualizarScroll();
}

function adicionarBotoes(botoes) {
    const container = document.createElement("div");
    container.classList.add("container-botoes");
    botoes.forEach((botao) => {
        const novoBotao = document.createElement("button");
        novoBotao.innerText = botao.title;
        novoBotao.onclick = () => {
            campoMensagem.value = botao.payload;
            enviarMensagem();
        };
        container.appendChild(novoBotao);
    });
    chat.appendChild(container);
    atualizarScroll();
}

function mostrarDigitando() {
    const digitando = document.createElement("div");
    digitando.id = "digitando";
    digitando.classList.add("mensagem", "bot");
    digitando.innerHTML = "<strong>Assistente:</strong> <em>Digitando...</em>";
    chat.appendChild(digitando);
    atualizarScroll();
}

function removerDigitando() {
    const digitando = document.getElementById("digitando");
    if (digitando) digitando.remove();
}

function atualizarScroll() {
    chat.scrollTop = chat.scrollHeight;
}