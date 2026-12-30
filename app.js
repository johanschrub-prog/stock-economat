let currentTab = "devant";
let stockCentral = {};

let data =
JSON.parse(localStorage.getItem("caveData")) || {

    devant: [],
    champagne: [],
    alcool: []

};

Object.keys(data).forEach(categorie => {

    data[categorie].forEach(item => {

        if(!item.id){

            item.id = crypto.randomUUID();

        }

    });

});
save();

function save(){

localStorage.setItem(
"caveData",
JSON.stringify(data)
);

if(typeof planifierSync === "function") planifierSync();

}

function changeTab(tab,button){

currentTab = tab;

document
.querySelectorAll(".tab")
.forEach(t => t.classList.remove("active"));

button.classList.add("active");

render();

}
async function chargerStockCentral(){

    try{

        const response = await fetch(
            "https://johanschrub-prog.github.io/stock-central/stock.json?t=" +
            Date.now()
        );

        stockCentral = await response.json();

        console.log(
            "✅ Stock central chargé",
            stockCentral
        );

        render();

    }catch(err){

        console.error(
            "❌ Erreur chargement stock",
            err
        );

    }

}
function sauvegarderJSON(){

    const wb = XLSX.utils.book_new();

    function addSheet(nom, donnees){

        const ws = XLSX.utils.json_to_sheet(
            donnees.map(item => ({
                CODE: item.code,
                ARTICLE: item.article,
                QUANTITE: item.quantite
            }))
        );

        XLSX.utils.book_append_sheet(
            wb,
            ws,
            nom
        );
    }

    addSheet(
        "DEVANT BAR",
        data.devant
    );

    addSheet(
        "ARRIERE BAR CHAMPAGNE",
        data.champagne
    );

    addSheet(
        "ARRIERE BAR ALCOOL",
        data.alcool
    );

    const maintenant = new Date();

    const fichier =
        "remontee-de-cave-" +
        maintenant.getFullYear() + "-" +
        String(maintenant.getMonth() + 1).padStart(2,"0") + "-" +
        String(maintenant.getDate()).padStart(2,"0") + "-" +
        String(maintenant.getHours()).padStart(2,"0") + "h" +
        String(maintenant.getMinutes()).padStart(2,"0") +
        ".xlsx";

    XLSX.writeFile(
        wb,
        fichier
    );
}



