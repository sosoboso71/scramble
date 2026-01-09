 // ----------------------------
// CONECTARE LA INDOFINITY
// ----------------------------
const socket = new WebSocket("ws://localhost:62024");

socket.onopen = () => {
    console.log("Conectat la IndoFinity WebSocket!");
};

socket.onmessage = (event) => {
    const packet = JSON.parse(event.data);

    if (packet.event === "chat") {

        const user =
            packet.data.nickname ||
            packet.data.uniqueId ||
            packet.data.displayName ||
            packet.data.username ||
            "necunoscut";

        const message = packet.data.comment || "";

        handleChat(user, message);
    }
};

// ----------------------------
// ELEMENTE DIN HTML
// ----------------------------
const lettersContainer = document.getElementById("letters-container");
const timerEl = document.getElementById("timer");
const infoPanel = document.getElementById("info-panel");

// ----------------------------
// LOGICA JOCULUI SCRAMBLE
// ----------------------------
let currentWord = "";
let timeLeft = 90;
let roundActive = false;

let scores = {};
let combo = {};

const words = [
    "abrupt","absorb","acord","curat","adanc","adesea","admir","adnotare",
    "aerian","afirma","agitat","ajunge","albina","alergi","alinia","alunec",
    "amabil","amarui","imbarcat","amenajat","amestec","amplu","ancora","andrea",
    "ancora","anotimp","ansamblu","antena","antidot","aparat","apetit","aplica",
    "aprig","arbore","arcade","argint","armura","aromat","arsura","ascuns",
    "asprime","astazi","astral","atacat","atinge","atomic","atrage","august",
    "aurora","avansat","avertizat","avion","baiat","balans","balena","balon",
    "banca","bandaj","barbat","bariera","baston","batran","becuri","benefic",
    "bereta","beriliu","bifurcat","bilant","biscuit","blamat","blanda","blazon",
    "blocaj","bobina","bolnav","bordaj","borcan","branza","bretele","breton",
    "bricheta","brutal","bucata","bufnita","bumbac","cactus","cadere","cafea",
    "calator","caldura","calibru","calmari","cameleon","camera","campus","canapea",
    "capitol","caprior","captura","caramel","carbune","cariera","carte","cartof",
    "cascade","castel","cautare","cavaler","ceasornic","cedare","celula","cenusa",
    "cerber","cerebel","cerinta","cerneala","cervix","cheag","cheie","chemare",
    "chinuit","chitara","ciclon","cifra","ciment","cinste","ciorap","ciuperca",
    "civil","clarinet","claxon","client","climat","clipocit","clocot","cobor",
    "cocor","codasa","colectat","colier","colina","cometa","complet","conac",
    "confort","conserva","contur","copac","coral","coridor","cornet","corola",
    "coroana","costum","cotropit","covrig","craniu","creion","crepuscul","crestin",
    "cristal","croseta","cruce","crunta","cucuta","scufundat","culmea","cultura",
    "curaj","curcubeu","curent","cutremur","dantela","datorie","debarcat","degetar",
    "delicat","demn","dentar","depozit","deriva","desen","destin","detaliu",
    "dezvolt","dialog","diamant","dilata","dinamic","dioxid","discret","distins",
    "divers","divin","docent","dogma","dolofan","domnita","dormit","dovada",
    "dragut","dreptunghi","dulceata","durabil","dusman","ecou","editie","efectiv",
    "elegant","element","elevat","elice","elixir","elogiu","emblema","emisie",
    "emotiv","energie","enigma","epica","epilog","episod","eroic","esenta",
    "etajera","eteric","evantai","evident","exces","exemplu","exotic","expres",
    "fabricat","fagure","falnic","fantoma","farfurie","fascinat","fazan","felinar",
    "fenomen","fericit","ferment","fierbinte","figura","filtru","final","firicel",
    "flacara","fluture","focar","foietaj","folclor","fonetic","foraj","forta",
    "fragil","franghie","fruct","fulger","galben","gandac","garoafa","gazeta",
    "geanta","geometrie","gerbera","ghicitoare","ghinda","ghiveci","glazura","globuri",
    "glorie","golfuri","gospodar","grafit","gratie","gravitatie","greutate","grinda",
    "grupaj","gustos","habarnist","halogen","hamster","harfa","harnic","hidrata",
    "holograma","hormon","hotel","hublou","ideal","identic","igiena","iluzie",
    "imagine","imbinare","imparti","impuls","inaltime","incapere","incinta","incredere",
    "indiciu","inelar","inflama","inghetat","inginer","inima","insecta","instinct",
    "intuneric","inventiv","ionizare","irisuri","izvor","jocuri","jucarie","judecat",
    "lacrima","lampa","lanterna","lapte","largime","latenta","lavanda","legenda",
    "lemn","lentila","leopard","lichid","limbaj","liniste","liric","literar",
    "livrare","locuinta","logica","lumina","magazin","magnet","majoret","maleta",
    "mandrie","manuscris","maraton","marcaj","masina","masiv","matrice","medalie",
    "melodie","menta","meridian","metafora","metoda","miere","mijloc","mineral",
    "minte","miracol","mister","mobil","modelaj","moderat","mofturi","moneda",
    "monument","marocan","motiv","muguri","multime","muschi","muzical","natura",
    "naveta","neon","nepot","nervos","nivel","noptiera","noroc","nostalgie",
    "nuvela","obiect","obligat","observa","ocazie","octombrie","oglinda","omleta",
    "ondula","opera","optiune","orbita","organ","orizont","ornament","oscilant",
    "otelar","pachet","pagina","paleta","panou","papagal","parfum","parola",
    "pasare","patrat","pavilion","peisaj","pelerin","pestera","petala","pianist",
    "picior","pictura","pinguin","pirat","pisica","placuta","planeta","plastic",
    "platina","ploaie","pluton","poarta","poezie","polen","pomana","pontaj",
    "portret","postura","potriv","pragmatic","precis","prefer","premisa","preot",
    "presiune","primavara","prisma","proces","produs","profunzime","program","proiect",
    "propulsat","proteina","psihic","public","pufos","pulbere","punctaj","puzzle",
    "radacina","rafinat","ramura","rapida","rasarit","rational","realism","regres",
    "redus","reflectat","regal","regula","relativ","remediu","renume","repede",
    "reptila","rezerva","rezolva","rigid","ritmic","robotic","rochie","rotund",
    "rubin","rugina","sacadat","salata","salvare","sambata","sapun","saritura",
    "satelit","scafandru","scena","schema","scorpion","scrisoare","scutec","securizat",
    "sedativ","segment","semafor","senin","sensibil","serios","serpuit","setos",
    "sfera","sigur","silaba","silicon","simplu","sistem","situa","skate",
    "slabiciune","soare","soldat","solutie","somn","sonerie","soparla","soricel",
    "spectru","spirala","sportiv","stabil","stalp","stanga","statuie","steag",
    "stelar","stilou","stomac","stralucit","struguri","studios","subtil","suflet",
    "suport","surpriza","suspans","tabel","tactil","talent","tambur","tandru",
    "targa","tastatura","teanc","teatru","tehnic","telefon","temerar","temperat",
    "teren","teribil","textura","tigru","timbru","tipar","titlu","tocilar",
    "tonomat","topaz","tornada","tractor","trandafir","trapez","traseu","trenuri",
    "trestie","tricou","trident","trilogie","tristete","trofeu","trompeta","tropical",
    "turbina","turcoaz","turnir","umbra","umiditate","uniform","unison","unitate",
    "univers","ursulet","uzina","vacanta","valiza","vapor","varfuri","vatrai",
    "vedere","vegetal","vehicul","velier","veninos","verdict","veriga","versuri",
    "vertical","vibrant","victorie","vidra","vifor","vigoare","vitrina","vizita",
    "volum","vortex","vulcan","zambet","zebra","zefir","zenit","zigzag",
    "zmeura","zodiac","zona","zorit","zgomot","zelos","zambile","zvon",
    "pisica","casa","masa","telefon","calculator","muzica","soare","luna",
    "dragon","energie","galaxie","robot","neon","pixel","internet","gaming",
    "stream","tiktok","live","overlay","combo","victorie","programare","cod",
    "server","client","websocket","backend","frontend","electric","magie",
    "vortex","laser","cristal","ninja","samurai","pantera","vulcan","furtuna",
    "ocean","jungla","mister","fantoma","stea","univers","foc","apa","pamant",
    "aer","viteza","putere","lumina","umbra","portal","armura","sabie","scut",
    "energie","motor","masina","camion","avion","racheta","naveta","robotica",
    "circuit","baterie","senzor","camera","microfon","casti","monitor","tastatura",
    "mouse","birou","scaun","canapea","dulap","frigider","aragaz","cuptor",
    "televizor","radio","antena","internet","router","cablu","satelit","planeta",
    "cometa","meteor","galaxie","univers","cosmos","astronaut","naveta","orbita",
    "gravitate","materie","atom","molecula","oxigen","hidrogen","carbon","aur",
    "argint","cupru","fier","otel","lemn","piatra","nisip","pamant","iarba",
    "frunza","copac","padure","munte","deal","campie","desert","insula","plaja",
    "val","furtuna","tunet","fulger","curcubeu","nori","cer","apus","rasarit",
    "noapte","zi","ceas","timp","secunda","minut","ora","calendar","an","luna",
    "saptamana","ziua","joc","nivel","misiune","quest","erou","inamic","boss",
    "loot","armura","sabie","arc","saget","scut","potiune","magie","vraja",
    "portal","cristal","templu","castel","fortareata","sat","oras","regat",
    "imperiu","soldat","general","rege","regina","print","printesa","cavaler",
    "dragon","phoenix","grifon","hidra","sirena","zombi","vampir","varcolac",
    "fantoma","spirit","demon","inger","robot","android","cyborg","drone",
    "laser","plasma","energie","reactor","motor","turbina","propulsie","viteza",
    "putere","forta","impact","explozie","flacara","gheata","fulger","vortex",
    "tunel","labirint","harta","busola","lanterna","baterie","radio","semnal",
    "cod","parola","sistem","program","aplicatie","server","cloud","date",
    "fisier","folder","document","text","imagine","video","audio","muzica",
    "ritm","beat","melodie","vers","refren","voce","instrument","chitara",
    "pian","tobe","vioara","trompeta","saxofon","microfon","studio","mixaj",
    "editare","render","export","upload","download","stream","live","camera",
    "lumina","reflector","scena","decor","fundal","animatie","efect","neon"
];
const neonColors = [
    "#00eaff", "#ff00f7", "#00ff6a",
    "#ffea00", "#ff006e", "#7b2ff7",
    "#00f5d4", "#ff5400", "#9d4edd",
    "#ff1493", "#39ff14", "#1e90ff",
    "#ff4500", "#9400d3", "#00ffff"
];

