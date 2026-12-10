
const $ = id => document.getElementById(id);
const num = n => Number(n).toLocaleString("it-IT");
const dateIT = d => d.split("-").reverse().join("/");

let guerra, perdite, caporetto;
let indice = 0;
let timer = null;

function caricaJSON(file) {

    return new Promise((resolve, reject) => {

        const xhr = new XMLHttpRequest();

        xhr.open("GET", file, true);
        xhr.timeout = 8000;

        xhr.onload = function() {

            if (xhr.status >= 200 && xhr.status < 300) {

                try {
                    resolve(JSON.parse(xhr.responseText));
                } catch (e) {
                    reject(new Error(file + ": JSON non valido"));
                }

            } else {
                reject(new Error(file + ": HTTP " + xhr.status));
            }
        };

        xhr.onerror = xhr.ontimeout = function() {
            reject(new Error(file + ": servizio non raggiungibile"));
        };

        xhr.send();
    });
}

function el(tag, text, cls) {

    const e = document.createElement(tag);

    if (text !== undefined)
        e.textContent = text;

    if (cls)
        e.className = cls;

    return e;
}

function op(s, v, t) {

    const e = el("option", t);

    e.value = v;
    s.append(e);
}

function eventi() {

    $("eventi").replaceChildren();

    const lista = guerra.eventi.filter(x =>
        $("anno").value === "tutti" ||
        x.data.startsWith($("anno").value)
    );

    for (const e of lista) {

        const r = el("article", undefined, "event");
        const t = el("time", dateIT(e.data));

        t.dateTime = e.data;

        r.append(
            t,
            el("h3", e.titolo),
            el("p", e.descrizione)
        );

        $("eventi").append(r);
    }
}

function mostraGuerra(d) {

    guerra = d;

    $("introGuerra").textContent = d.descrizione;
    $("anno").replaceChildren();

    op($("anno"), "tutti", "Tutti gli anni");

    const anni = [...new Set(
        d.eventi.map(e => e.data.slice(0, 4))
    )].sort();

    for (const a of anni)
        op($("anno"), a, a);

    eventi();
}

function filtrate() {

    return perdite.nazioni.filter(n =>
        $("schieramento").value === "tutti" ||
        n.schieramento === $("schieramento").value
    );
}

function aggiornaNazioni() {

    const old = $("nazione").value;

    $("nazione").replaceChildren();

    const lista = filtrate();

    for (const n of lista)
        op($("nazione"), n.nome, n.nome);

    if (lista.some(n => n.nome === old))
        $("nazione").value = old;

    aggiornaPerdite();
}

function aggiornaPerdite() {

    const lista = filtrate();

    const n = lista.find(x =>
        x.nome === $("nazione").value
    );

    $("tabella").replaceChildren();
    $("statistiche").replaceChildren();
    $("grafico").replaceChildren();

    for (const x of lista) {

        const tr = el(
            "tr",
            undefined,
            x.nome === $("nazione").value ? "active" : ""
        );

        const valori = [
            x.nome,
            num(x.mobilitati),
            num(x.morti),
            num(x.feriti),
            num(x.dispersi)
        ];

        for (const v of valori)
            tr.append(el("td", v));

        $("tabella").append(tr);
    }

    if (!n)
        return;

    const totale = n.morti + n.feriti + n.dispersi;

    const statistiche = [
        ["Mobilitati", n.mobilitati],
        ["Morti", n.morti],
        ["Feriti", n.feriti],
        ["Perdite complessive", totale]
    ];

    for (const [label, value] of statistiche) {

        const box = el("div", undefined, "stat");

        box.append(
            el("small", label),
            el("strong", num(value))
        );

        $("statistiche").append(box);
    }

    $("grafico").append(
        el("p", "Distribuzione delle perdite – " + n.nome)
    );

    const dati = [
        ["Morti", n.morti],
        ["Feriti", n.feriti],
        ["Prigionieri / dispersi", n.dispersi]
    ];

    for (const [label, value] of dati) {

        const row = el("div", undefined, "bar-row");
        const track = el("div", undefined, "track");
        const fill = el("div", undefined, "fill");

        fill.style.width =
            (totale ? value / totale * 100 : 0) + "%";

        track.append(fill);

        row.append(
            el("span", label),
            track,
            el("strong", num(value))
        );

        $("grafico").append(row);
    }
}

function mostraPerdite(d) {

    perdite = d;

    $("notaPerdite").textContent = d.nota;
    $("schieramento").replaceChildren();

    op($("schieramento"), "tutti", "Tutti");

    const schieramenti = [...new Set(
        d.nazioni.map(n => n.schieramento)
    )];

    for (const s of schieramenti)
        op($("schieramento"), s, s);

    aggiornaNazioni();

    $("materiali").replaceChildren();

    for (const m of d.materiali) {

        const box = el("div", undefined, "material");

        box.append(
            el("strong", m.nome),
            el("p", m.nota)
        );

        $("materiali").append(box);
    }

    const c = d.confrontoItalia;

    $("confronto").textContent =
        c.fonte + ": " +
        num(c.mobilitati) + " mobilitati, " +
        num(c.morti) + " morti, " +
        num(c.feriti) + " feriti e " +
        num(c.dispersi) + " prigionieri o dispersi. " +
        "Le stime delle diverse fonti non vanno sommate.";
}