function restaurerJSON(event){

    const file =
    event.target.files[0];

    if(!file) return;

    const reader =
    new FileReader();

    reader.onload = function(e){
alert("Lecture du fichier");
        data =
        JSON.parse(
            e.target.result
        );

        save();

        render();

        alert(
            "Sauvegarde restaurée"
        );

    };

    reader.readAsText(file);

}
function setQtyByCode(code,valeur){

const article =
data[currentTab].find(
a => String(a.code) === String(code)
);

if(!article) return;

article.quantite =
valeur === ""
? 0
: parseInt(valeur) || 0;

save();

}
function toggleCheck(id){

    let article = null;

    [
        ...data.devant,
        ...data.champagne,
        ...data.alcool
    ].forEach(a => {

        if(String(a.id) === String(id)){
            article = a;
        }

    });

    if(!article) return;

    article.coche =
    !article.coche;

    save();

    render();

}
function render(){

const search =
document.getElementById("search")
.value
.toLowerCase();
const zoneOnglets =
document.getElementById("zoneOnglets");

const toolbar =
document.getElementById("toolbarActions");
    const titre =
document.getElementById("titreApp");

if(search.trim() !== ""){
    titre.style.display = "none";

    zoneOnglets.style.display = "none";

    toolbar.querySelectorAll("button")
    .forEach(btn => {

        if(
            !btn.textContent.includes("Ajouter")
        ){
            btn.style.display = "none";
        }

    });

}
else{

    titre.style.display = "";
    
    zoneOnglets.style.display = "flex";

    toolbar.querySelectorAll("button")
    .forEach(btn => {

        btn.style.display = "";

    });

}
let html = "";

if(currentTab === "resume"){

    const categories = [

        {
            nom:"DEVANT BAR",
            data:data.devant
        },

        {
            nom:"ARRIERE BAR CHAMPAGNE",
            data:data.champagne
        },

        {
            nom:"ARRIERE BAR ALCOOL",
            data:data.alcool
        }

    ];

    let totalGlobal = 0;
    let nbArticlesGlobal = 0;

    categories.forEach(cat => {

        const articles =
        cat.data.filter(
            item =>
            Number(item.quantite) > 0
        );

        if(articles.length === 0)
            return;

        const totalCategorie =
        articles.reduce(
            (s,a)=>s+Number(a.quantite),
            0
        );

        totalGlobal += totalCategorie;
        nbArticlesGlobal += articles.length;

        html += `
        <div class="card">

        <h2>${cat.nom}</h2>

        <p>
        ${articles.length} article(s)
        /
        ${totalCategorie} unité(s)
        </p>
        `;

     articles.forEach(item => {

    html += `
    <div class="${
        item.coche ? 'resumeOk' : ''
    }"

    style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    padding:8px;
    border-bottom:1px solid #eee;
    ">

        <div>

            <label>

            <input
            type="checkbox"
            ${item.coche ? "checked" : ""}
         onchange="toggleCheck('${item.id}')">

        <strong>${item.code || "SANS CODE"}</strong>
- ${item.article}


            </label>

        </div>

     <div
style="
text-align:right;
">

<strong>
${item.quantite}
</strong>

${
item.redescente
?
"<br><span style='color:#dc3545'>🔽 Redescente</span>"
:
""
}

</div>

    </div>
    `;
});
        html += `</div>`;

    });

html += `
<div class="card">

    <h2>TOTAL GÉNÉRAL</h2>

    <p>
    ${nbArticlesGlobal}
    article(s)
    </p>

    <p>
    ${totalGlobal}
    unité(s)
    </p>

    <br>

    Date de la remontée

    <br><br>

    <input
    type="date"
    id="dateRemontee"
    value="${new Date().toISOString().split('T')[0]}">

    <br><br>

    <button
    class="edit"
    style="
    width:100%;
    font-size:18px;
    padding:12px;
    "
    onclick="validerRemontee()">

    ✅ Valider la remontée

    </button>

</div>
`;

}
else{

    data[currentTab]

.filter(item =>

    (item.article || "")
    .toLowerCase()
    .includes(search)

    ||

    (item.code || "")
    .toString()
    .toLowerCase()
    .includes(search)

)

    .forEach((item,index)=>{

        html += `

        <div class="card">

            <div class="article">
                ${item.article}
            </div>

            <div>
    Code : ${item.code}
</div>

${
getArticleCentral(item.code)
?
`
<div style="
color:#1976d2;
font-weight:bold;
margin-top:5px;
">
📦 Stock :
${getArticleCentral(item.code).stock}
</div>

<div>
🚚 Fournisseur :
${getArticleCentral(item.code).fournisseur || "-"}
</div>

<div>
📦 Colisage :
${getArticleCentral(item.code).colisage || 1}
</div>
`
:
`
<div style="color:red;">
Article absent de Stock-Central
</div>
`
}

            <div style="margin-top:10px">

               <input
class="qtyInput"
id="qty_${item.id}"
type="number"
enterkeyhint="go"
value="${item.quantite === 0 ? '' : item.quantite}"
onkeydown="if(event.key==='Enter'){validerQuantite('${item.id}');}">

                <button
                class="edit"
              onclick="validerQuantite('${item.id}')">
                OK
                </button>
<br><br>

<label>

<input
type="checkbox"
${item.redescente ? "checked" : ""}
onchange="toggleRedescente('${item.id}')">

🔽 Redescente

</label>
            </div>

            <div class="actions">

                <button
                class="edit"
                onclick="editArticle('${item.id}')">
                Modifier
                </button>

                <button
                class="delete"
               onclick="deleteArticle('${item.id}')">
                Supprimer
                </button>

            </div>

        </div>

        `;

    });

}

document.getElementById("cards")
.innerHTML = html;

}
function toggleRedescente(id){

    const article =
    data[currentTab].find(
        a => String(a.id) === String(id)
    );

    if(!article) return;

    article.redescente =
    !article.redescente;

    save();

    render();

}
function validerQuantite(id){

    const input =
    document.getElementById(
        "qty_" + id
    );

    const article =
    data[currentTab].find(
        a => String(a.id) === String(id)
    );

    if(!article) return;

    article.quantite =
    input.value === ""
    ? 0
    : parseInt(input.value) || 0;

    save();

    render();

    setTimeout(() => {

        const recherche =
        document.getElementById("search");

        recherche.value = "";
        recherche.focus();

    }, 50);

}
function addArticle(){

if(currentTab === "resume"){

    alert(
    "Choisissez une catégorie avant d'ajouter un article."
    );

    return;

}

const code =
prompt("Code article");

if(code === null) return;

const article =
prompt("Nom article");

if(!article) return;

data[currentTab].push({

    id: crypto.randomUUID(),

    code: code,

    article: article,

    quantite: 0,

    coche: false,

    redescente: false

});

save();
render();

}

