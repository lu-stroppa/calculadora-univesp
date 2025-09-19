/* ====== Dados Globais ====== */
/* Armazenamento das notas e médias do usuário */
let notasSemanais = {1:null,2:null,3:null,4:null,5:null,6:null,7:null}; // Notas semanais
let notasProva = {regular:null, exame:null}; // Notas das provas (regular e exame)
let medias = {avaliativas:null, regular:null, exame:null}; // Médias calculadas
let simulacoes = {regular:null, exame:null}; // Resultados simulados

/* Pesos de cada componente para cálculo da média final */
let pesos = {
    mediaFinal: 5,       // Média necessária para aprovação
    avaliativas: 0.4,    // Peso das avaliações semanais
    prova: 0.6,          // Peso da prova final
    semana1: 0.08,       // Peso da semana 1
    semana2: 0.12,       // Peso da semana 2
    semana3: 0.17,       // Peso da semana 3
    semana4: 0.17,       // Peso da semana 4
    semana5: 0.17,       // Peso da semana 5
    semana6: 0.17,       // Peso da semana 6
    semana7: 0.12        // Peso da semana 7
};

/* ====== Funções de Cálculo ====== */

/* Calcula a média ponderada das notas semanais */
function calcularAvaliativas() {
    medias.avaliativas = 
        (notasSemanais[1]*pesos.semana1) + (notasSemanais[2]*pesos.semana2) + (notasSemanais[3]*pesos.semana3) +
        (notasSemanais[4]*pesos.semana4) + (notasSemanais[5]*pesos.semana5) + (notasSemanais[6]*pesos.semana6) +
        (notasSemanais[7]*pesos.semana7);
    return medias.avaliativas;
}

/* Calcula a média final regular considerando avaliações e prova */
function calcularMediaRegular() {
    medias.regular = (notasProva.regular * pesos.prova) + (medias.avaliativas * pesos.avaliativas);
    return medias.regular;
}

/* Calcula a média final no exame considerando média regular e prova de exame */
function calcularMediaExame() {
    medias.exame = (medias.regular + notasProva.exame)/2;
    return medias.exame;
}

/* Simula a nota necessária na prova regular para aprovação */
function simularNotaRegular() {
    simulacoes.regular = (pesos.mediaFinal - (medias.avaliativas*pesos.avaliativas))/pesos.prova;
    simulacoes.regular = simulacoes.regular.toFixed(2); // Arredonda para 2 casas decimais
    return simulacoes.regular;
}

/* Simula a nota mínima necessária no exame */
function simularNotaExame() {
    simulacoes.exame = (2*pesos.mediaFinal - medias.regular).toFixed(2);
    return simulacoes.exame;
}

/* ====== Validação de Inputs ====== */
/* Verifica se o valor do input é um número válido dentro do intervalo */
function validaNumero(input, min=0, max=10) {
    let valor = input.value;
    if(valor === "" || isNaN(valor) || valor < min || valor > max) {
        alert(`Insira um número válido entre ${min} e ${max}`);
        input.focus();
        return false;
    }
    input.value = parseFloat(input.value).toFixed(2); // Normaliza o número
    return true;
}

/* ====== Troca de Telas ====== */
/* Mostra apenas a tela selecionada, escondendo as demais */
function exibirTela(telaId) {
    document.querySelectorAll(".screen").forEach(t => t.classList.remove("active-screen"));
    const tela = document.getElementById(telaId);
    if(tela) tela.classList.add("active-screen");
}

/* ====== Toggle de Notas Individuais ===== */
/* Alterna entre inserir notas individualmente ou usar média final já calculada */
function toggleNotasIndividuais(idNotas, idMedia) {
    const blocoNotas = document.getElementById(idNotas);
    const mediaInput = document.getElementById(idMedia);
    const botao = document.querySelector(`[data-target="${idNotas}"]`);

    if(blocoNotas.style.display === "block") {
        blocoNotas.style.display = "none";        // Esconde inputs semanais
        mediaInput.style.display = "inline-block"; // Mostra input de média
        botao.innerHTML = `<i class="fa-solid fa-list-check"></i> Inserir notas semanalmente`;
    } else {
        blocoNotas.style.display = "block";       // Mostra inputs semanais
        mediaInput.style.display = "none";        // Esconde input de média
        botao.innerHTML = `<i class="fa-solid fa-list-check"></i> Usar média final já calculada`;
    }
}

/* ====== Cálculo Regular ===== */
function calcularRegular() {
    const mediaInput = document.getElementById("media-final-avaliativas");
    const notaProvaInput = document.getElementById("nota-prova-regular");
    notasProva.regular = parseFloat(notaProvaInput.value);

    if(!validaNumero(notaProvaInput)) return;

    // Se o usuário escolheu inserir notas semanais individualmente
    if(document.getElementById("notas-individuais").style.display === 'block') {
        for(let i=1; i<=7; i++){
            const semanaEl = document.getElementById(`nota-semana${i}`);
            if(!validaNumero(semanaEl)) return;
            notasSemanais[i] = parseFloat(semanaEl.value);
        }
        calcularAvaliativas();
    } else {
        if(!validaNumero(mediaInput)) return;
        medias.avaliativas = parseFloat(mediaInput.value);
    }

    mostrarResultado("regular", calcularMediaRegular());
}