function ferma() {

    if (timer !== null)
        clearInterval(timer);

    timer = null;

    $("play").textContent = "▶ Avvia";
}

function mostraFase(i) {

    if (!caporetto || !caporetto.fasi.length)
        return;

    indice = Math.max(
        0,
        Math.min(i, caporetto.fasi.length - 1)
    );

    const f = caporetto.fasi[indice];

    $("fase").value = String(indice);
    $("slider").value = indice;

    $("contatore").textContent =
        "Fase " + (indice + 1) +
        " di " + caporetto.fasi.length;

    $("faseTitolo").textContent =
        dateIT(f.data) + " – " + f.titolo;

    $("faseTesto").textContent = f.descrizione;

    const img = $("cartina");

    img.classList.remove("fade");
    img.src = f.immagine;
    img.alt = f.titolo;
    img.hidden = false;

    void img.offsetWidth;

    img.classList.add("fade");

    $("prev").disabled = indice === 0;

    $("next").disabled =
        indice === caporetto.fasi.length - 1;
}

function mostraCaporetto(d) {

    ferma();

    caporetto = d;

    $("introCap").textContent = d.introduzione;
    $("fase").replaceChildren();

    d.fasi.forEach((f, i) => {

        op(
            $("fase"),
            String(i),
            dateIT(f.data) + " – " + f.titolo
        );
    });

    $("slider").max = Math.max(0, d.fasi.length - 1);

    $("conseguenze").replaceChildren();

    for (const c of d.conseguenze)
        $("conseguenze").append(el("li", c));

    mostraFase(0);
}

function fonti() {

    const lista = new Map();

    for (const d of [guerra, perdite, caporetto]) {

        for (const f of d?.fonti || [])
            lista.set(f.url, f.nome);
    }

    $("elencoFonti").replaceChildren();

    for (const [url, nome] of lista) {

        const li = el("li");
        const a = el("a", nome);

        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";

        li.append(a);

        $("elencoFonti").append(li);
    }
}

async function avvia() {

    ferma();

    $("reload").disabled = true;
    $("status").className = "status";

    $("status").textContent =
        "Caricamento dei tre servizi JSON...";

    const servizi = [
        ["dati1GM.json", mostraGuerra],
        ["morti1GM.json", mostraPerdite],
        ["cronologia_caporetto.json", mostraCaporetto]
    ];

    const risultati = await Promise.allSettled(

        servizi.map(([file, mostra]) =>
            caricaJSON(file).then(mostra)
        )
    );

    fonti();

    const err = risultati.filter(x =>
        x.status === "rejected"
    );

    if (err.length) {

        $("status").textContent =
            (3 - err.length) + "/3 servizi caricati. " +
            err.map(x => x.reason.message).join(" | ");

        $("status").classList.add("error");

    } else {

        $("status").textContent =
            "● 3/3 servizi JSON caricati correttamente";
    }

    $("reload").disabled = false;
}

$("anno").addEventListener("change", function() {

    if (guerra)
        eventi();
});

$("schieramento").addEventListener("change", function() {

    if (perdite)
        aggiornaNazioni();
});

$("nazione").addEventListener("change", function() {

    if (perdite)
        aggiornaPerdite();
});

$("fase").addEventListener("change", function() {

    ferma();

    mostraFase(Number($("fase").value));
});

$("slider").addEventListener("input", function() {

    ferma();

    mostraFase(Number($("slider").value));
});

$("prev").addEventListener("click", function() {

    ferma();

    mostraFase(indice - 1);
});

$("next").addEventListener("click", function() {

    ferma();

    mostraFase(indice + 1);
});

$("play").addEventListener("click", function() {

    if (!caporetto)
        return;

    if (timer !== null) {

        ferma();
        return;
    }

    if (indice === caporetto.fasi.length - 1)
        mostraFase(0);

    $("play").textContent = "Ⅱ Pausa";

    timer = setInterval(function() {

        mostraFase(indice + 1);

        if (indice === caporetto.fasi.length - 1)
            ferma();

    }, 2300);
});

$("reload").addEventListener("click", avvia);

$("test").addEventListener("submit", function(e) {

    e.preventDefault();

    const dati = new FormData(this);

    let punti = 0;

    if (dati.get("q1") === "1914")
        punti++;

    if (dati.get("q2") === "1917")
        punti++;

    if (dati.get("q3") === "Il ripudio della guerra di offesa")
        punti++;

    $("esito").textContent =
        "Risposte corrette: " + punti + " / 3";
});

$("test").addEventListener("reset", function() {

    $("esito").textContent = "";
});

avvia();