function editArticle(id){

    const item =
    data[currentTab].find(
        a => String(a.id) === String(id)
    );

    if(!item) return;

    item.code =
    prompt(
        "Code",
        item.code
    ) ?? item.code;

    item.article =
    prompt(
        "Article",
        item.article
    ) ?? item.article;

    save();

    render();

}

function deleteArticle(id){

    data[currentTab] =
    data[currentTab].filter(
        item => item.id !== id
    );

    save();

    render();

}

function resetStock(){

if(!confirm(
"Remettre toutes les quantités à zéro ?"
)) return;

Object.keys(data)
.forEach(cat=>{

data[cat]
.forEach(item=>{

item.quantite = 0;

});

});

save();
render();

}

function exportExcel(){

const wb =
XLSX.utils.book_new();

function addSheet(
nom,
donnees
){

const ws =
XLSX.utils.json_to_sheet(
donnees
);

XLSX.utils.book_append_sheet(
wb,
ws,
nom
);

}

addSheet(
"DEVANT BAR",
data.devant
);

addSheet(
"ARRIERE BAR CHAMPAGNE",
data.champagne
);

addSheet(
"ARRIERE BAR ALCOOL",
data.alcool
);

const maintenant = new Date();

const fichier =
"remontee-de-cave-" +
maintenant.getFullYear() + "-" +
String(maintenant.getMonth() + 1).padStart(2,"0") + "-" +
String(maintenant.getDate()).padStart(2,"0") + "-" +
String(maintenant.getHours()).padStart(2,"0") + "h" +
String(maintenant.getMinutes()).padStart(2,"0") +
".xlsx";

XLSX.writeFile(
    wb,
    fichier
);

}