/* ====== Cálculo Exame ===== */
function calcularExame() {
    const mediaRegularInput = document.getElementById("media-regular-exame");
    const notaExameInput = document.getElementById("nota-prova-exame");
    medias.regular = parseFloat(mediaRegularInput.value);
    notasProva.exame = parseFloat(notaExameInput.value);

    if(!validaNumero(mediaRegularInput,0,5) || !validaNumero(notaExameInput)) return;

    mostrarResultado("exame", calcularMediaExame());
}

/* ====== Exibição do Resultado ===== */
function mostrarResultado(tipo, nota) {
    exibirTela("screen-resultado");
    let consequencia = tipo=="regular" ? "exame" : "DP";
    const resultadoTexto = document.getElementById("resultado-titulo");
    const resultadoNota = document.getElementById("resultado-nota");
    const resultadoDesc = document.getElementById("resultado-descricao");

    let mediaFinal = (nota >= 4.5 && nota < pesos.mediaFinal) ? nota.toFixed(2) : nota.toFixed(1);
    resultadoNota.textContent = "Média final: " + mediaFinal.replace(".", ",");

    // Classificação de aprovação
    if(mediaFinal >= pesos.mediaFinal) {
        resultadoTexto.textContent = "Parabéns!!!";
        resultadoNota.style.color = "green";
        resultadoDesc.textContent = "Você foi aprovado(a)!";
    } else if(mediaFinal >= pesos.mediaFinal-0.05) {
        resultadoTexto.textContent = "Na trave!!!";
        resultadoNota.style.color = "orange";
        resultadoDesc.textContent = "Sua nota pode ser arredondada para 5!";
    } else {
        resultadoTexto.textContent = "Que pena ...";
        resultadoNota.style.color = "red";
        resultadoDesc.textContent = `Você ficou de ${consequencia}.`;
    }
}

/* ====== Simulação Regular ===== */
function simulacaoRegular() {
    const mediaInput = document.getElementById("media-final-avaliativas-sim");

    // Se o usuário escolheu inserir notas semanalmente
    if(document.getElementById("notas-individuais-sim").style.display==="block") {
        for(let i=1;i<=7;i++) {
            const semanaEl = document.getElementById(`nota-semana${i}-sim`);
            if(!validaNumero(semanaEl)) return;
            notasSemanais[i] = parseFloat(semanaEl.value);
        }
        calcularAvaliativas();
    } else {
        if(!validaNumero(mediaInput)) return;
        medias.avaliativas = parseFloat(mediaInput.value);
    }

    simularNotaRegular();
    document.getElementById("resultado-simular-regular").style.display="block";
    document.getElementById("nota-necessaria-regular").textContent = simulacoes.regular.replace(".", ",");
}

/* ====== Simulação Exame ===== */
function simulacaoExame() {
    const mediaInput = document.getElementById("media-regular-sim-exame");
    if(!validaNumero(mediaInput,0,5)) return;
    medias.regular = parseFloat(mediaInput.value);
    simularNotaExame();
    document.getElementById("resultado-simular-exame").style.display="block";
    document.getElementById("nota-necessaria-exame").textContent = simulacoes.exame.replace(".", ",");
}

/* ====== Event Listeners ===== */
// Navegação entre telas
document.getElementById("btn-media-regular").addEventListener("click", ()=>exibirTela("screen-media-regular"));
document.getElementById("btn-media-exame").addEventListener("click", ()=>exibirTela("screen-media-exame"));
document.getElementById("btn-simular-regular").addEventListener("click", ()=>exibirTela("screen-simular-regular"));
document.getElementById("btn-simular-exame").addEventListener("click", ()=>exibirTela("screen-simular-exame"));

// Botões de cálculo
document.getElementById("btn-calcular-regular").addEventListener("click", calcularRegular);
document.getElementById("btn-calcular-exame").addEventListener("click", calcularExame);
document.getElementById("btn-calcular-sim-regular").addEventListener("click", simulacaoRegular);
document.getElementById("btn-calcular-sim-exame").addEventListener("click", simulacaoExame);

// Botão Home
document.getElementById("home-btn").addEventListener("click", () => {
    exibirTela("screen-home");
});

// Toggle inputs semanais
document.querySelectorAll(".toggle-inputs").forEach(btn => {
    btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-target");
        const mediaInputId = target.includes("sim") ? "media-final-avaliativas-sim" : "media-final-avaliativas";
        toggleNotasIndividuais(target, mediaInputId);
    });
});

/* ====== Inicialização ====== */
// Esconde inputs semanais no carregamento da página
window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("notas-individuais").style.display = "none";
    document.getElementById("notas-individuais-sim").style.display = "none";
});