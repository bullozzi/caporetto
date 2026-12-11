var guerra;
var perdite;
var caporetto;

var anno = document.getElementById("anno");
var nazione = document.getElementById("nazione");

function caricaJSON(file, funzione, destinazione) {
    var xhr = new XMLHttpRequest();

    xhr.open("GET", file, true);

    xhr.onload = function() {
        if (xhr.status == 200) {
            try {
                var dati = JSON.parse(xhr.responseText);
                funzione(dati);
            } catch (errore) {
                document.getElementById(destinazione).textContent =
                    "Errore nei dati di " + file;
            }
        } else {
            document.getElementById(destinazione).textContent =
                "File non trovato: " + file;
        }
    };

    xhr.onerror = function() {
        document.getElementById(destinazione).textContent =
            "Errore di connessione";
    };

    xhr.send();
}

function mostraGuerra(dati) {
    guerra = dati;

    document.getElementById("descrizione").textContent =
        dati.descrizione;

    var anni = [];

    for (var i = 0; i < dati.eventi.length; i++) {
        var a = dati.eventi[i].data.substring(0, 4);
        var presente = false;

        for (var j = 0; j < anni.length; j++) {
            if (anni[j] == a) {
                presente = true;
            }
        }

        if (presente == false) {
            anni.push(a);

            var opzione = document.createElement("option");
            opzione.value = a;
            opzione.textContent = a;
            anno.appendChild(opzione);
        }
    }

    mostraEventi();
}

function mostraEventi() {
    var testo = "";

    for (var i = 0; i < guerra.eventi.length; i++) {
        var e = guerra.eventi[i];

        if (anno.value == "tutti" ||
            e.data.substring(0, 4) == anno.value) {
            testo += "<div class='evento'>";
            testo += "<h3>" + e.data + "</h3>";
            testo += "<strong>" + e.titolo + "</strong>";
            testo += "<p>" + e.descrizione + "</p>";
            testo += "</div>";
        }
    }

    document.getElementById("eventi").innerHTML = testo;
}

anno.onchange = mostraEventi;

function mostraPerdite(dati) {
    perdite = dati.nazioni;

    document.getElementById("nota").textContent =
        dati.nota;

    var tabella = "";

    for (var i = 0; i < perdite.length; i++) {
        var p = perdite[i];
        var opzione = document.createElement("option");

        opzione.value = i;
        opzione.textContent = p.nome;
        nazione.appendChild(opzione);

        tabella += "<tr>";
        tabella += "<td>" + p.nome + "</td>";
        tabella += "<td>" + numero(p.mobilitati) + "</td>";
        tabella += "<td>" + numero(p.morti) + "</td>";
        tabella += "<td>" + numero(p.feriti) + "</td>";
        tabella += "<td>" + numero(p.dispersi) + "</td>";
        tabella += "</tr>";
    }

    document.getElementById("tabellaPerdite").innerHTML =
        tabella;

    var materiali = "";

    for (var i = 0; i < dati.materiali.length; i++) {
        var m = dati.materiali[i];

        materiali += "<h4>" + m.nome + "</h4>";
        materiali += "<p>" + m.nota + "</p>";
    }

    document.getElementById("materiali").innerHTML =
        materiali;

    mostraNazione();
}

function numero(n) {
    var testo = String(n);

    for (var i = testo.length - 3; i > 0; i = i - 3) {
        testo = testo.substring(0, i) + "." + testo.substring(i);
    }

    return testo;
}

function mostraNazione() {
    var p = perdite[nazione.value];

    document.getElementById("mobilitati").textContent =
        numero(p.mobilitati);

    document.getElementById("morti").textContent =
        numero(p.morti);

    document.getElementById("feriti").textContent =
        numero(p.feriti);

    document.getElementById("dispersi").textContent =
        numero(p.dispersi);
}

nazione.onchange = mostraNazione;

function mostraCaporetto(dati) {
    caporetto = dati;

    document.getElementById("introduzione").textContent =
        dati.introduzione;

    var testo = "";

    for (var i = 0; i < dati.fasi.length; i++) {
        var f = dati.fasi[i];

        testo += "<div class='evento'>";
        testo += "<h3>" + f.data + "</h3>";
        testo += "<strong>" + f.titolo + "</strong>";
        testo += "<p>" + f.descrizione + "</p>";
        testo += "</div>";
    }

    document.getElementById("cronologia").innerHTML =
        testo;

    var conseguenze = "";

    for (var i = 0; i < dati.conseguenze.length; i++) {
        conseguenze += "<li>" +
            dati.conseguenze[i] + "</li>";
    }

    document.getElementById("conseguenze").innerHTML =
        conseguenze;
}

var immagini = [
    "img/1.jpg",
    "img/2.jpg",
    "img/3.jpg"
];

var descrizioni = [
    "Cartina generale dell'offensiva di Caporetto.",
    "Cartina storica della battaglia del 24-26 ottobre 1917.",
    "Rappresentazione geografica della zona dell'Isonzo."
];

document.getElementById("sceltaCartina").onchange = function() {
    var i = this.value;

    document.getElementById("cartina").src = immagini[i];

    document.getElementById("descrizioneCartina").textContent =
        descrizioni[i];
};

caricaJSON("dati1GM.json", mostraGuerra, "descrizione");
caricaJSON("morti1GM.json", mostraPerdite, "nota");
caricaJSON("cronologia_caporetto.json", mostraCaporetto, "introduzione");