function importExcel(event){

    const file = event.target.files[0];

    if(!file) return;

    const reader = new FileReader();

    reader.onload = function(e){

        const workbook =
        XLSX.read(
            e.target.result,
            {type:"array"}
        );

        let imported = {
            devant: [],
            champagne: [],
            alcool: []
        };

        function lireFeuille(
            nomFeuille,
            destination
        ){

            const sheet =
            workbook.Sheets[nomFeuille];

            if(!sheet) return;

            const rows =
            XLSX.utils.sheet_to_json(sheet);

            rows.forEach(row => {

                destination.push({

                    id:
                    crypto.randomUUID(),

                    code:
                    row.code ||
                    row.CODE ||
                    row.Code ||
                    "",

                    article:
                    row.article ||
                    row.ARTICLE ||
                    row.Article ||
                    "",

                    quantite:
                    Number(
                        row.quantite ||
                        row.QUANTITE ||
                        row.Quantite ||
                        0
                    ),

                    coche:false,
redescente:false
                });

            });

        }

        lireFeuille(
            "DEVANT BAR",
            imported.devant
        );

        lireFeuille(
            "ARRIERE BAR CHAMPAGNE",
            imported.champagne
        );

        lireFeuille(
            "ARRIERE BAR ALCOOL",
            imported.alcool
        );

        data = imported;

        save();

        render();

        alert(
            "DEVANT BAR : " + imported.devant.length +
            "\nCHAMPAGNE : " + imported.champagne.length +
            "\nALCOOL : " + imported.alcool.length
        );

    };

    reader.readAsArrayBuffer(file);

}
chargerStockCentral();
function validerRemontee(){

    const articles = [

        ...data.devant,
        ...data.champagne,
        ...data.alcool

    ].filter(a =>
        Number(a.quantite) > 0
    );

    if(articles.length === 0){

        alert(
            "Aucune quantité à valider"
        );

        return;

    }

    if(
        !confirm(
            "Valider la remontée de cave ?"
        )
    ){
        return;
    }

    const mouvements =
    JSON.parse(
        localStorage.getItem(
            "remonteeHDLP"
        )
    ) || [];

const dateChoisie =
document.getElementById(
    "dateRemontee"
)?.value;

const dateMouvement =
dateChoisie
? new Date(dateChoisie).toISOString()
: new Date().toISOString();

["devant","champagne","alcool"]
.forEach(categorie => {

    data[categorie]
    .filter(a => Number(a.quantite) > 0)
    .forEach(article => {

        mouvements.push({

            date: dateMouvement,

            code: article.code,

            article: article.article,

            quantite: article.quantite,

            origine: categorie,

            type:
            article.redescente
            ? "REDESCENTE"
            : "REMONTEE"

        });

    });

});
localStorage.setItem(
    "remonteeHDLP",
    JSON.stringify(mouvements)
);

// Remise à zéro des quantités
Object.keys(data).forEach(cat => {

    data[cat].forEach(article => {

        article.quantite = 0;
        article.coche = false;
article.redescente = false;
    });

});

save();

chargerStockCentral();

alert(
    "Remontée enregistrée ✅\n\nLes quantités ont été remises à zéro."
);
    }
function getArticleCentral(code){

    let resultat = null;

    Object.keys(stockCentral).forEach(categorie=>{

        stockCentral[categorie].forEach(article=>{

            if(
                String(article.code)
                ===
                String(code)
            ){

                resultat = article;

            }

        });

    });

    return resultat;

}

// --- Synchronisation automatique Supabase (même principe que ma-liste-courses) ---
const SYNC_URL = "https://ruliocancqpgrxmwxmzx.supabase.co";
const SYNC_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1bGlvY2FuY3FwZ3J4bXd4bXp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMxMDA4NjQsImV4cCI6MjEwODY3Njg2NH0.Yx68tyvaU1fLXhtN4Wfp-B8pMOktp7w8tE6v7Pn22do";
let syncCode = localStorage.getItem("caveSyncCode") || "";
let syncRowId = "";
let syncTimer = null;
let syncDernierEnvoi = "";
let syncEnCours = false;
let syncIntervalle = null;

function statutSync(texte){
    const el = document.getElementById("syncStatus");
    if(el) el.textContent = texte;
    const btn = document.getElementById("syncBtn");
    if(btn) btn.textContent = syncCode ? "🔄 Synchronisation activée" : "🔄 Synchronisation";
}

async function calculerSyncRowId(code){
    try{
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("cave:" + code));
        const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2,"0")).join("");
        return "cave_" + hex.slice(0,40);
    }catch(e){
        let h = 0;
        for(const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
        return "cave_" + h.toString(16);
    }
}

function entetesSync(extra){
    return Object.assign({
        "apikey": SYNC_KEY,
        "Authorization": "Bearer " + SYNC_KEY,
        "Content-Type": "application/json"
    }, extra || {});
}

async function lireSyncDistant(){
    const res = await fetch(
        SYNC_URL + "/rest/v1/stockcentral_sync?id=eq." + encodeURIComponent(syncRowId) + "&select=payload,updated_at",
        { headers: entetesSync() }
    );
    if(!res.ok) throw new Error("lecture " + res.status);
    const rows = await res.json();
    return rows.length ? rows[0] : null;
}