function randomNeonColor() {
    return neonColors[Math.floor(Math.random() * neonColors.length)];
}

function scramble(word) {
    return word.split("").sort(() => Math.random() - 0.5).join("");
}

function renderScrambledWord(scrambled) {
    lettersContainer.innerHTML = "";

    scrambled.split("").forEach(letter => {
        const box = document.createElement("div");
        box.classList.add("letter-box");

        const color = randomNeonColor();
        box.style.background = color;
        box.style.boxShadow = `0 0 20px ${color}, 0 0 40px ${color}`;

        box.textContent = letter.toUpperCase();
        lettersContainer.appendChild(box);
    });
}

// ----------------------------
// PANOU MIC SUB CASETE
// ----------------------------
function showInfo(text) {
    infoPanel.textContent = text;
    infoPanel.style.opacity = 1;

    setTimeout(() => {
        infoPanel.style.opacity = 0;
    }, 3000);
}

// ----------------------------
// REPLICI FUNNY RANDOM
// ----------------------------
const funnyLines = [
    "🔥 {user} a spart codul! +{points}p",
    "⚡ {user} a dat cuvântul de pământ! +{points}p",
    "😎 {user} a venit cu dicționarul! +{points}p",
    "🚀 {user} a zburat direct la răspuns! +{points}p",
    "💥 {user} a detonat cuvântul! +{points}p",
    "🧠 {user} are creier turbo! +{points}p",
    "👑 {user} e rege la Scramble! +{points}p"
];

