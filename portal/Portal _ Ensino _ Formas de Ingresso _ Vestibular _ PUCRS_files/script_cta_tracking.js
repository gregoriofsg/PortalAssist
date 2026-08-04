function setDados(idVariacao,tipoEvento)
{
    var evento = {
        eventData:{
            dadosCta:{
                url:document.URL,
                variacao:idVariacao
            }
        },
        eventType:tipoEvento
    };
    var callbackSuccess = function() {
        return true;
    };
    var callbackError = function() {
        return false;
    };

    RBTracking.sendEvent(
        evento,
        callbackSuccess,
        callbackError
    )
};
var scripts = document.getElementsByTagName('script');
if (!window.hashScript) {
    window.hashScript = [];
}
for (var i = 0; i < scripts.length; i++) {
    var hashCta = scripts[i].getAttribute('rb-cta');
    var url = scripts[i].getAttribute('localUrl');
    if (hashCta) {
        if (window.hashScript.indexOf(hashCta) == -1) {
            window.hashScript.push(hashCta);
            consultaVariacao(hashCta, url);
        }
    }
}
function consultaVariacao(hashCta, url)
{
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {
            var objRetorno = JSON.parse(this.response);
            if (objRetorno && objRetorno.success) {
                setaEventoVisualizacao(objRetorno.dados);
                renderizaCta(objRetorno.dados);
            }
        }
    };
    xhttp.open("POST", url+"api/Cta/listarVariacaoMontagem ", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    xhttp.send("hash="+hashCta);
}
function setaEventoVisualizacao(variacao)
{
    setDados(variacao.id, variacao.tipoEventoVisualizacao);
}
function renderizaCta(variacao)
{
    var elementoScript = getElementoScript(variacao.hash);
    var elemento = renderizaTagA(elementoScript, variacao);
    setConteudo(elemento, variacao.conteudo);
    setEstilo(elemento, variacao.estilo);
    setLargura(elemento, variacao.largura);
    setAltura(elemento,variacao.altura)
    setCorDeFundo(elemento, variacao);
    setDisplay(elemento, variacao);
    setCss(elemento, variacao.css);
    setClasseCss(elemento, variacao.classeCss);
    setHref(elemento, variacao);
    setEventoClique(elemento, variacao);
}

function setEventoClique(elemento, dados)
{
    elemento.setAttribute('onclick', 'setDados(' + dados.id + ', ' + dados.tipoEventoClique + ');');
}
function setHref(elemento, dados)
{
    if (dados.tipoRedirecionamento == 3) {
        elemento.setAttribute('download', dados.urlExterna);
    } else {
        elemento.setAttribute('href', dados.urlExterna);
    }

    if (dados.novaAba == 1) {
        elemento.setAttribute('target', '_blank');
    } else {
        elemento.setAttribute('target', '_self');
    }
}
function setClasseCss(elemento, classe)
{
    if (classe) {
        elemento.setAttribute('class', classe);
    }
}
function setDisplay(elemento, dados)
{
    if (dados.estilo.id != 4) {
        elemento.setAttribute('style', elemento.getAttribute('style') + 'display: table;');
    }
}
function setCorDeFundo(elemento, dados)
{   
    if (dados.estilo.id != 2 && dados.estilo.id != 4) {
        elemento.setAttribute('style', elemento.getAttribute('style') + 'background-color: ' + dados.corDeFundo + ';');
    }
}
function setAltura(elemento, altura)
{
    if (altura) {
        elemento.setAttribute('style', elemento.getAttribute('style') + 'height: ' + altura + 'px;');
    } else {
        elemento.setAttribute('style', elemento.getAttribute('style') + 'height: fit-content;');
    }
}
function setLargura(elemento, largura)
{
    if (largura) {
        elemento.setAttribute('style', elemento.getAttribute('style') + 'width: ' + largura + 'px;');
    } else {
        elemento.setAttribute('style', elemento.getAttribute('style') + 'width: fit-content;');
    }
}
function setCss(elemento, css)
{
    if (css) {
        elemento.setAttribute('style', elemento.getAttribute('style')+css);
    }
}
function setEstilo(elemento, estilo)
{   
    elemento.setAttribute('style', estilo.css+';');
    if (estilo.innerHtml) {
        elemento.innerHTML = estilo.innerHtml+elemento.innerHTML;
        elemento.querySelector('div').setAttribute('style', 'padding: 6px 8px;display: table-cell');
    }
}
function setConteudo(elemento, conteudo)
{
    elemento.querySelector('div').innerHTML = conteudo;
    var estilo = elemento.querySelector('p').getAttribute('style');
    if (!estilo) {
        estilo = '';
    }
    estilo += 'margin:0';
    elemento.querySelector('p').setAttribute('style', estilo);
}
function getElementoScript(hash)
{
    var scriptMontados = document.getElementsByTagName('script');
    for (var i = 0; i < scriptMontados.length; i++) {
        var hashCtaMontados = scriptMontados[i].getAttribute('rb-cta');
        if (hash == hashCtaMontados) {
            return scriptMontados[i];
        }
    }
    return false;
}
function renderizaTagA(elemento, variacao)
{
    elemento.insertAdjacentHTML(
        'afterend',
        `<a id="rb-cta` + variacao.cta + variacao.id + `">
            <div></div>
        </a>`
    );
    return document.getElementById('rb-cta' + variacao.cta + variacao.id);
}