async function pousserSync(){
    if(!syncCode || !syncRowId || syncEnCours) return;
    const payload = JSON.stringify({ data: data, device: navigator.userAgent.slice(0,60) });
    if(payload === syncDernierEnvoi) return;
    syncEnCours = true;
    try{
        const res = await fetch(SYNC_URL + "/rest/v1/stockcentral_sync", {
            method: "POST",
            headers: entetesSync({ "Prefer": "resolution=merge-duplicates" }),
            body: JSON.stringify({ id: syncRowId, payload: payload, updated_at: new Date().toISOString() })
        });
        if(!res.ok) throw new Error("envoi " + res.status);
        syncDernierEnvoi = payload;
        statutSync("✅ Synchronisé");
    }catch(e){
        statutSync("⚠️ Hors ligne, nouvel essai auto");
    }finally{
        syncEnCours = false;
    }
}

function planifierSync(){
    if(!syncCode) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pousserSync, 700);
}

async function tirerSync(){
    if(!syncCode || !syncRowId || syncEnCours) return;
    // Ne pas écraser une quantité en cours de saisie
    if(document.activeElement && document.activeElement.classList &&
       document.activeElement.classList.contains("qtyInput")) return;
    try{
        const distant = await lireSyncDistant();
        if(!distant || !distant.payload) return;
        if(distant.payload === syncDernierEnvoi) return;
        const recu = JSON.parse(distant.payload);
        if(!recu.data) return;
        if(JSON.stringify(recu.data) === JSON.stringify(data)) {
            syncDernierEnvoi = distant.payload;
            return;
        }
        data = recu.data;
        localStorage.setItem("caveData", JSON.stringify(data));
        syncDernierEnvoi = distant.payload;
        render();
        statutSync("✅ Synchronisé");
    }catch(e){
        statutSync("⚠️ Hors ligne, nouvel essai auto");
    }
}

async function configurerSync(){
    if(syncCode){
        if(confirm("Synchronisation activée sur cet appareil. La désactiver ici ? (les données restent)")){
            syncCode = "";
            syncRowId = "";
            localStorage.removeItem("caveSyncCode");
            statutSync("Synchronisation désactivée");
        }
        return;
    }
    const code = prompt("Choisis un code de synchronisation (6 caractères minimum), le même sur chaque appareil. Active d'abord l'appareil qui contient les bonnes données.");
    if(!code) return;
    if(code.trim().length < 6){ alert("Code trop court : 6 caractères minimum."); return; }
    syncCode = code.trim();
    syncRowId = await calculerSyncRowId(syncCode);
    try{
        const distant = await lireSyncDistant();
        if(distant && distant.payload){
            if(!confirm("Des données synchronisées existent déjà avec ce code. Remplacer les données de cet appareil par celles synchronisées ?")){
                syncCode = ""; syncRowId = "";
                return;
            }
            const recu = JSON.parse(distant.payload);
            if(recu.data){
                data = recu.data;
                localStorage.setItem("caveData", JSON.stringify(data));
                syncDernierEnvoi = distant.payload;
                render();
            }
        }
        localStorage.setItem("caveSyncCode", syncCode);
        statutSync("✅ Synchronisé");
        if(!syncIntervalle) syncIntervalle = setInterval(tirerSync, 4000);
        if(!distant) pousserSync();
    }catch(e){
        alert("Impossible de joindre Supabase, vérifie la connexion puis réessaie.");
        syncCode = ""; syncRowId = "";
    }
}

(async function initSync(){
    if(!syncCode){ statutSync(""); return; }
    syncRowId = await calculerSyncRowId(syncCode);
    statutSync("🔄 Synchronisation…");
    tirerSync();
    syncIntervalle = setInterval(tirerSync, 4000);
    document.addEventListener("visibilitychange", () => { if(!document.hidden) tirerSync(); });
    window.addEventListener("online", tirerSync);
})();