// ----------------------------
// PORNIRE RUNDĂ
// ----------------------------
function startRound() {
    currentWord = words[Math.floor(Math.random() * words.length)];
    const scrambled = scramble(currentWord);
    timeLeft = 90;
    roundActive = true;

    renderScrambledWord(scrambled);

    timerEl.textContent = "⏳ " + timeLeft + "s";

    console.log("Rundă nouă – cuvânt:", currentWord);

    let timer = setInterval(() => {
        if (!roundActive) {
            clearInterval(timer);
            return;
        }

        timeLeft--;
        timerEl.textContent = "⏳ " + timeLeft + "s";

        if (timeLeft <= 0) {
            roundActive = false;
            clearInterval(timer);

            showInfo("⏳ Timp expirat!");

            setTimeout(startRound, 2000);
        }
    }, 1000);
}

// ----------------------------
// CHAT HANDLER
// ----------------------------
function handleChat(user, msg) {
    msg = msg.toLowerCase();

    // COMENZI
    if (msg === ".top") {
        const top = Object.entries(scores)
            .sort((a,b) => b[1] - a[1])
            .slice(0, 5)
            .map(([u,s]) => `${u}: ${s}p`)
            .join(" | ");

        showInfo("Top Zilnic: " + (top || "nimeni"));
        return;
    }

    if (msg === ".global") {
        const global = Object.entries(scores)
            .sort((a,b) => b[1] - a[1])
            .slice(0, 5)
            .map(([u,s]) => `${u}: ${s}p`)
            .join(" | ");

        showInfo("Top Global: " + (global || "nimeni"));
        return;
    }

    if (msg === ".score") {
        const userScore = scores[user] || 0;
        showInfo(`${user}: ${userScore} puncte`);
        return;
    }

    // RĂSPUNS LA CUVÂNT
    if (!roundActive) return;

    if (msg === "#" + currentWord.toLowerCase()) {

        if (!scores[user]) scores[user] = 0;
        if (!combo[user]) combo[user] = 0;

        combo[user]++;

        let bonus = 0;
        if (combo[user] >= 3) bonus = 5;
        if (combo[user] >= 5) bonus = 10;
        if (combo[user] >= 10) bonus = 25;

        let total = 10 + bonus;
        scores[user] += total;

        console.log(`Corect: ${user} | cuvânt: ${currentWord} | combo: ${combo[user]} | +${total}p`);

        const line = funnyLines[Math.floor(Math.random() * funnyLines.length)]
            .replace("{user}", user)
            .replace("{points}", total);

        showInfo(line);

        roundActive = false;
        setTimeout(startRound, 2000);
    }
}

startRound();