// Preencher quando a equipa confirmar o endereço oficial da campanha.
const enderecoGoFundMe = "";

if (enderecoGoFundMe) {
    document.querySelectorAll(".apoio-campanha").forEach(link => {
        link.href = enderecoGoFundMe;
        link.textContent = "Apoiar no GoFundMe";
    });
}

const linkOvo = document.querySelector(".egg-link");

if (linkOvo) {
    const palco = linkOvo.querySelector(".ovo-palco");
    const ovo = linkOvo.querySelector(".ovo-animado");
    const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fotogramas = [
        { src: ovo.getAttribute("src"), progresso: 0 },
        { src: "assets/ovo-2.png", progresso: .28 },
        { src: "assets/ovo-3.png", progresso: .44 },
        { src: "assets/ovo-4.png", progresso: .60 }
    ];
    let progresso = 0;
    let destino = 0;
    let pedido = 0;
    let instanteAnterior = null;
    let fotogramaAtual = 0;

    function desenharOvo() {
        const indice = fotogramas.findLastIndex(fotograma => progresso >= fotograma.progresso);
        if (indice !== fotogramaAtual) {
            ovo.src = fotogramas[indice].src;
            fotogramaAtual = indice;
        }
        if (progresso === 0) {
            palco.style.removeProperty("--progresso-ovo");
            delete palco.dataset.frame;
            return;
        }
        palco.style.setProperty("--progresso-ovo", progresso);
        palco.dataset.frame = String(indice + 1);
    }

    function avancarOvo(instante) {
        // Limitar a velocidade para deixar ver cada fase mesmo num scroll rápido.
        const tempo = instanteAnterior === null ? 16 : Math.min(instante - instanteAnterior, 40);
        const passo = tempo / 1650;
        const diferenca = destino - progresso;
        progresso = Math.abs(diferenca) <= passo ? destino : progresso + Math.sign(diferenca) * passo;
        desenharOvo();
        instanteAnterior = progresso === destino ? null : instante;
        pedido = progresso === destino ? 0 : window.requestAnimationFrame(avancarOvo);
    }

    function acompanharScroll() {
        if (movimentoReduzido.matches) return;

        const altura = window.innerHeight;
        const topoOvo = linkOvo.getBoundingClientRect().top;
        const inicio = altura * .82;
        const fim = altura * .27;
        destino = Math.max(0, Math.min(1, (inicio - topoOvo) / (inicio - fim)));
        if (!pedido && destino !== progresso) pedido = window.requestAnimationFrame(avancarOvo);
    }

    Promise.all(fotogramas.slice(1).map(({ src }) => {
        const imagem = new Image();
        imagem.src = src;
        return imagem.decode();
    })).then(() => {
        window.addEventListener("scroll", acompanharScroll, { passive: true });
        window.addEventListener("resize", acompanharScroll);
        window.addEventListener("pageshow", acompanharScroll);
        movimentoReduzido.addEventListener("change", () => {
            if (movimentoReduzido.matches) {
                window.cancelAnimationFrame(pedido);
                pedido = 0;
                progresso = 0;
                instanteAnterior = null;
                desenharOvo();
            } else {
                acompanharScroll();
            }
        });
        acompanharScroll();
    }).catch(() => {
        // A imagem inicial e o link continuam disponíveis se algum fotograma falhar.
    });
}

const letraAlternada = document.querySelector(".pilar-letra-alternada");

if (letraAlternada) {
    const observadorPilar = new IntersectionObserver(([entrada]) => {
        letraAlternada.classList.toggle("pilar-em-vista", entrada.intersectionRatio >= .35);
    }, { threshold: .35 });

    observadorPilar.observe(letraAlternada);
}
