// ==========================================================
// SCRIPT.JS — en-tête + menu (écrits UNE SEULE FOIS, ici) (VERSION COMMENTÉE)
// Pour ajouter une page au menu, ajoute une ligne dans PAGES.
//
// COMMENT LIRE UN FICHIER JAVASCRIPT (à lire une fois) :
// Le JavaScript est le "cerveau" de la page : il fait des choses quand on clique, tape, etc.
//  - // devant une ligne = commentaire (ignoré par l'ordinateur). Les /* ... */ aussi.
//  - const nom = valeur;   -> crée une "boîte" nommée "nom" qui contient une valeur (ne changera pas ensuite).
//  - let nom = valeur;     -> pareil, mais le contenu pourra être modifié plus tard.
//  - [ ... ]               -> une LISTE de valeurs séparées par des virgules.
//  - "texte" ou 'texte'    -> du texte. Avec des accents graves `texte ${variable}` on peut insérer une variable dans le texte.
//  - function nom() { ... } -> une "recette" nommée : les lignes entre { } s'exécutent quand on l'appelle par son nom.
//  - if (condition) { ... } -> "si la condition est vraie, alors fais ça".
//  - ;                      -> termine une instruction (comme un point à la fin d'une phrase).
//  - document               -> représente toute la page web ; on peut la lire et la modifier.
//  - addEventListener("click", recette) -> "quand on clique, exécute cette recette".
// ==========================================================

// Crée la boîte PAGES : une liste de paires [adresse du fichier, nom affiché dans le menu].
const PAGES = [
  // Chaque ligne = une page du menu. Pour en ajouter une : copie une ligne et change les deux textes entre guillemets.
  ["index.html",        "Accueil"],
  ["cejm.html",         "CEJM"],
  ["math.html",         "Math"],
  ["informatique.html", "Informatique"],
  ["culture-g.html",    "Culture G"],
  ["anglais.html",      "Anglais"],
  ["depose.html",       "Déposer un cours"],
// Fin de la liste (le crochet fermant + point-virgule).
];

// Nom de la page actuelle (index.html si l'adresse finit par /).
// Sur GitHub Pages l'adresse peut aussi être /math sans ".html" : on l'ajoute.
// location.pathname = le chemin de l'adresse (ex : /cours/math.html) ; split("/") le coupe à chaque "/" ; pop() garde le dernier morceau (math.html) ;
// decodeURIComponent remet les caractères spéciaux normaux ; "|| "index.html"" signifie "ou, si c'est vide, index.html".
let pageActuelle = decodeURIComponent(location.pathname.split("/").pop()) || "index.html";
// Si le nom n'a pas de point (pas d'extension), on lui ajoute ".html" ; "!" veut dire "n'est PAS", += veut dire "ajoute à la fin".
if (!pageActuelle.includes(".")) pageActuelle += ".html";

// Fabrique le code HTML des liens du menu.
// PAGES.map(...) = "pour chaque paire de la liste, fabrique un morceau de texte" ; ([url, nom]) = on nomme les 2 éléments de la paire ; => = "et renvoie".
const liens = PAGES.map(([url, nom]) =>
  // Un <li> (élément de liste) contenant un lien <a>. ${url} et ${nom} sont remplacés par les valeurs.
  // Si l'adresse est celle de la page actuelle, on ajoute aria-current="page" (c'est ce qui met le lien en gras/coloré) ; sinon on ajoute "" (rien).
  `<li><a href="${url}"${url === pageActuelle ? ' aria-current="page"' : ""}>${nom}</a></li>`
// .join("") colle tous les morceaux les uns à la suite des autres, sans rien entre eux.
).join("");

// Ajoute l'en-tête et le menu tout au début du <body> de la page.
// insertAdjacentHTML("afterbegin", ...) = "insère ce code HTML juste après le début de l'élément".
document.body.insertAdjacentHTML("afterbegin", `
  <header class="site-header">
    <button class="menu-btn" id="menu-btn" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu">☰</button>
    <a class="site-title" href="index.html">Mes cours — BTS SIO</a>
  </header>
  <nav class="menu" id="menu" aria-label="Menu principal">
    <div class="menu-top">
      <strong>Menu</strong>
      <button class="menu-btn" id="menu-close" aria-label="Fermer le menu">✕</button>
    </div>
    <ul>${liens}</ul>
  </nav>
  <div class="overlay" id="overlay"></div>
`);

// Ouverture / fermeture du menu
// document.getElementById("x") = "va chercher dans la page l'élément dont l'id est x" ; on le range dans une boîte pour s'en servir.
const bouton  = document.getElementById("menu-btn"); // le bouton ☰ qui ouvre
const menu    = document.getElementById("menu"); // le panneau du menu
const overlay = document.getElementById("overlay"); // le voile sombre derrière
const fermer  = document.getElementById("menu-close"); // le bouton ✕ qui ferme

// Recette "ouvrirMenu" : s'exécute quand on veut ouvrir le menu.
function ouvrirMenu() {
  menu.classList.add("ouvert"); // ajoute la classe CSS "ouvert" au menu -> il glisse à l'écran
  overlay.classList.add("visible"); // ajoute la classe "visible" au voile -> il apparaît
  bouton.setAttribute("aria-expanded", "true"); // indique aux lecteurs d'écran que le menu est ouvert
  fermer.focus(); // place le curseur clavier sur le bouton ✕
}

// Recette "fermerMenu" : s'exécute quand on veut fermer le menu.
function fermerMenu() {
  menu.classList.remove("ouvert"); // enlève la classe "ouvert" -> le menu se cache
  overlay.classList.remove("visible"); // enlève "visible" -> le voile disparaît
  bouton.setAttribute("aria-expanded", "false"); // indique que le menu est fermé
  bouton.focus(); // remet le curseur clavier sur le bouton ☰
}

bouton.addEventListener("click", ouvrirMenu); // clic sur ☰ -> ouvre le menu
fermer.addEventListener("click", fermerMenu); // clic sur ✕ -> ferme le menu
overlay.addEventListener("click", fermerMenu); // clic sur le voile sombre -> ferme le menu
// Quand une touche est pressée (keydown) : (e) = l'information sur l'évènement.
document.addEventListener("keydown", (e) => {
  // Si la touche est Échap ET que le menu est ouvert (&& = "et"), alors on le ferme.
  if (e.key === "Escape" && menu.classList.contains("ouvert")) fermerMenu();
}); // fin de la recette de la touche