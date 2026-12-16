/* ==========================================================
   CALCULATRICE BINAIRE · + − × ÷ avec le calcul posé
   HTML : section id="cbc" dans math.html — styles : css/outils.css
   Même fonctionnement que le convertisseur : accordéon fermé par défaut,
   ajoute la classe "cvb-open" sur <section id="cbc"> pour l'ouvrir au chargement.
   ========================================================== */

// ---------------------------------------------------------------------------
// MINI-DICTIONNAIRE POUR LIRE CE FICHIER (JavaScript), à garder sous la main :
//  var x = 5;        crée une "boîte" nommée x qui contient 5 (on peut la changer plus tard).
//  x = 6;            met 6 dans la boîte x (on remplace le contenu).
//  x += 1;           ajoute 1 au contenu de x (idem : x -= 1 retire, x *= 2 multiplie, x %= 3 garde le reste de la division).
//  x++               ajoute 1 à x.
//  "texte" / 'texte' du texte ; on colle deux textes (ou un nombre) avec le signe +  ("a"+"b" donne "ab").
//  [ ... ]           une LISTE (ex : ["a","b"]) ; liste[0] = 1er élément, liste.length = nombre d'éléments.
//  { a:1, b:2 }      un OBJET : un petit meuble à tiroirs nommés (a, b) ; on lit un tiroir avec objet.a.
//  function nom(a,b){ ... }   une "recette" nommée "nom" ; a et b sont les ingrédients qu'on lui donne ; return = ce que la recette renvoie.
//  function(){ ... } une recette SANS nom (on la donne directement à quelqu'un qui l'appellera plus tard, par exemple lors d'un clic).
//  if (cond) ...; else ...;   si la condition est vraie on fait la 1re chose, sinon la 2e.
//  cond ? A : B      raccourci : si cond est vraie → A, sinon → B.
//  for (...) / while (...)    une BOUCLE : répète les lignes tant que la condition est vraie.
//  ===  !==  <  >  <=  >=     comparaisons : égal, différent, plus petit, plus grand...
//  &&  ||  !         et, ou, non (inverse).
//  try { ... } catch(e) {}    essaie ; si ça plante, ignore l'erreur au lieu de tout casser.
//  12n               un très grand entier ("BigInt") : le n à la fin le distingue d'un nombre normal. On peut y faire + - * / % comme d'habitude.
//  /^[01]+$/         une "expression régulière" (regex) : un motif pour tester/chercher du texte.
//  $("id")           ici $ est une petite recette qui trouve l'élément de la page portant cet id (voir plus bas).
//  .innerHTML = ...  remplace le contenu HTML d'un élément ; .textContent = ... remplace son texte ; .value = champ où l'on tape.
//  .addEventListener("click", recette)   quand on clique, lance la recette.
//  .map(...) .filter(...) .forEach(...) .join(...)   outils pour travailler sur les listes (transformer, filtrer, parcourir, coller en un texte).
//  localStorage      petit coffre-fort du navigateur : il garde des données même après avoir fermé la page.
//  (function(){ ... })();   tout le fichier est enfermé dans une recette lancée tout de suite : ça évite de mélanger ses variables avec celles des autres fichiers.
// Chaque ligne de code ci-dessous est précédée d'une explication ; pour modifier quelque chose, repère la ligne dont l'explication correspond, puis change uniquement la valeur concernée.
// Compléments propres à ce fichier :
//  a<<b  a>>b  a&b  a^b    opérations sur les BITS : décaler à gauche, décaler à droite, "et" bit à bit, "ou exclusif" bit à bit.
//  "abc".padStart(5," ")   complète à GAUCHE jusqu'à 5 caractères avec des espaces ; padEnd complète à DROITE ; repeat(n) répète n fois.
//  \n                      dans un texte = retour à la ligne.
// ---------------------------------------------------------------------------

// Début : on ouvre une recette sans nom lancée immédiatement (voir la dernière ligne : })();). Tout le code est dedans.
(function(){
  // root = la section id="cbc" de math.html qui contient toute la calculatrice.
  var root=document.getElementById("cbc");
  // Si cette section n'existe pas sur la page (!root), on arrête tout (return) : rien ne se passe.
  if(!root)return;
  // Raccourci $ : $("nom") = document.getElementById("nom") (trouve l'élément portant cet id).
  var $=function(id){return document.getElementById(id)};

  /* ---------- Accordéon ---------- */
  // tog = le bouton-titre qui ouvre/ferme ; body = la zone qui se déplie ; sub = la phrase sous le titre.
  var tog=$("cbc-toggle"),body=$("cbc-body"),sub=root.querySelector(".cvb-acc-sub");
  // SUB = début de la phrase sous le titre (modifie ce texte pour changer la phrase).
  var SUB="Addition, soustraction, multiplication et division en binaire, avec le calcul posé. ";
  // Recette setOpen(o) : ouvre (o vrai) ou ferme (o faux) l'outil.
  function setOpen(o){
    // Ajoute ou enlève la classe cvb-open (le CSS déplie ou replie) et met à jour aria-expanded pour les lecteurs d'écran.
    root.classList.toggle("cvb-open",o);tog.setAttribute("aria-expanded",String(o));
    // Si ouvert : on enlève l'attribut inert (zone utilisable) ; sinon on le remet.
    if(o)body.removeAttribute("inert");else body.setAttribute("inert","");
    // Met à jour la phrase : SUB + « Clique pour fermer. » (ouvert) ou « Clique pour ouvrir. » (fermé).
    sub.textContent=SUB+(o?"Clique pour fermer.":"Clique pour ouvrir.");
  // Fin de setOpen.
  }
  // Au clic sur le bouton-titre : on appelle setOpen avec le contraire de l'état actuel.
  tog.addEventListener("click",function(){setOpen(!root.classList.contains("cvb-open"));});
  // Au chargement : on applique l'état de départ (fermé, sauf si la classe cvb-open est déjà dans math.html).
  setOpen(root.classList.contains("cvb-open"));

  /* ---------- Éléments ---------- */
  // Récupère : inA et inB = les champs des nombres A et B ; err = zone d'erreur ; out = zone du résultat ; steps = zone du calcul posé ; bitsEl = zone des cases de bits.
  var inA=$("cbc-a"),inB=$("cbc-b"),err=$("cbc-err"),out=$("cbc-result"),steps=$("cbc-steps"),bitsEl=$("cbc-bits");
  // opBtns = la liste des 4 boutons d'opération (+ − × ÷).
  var opBtns=root.querySelectorAll(".cbc-ops button");
  // SYM : pour chaque opération (clé), le symbole à AFFICHER (valeur) : - s'affiche −, * s'affiche ×, / s'affiche ÷.
  var SYM={"+":"+","-":"−","*":"×","/":"÷"};
  // NOM : pour chaque opération, son nom en français.
  var NOM={"+":"Addition","-":"Soustraction","*":"Multiplication","/":"Division"};
  // MAXBITS = nombre maximum de bits autorisés par nombre (64). Change ce nombre pour autoriser plus ou moins.
  var MAXBITS=64;
  // op = opération choisie (+ au départ) ; cur = calcul en cours (rien au départ).
  var op="+",cur=null;
  // KEY = nom de la case du coffre-fort du navigateur où l'historique est sauvegardé.
  var KEY="cbc-historique-v1";

  /* ---------- Outils ---------- */
  // bin(v) = écrit le nombre v en binaire (base 2).
  function bin(v){return v.toString(2);}
  // hex(v) = écrit le nombre v en hexadécimal (base 16), en majuscules.
  function hex(v){return v.toString(16).toUpperCase();}
  // grp(s) = sépare les chiffres du texte s par paquets de 4 depuis la droite (un espace entre les paquets) grâce à une regex.
  function grp(s){return s.replace(/\B(?=(\d{4})+(?!\d))/g," ");}   /* paquets de 4 bits depuis la droite */
  // nbits(v,n) = v en binaire complété par des 0 à gauche pour faire n bits, groupé par 4.
  function nbits(v,n){return grp(v.toString(2).padStart(n,"0"));}
  // sgn(v) = renvoie le signe moins « − » si v est négatif, sinon rien.
  function sgn(v){return v<0n?"−":"";}
  // n10(v) = écrit v en décimal avec un vrai signe moins devant si besoin.
  function n10(v){return sgn(v)+abs(v);}                              /* nombre avec un vrai signe moins */
  // abs(v) = valeur absolue : si v est négatif on renvoie -v, sinon v.
  function abs(v){return v<0n?-v:v;}
  // bitAt(s,i) = le bit numéro i (0 = tout à droite) du texte binaire s, ou 0 s'il n'existe pas (le + devant s[k] le transforme en nombre).
  function bitAt(s,i){var k=s.length-1-i;return k>=0?+s[k]:0;}         /* bit de rang i (0 = à droite) */
  // cols(s,W) = prépare s pour l'affichage en colonnes : complète à gauche avec des espaces pour faire W caractères, puis met un espace entre chaque chiffre.
  function cols(s,W){return s.padStart(W," ").split("").join(" ");}    /* un chiffre par colonne */
  // row(label,s,W,note) = fabrique une ligne du calcul posé : l'étiquette (sur 12 caractères), les chiffres en colonnes, et une note éventuelle à droite.
  function row(label,s,W,note){return label.padEnd(12)+cols(s,W)+(note?"   "+note:"");}
  // line(W) = fabrique le trait horizontal « ───── » sous un calcul posé (12 espaces puis des tirets).
  function line(W){return " ".repeat(12)+"─".repeat(2*W-1);}
  // d10(v) = entoure v d'une balise <span> de la classe cvb-dec (couleur bleue = décimal).
  function d10(v){return '<span class="cvb-dec">'+v+'</span>';}
  // b2(s) = entoure s d'une balise <span> de la classe cvb-bin (couleur verte = binaire).
  function b2(s){return '<span class="cvb-bin">'+s+'</span>';}

  /* Lecture d'un nombre binaire tapé par l'élève */
  // parse(raw) = lit le texte tapé dans un champ et renvoie le nombre, ou une erreur, ou « vide ».
  function parse(raw){
    // v = texte nettoyé : on enlève les espaces et tirets bas, et un préfixe 0b éventuel.
    var v=raw.replace(/[\s_]/g,"").replace(/^0b/i,"");
    // Si rien n'est tapé : on renvoie { empty:true }.
    if(v==="")return {empty:true};
    // Si le texte contient autre chose que des 0 et des 1 : on renvoie un message d'erreur (modifiable).
    if(!/^[01]+$/.test(v))return {error:"Un nombre binaire ne contient que des 0 et des 1 (pas de virgule ici)."};
    // s = v sans les zéros inutiles au début (on garde au moins un chiffre).
    var s=v.replace(/^0+(?=.)/,"");
    // Si s dépasse MAXBITS bits : erreur « Maximum 64 bits par nombre ».
    if(s.length>MAXBITS)return {error:"Maximum "+MAXBITS+" bits par nombre."};
    // Sinon on renvoie un objet : s = le texte binaire propre, v = sa valeur exacte (BigInt).
    return {s:s,v:BigInt("0b"+s)};
  // Fin de parse.
  }

  /* Petit rappel sous chaque champ : la valeur en décimal et en hexa */
  // hint(el,r) = écrit sous un champ la valeur lue, en décimal et en hexa.
  function hint(el,r){
    // Si rien de valide (vide ou erreur) : on met une espace insécable (&nbsp;) pour garder la hauteur, et on s'arrête.
    if(!r||r.empty||r.error){el.innerHTML="&nbsp;";return;}
    // Sinon on écrit « = valeur en décimal · 0x valeur en hexa » (le décimal en bleu, l'hexa en orange).
    el.innerHTML="= "+d10(r.v)+" en décimal · "+'<span class="cvb-hex">0x'+hex(r.v)+"</span>";
  // Fin de hint.
  }

  /* ---------- Calcul ---------- */
  // compute(a,b,o) = fait le calcul de a et b avec l'opération o ; renvoie le résultat r (et le reste pour une division).
  function compute(a,b,o){
    // Addition : r = a + b.
    if(o==="+")return {r:a.v+b.v};
    // Soustraction : r = a − b.
    if(o==="-")return {r:a.v-b.v};
    // Multiplication : r = a × b.
    if(o==="*")return {r:a.v*b.v};
    // Division : si b vaut 0, erreur « Division par 0 impossible. ».
    if(b.v===0n)return {error:"Division par 0 impossible."};
    // Division : r = quotient (a÷b entier) et rem = reste (a % b).
    return {r:a.v/b.v,rem:a.v%b.v};
  // Fin de compute.
  }

  // update() = appelée à chaque modification : relit A et B, recalcule et redessine.
  function update(){
    // a et b = les nombres lus dans les deux champs.
    var a=parse(inA.value),b=parse(inB.value);
    // Affiche sous chaque champ le rappel décimal/hexa.
    hint($("cbc-a-eq"),a);hint($("cbc-b-eq"),b);
    // On oublie le calcul précédent (cur = rien).
    cur=null;
    // e = message d'erreur : celui de A s'il y en a un, sinon celui de B, sinon vide (|| = « ou »).
    var e=(a.error?"Nombre A : "+a.error:"")||(b.error?"Nombre B : "+b.error:"");
    // S'il n'y a pas d'erreur et que les deux champs sont remplis :
    if(!e&&!a.empty&&!b.empty){
      // c = résultat du calcul.
      var c=compute(a,b,op);
      // Si le calcul est impossible (division par 0) : e = son erreur ; sinon cur = le calcul complet (a, b, op, résultat, reste).
      if(c.error)e=c.error;else cur={a:a,b:b,op:op,r:c.r,rem:c.rem};
    // Fin du « si ».
    }
    // Affiche le message d'erreur (vide s'il n'y en a pas).
    err.textContent=e;
    // Redessine le résultat et le calcul posé.
    render();
  // Fin de update.
  }

  /* ---------- Affichage du résultat ---------- */
  // render() = dessine le résultat, les cases de bits et le calcul posé.
  function render(){
    // S'il n'y a pas de calcul en cours :
    if(!cur){
      // On affiche « Entre deux nombres binaires pour voir le résultat. ».
      out.innerHTML='<p class="cvb-muted">Entre deux nombres binaires pour voir le résultat.</p>';
      // On vide les cases de bits.
      bitsEl.innerHTML="";
      // On affiche « Le détail du calcul s'affichera ici. » (le \' est une apostrophe dans un texte entre apostrophes).
      steps.innerHTML='<h3>Calcul posé</h3><p class="cvb-muted">Le détail du calcul s\'affichera ici.</p>';
      // On s'arrête là (return).
      return;
    // Fin du « si ».
    }
    // r = résultat ; isDiv = vrai si l'opération est une division.
    var r=cur.r,isDiv=cur.op==="/";
    // h = HTML du titre du résultat : « Résultat (ou Quotient) de A opération B ».
    var h='<div class="cbc-res-title">'+(isDiv?"Quotient":"Résultat")+' de '+b2(grp(cur.a.s))+" "+SYM[cur.op]+" "+b2(grp(cur.b.s))+'</div>';
    // On ajoute le début de la grille du résultat, avec la ligne suivante :
    h+='<div class="cbc-res-grid">'
      // … ligne « Binaire » : le résultat en binaire (avec signe, groupé par 4).
      +'<span class="cvb-label cvb-bin">Binaire</span><output class="cvb-bin">'+sgn(r)+grp(bin(abs(r)))+'</output>'
      // … ligne « Décimal » : le résultat en décimal.
      +'<span class="cvb-label cvb-dec">Décimal</span><output class="cvb-dec">'+sgn(r)+abs(r)+'</output>'
      // … ligne « Hexa » : le résultat en hexadécimal (précédé de 0x).
      +'<span class="cvb-label cvb-hex">Hexa</span><output class="cvb-hex">'+sgn(r)+"0x"+hex(abs(r))+'</output>';
    // Si c'est une division, on ajoute la ligne « Reste » (binaire et décimal).
    if(isDiv)h+='<span class="cvb-label">Reste</span><output>'+b2(grp(bin(cur.rem)))+' <span class="cvb-muted">('+cur.rem+')</span></output>';
    // On ferme la grille.
    h+='</div>';
    // On affiche tout ce HTML dans la zone du résultat.
    out.innerHTML=h;

    /* Bits du résultat, regroupés par 4 avec le chiffre hexa dessous */
    // s = résultat en binaire (sans signe) ; ni = ce texte complété à gauche par des 0 et découpé en paquets de 4 bits.
    var s=bin(abs(r)),ni=s.padStart(Math.ceil(s.length/4)*4,"0").match(/.{4}/g);
    // On affiche les cases de bits (seulement s'il y a 16 paquets ou moins) : d'abord un signe − si le résultat est négatif, puis chaque paquet :
    bitsEl.innerHTML=ni.length>16?"":(r<0n?'<span class="cvb-point">−</span>':"")+ni.map(function(q){
      // … un paquet = 4 cases (de classe « on » si le bit vaut 1) et le chiffre hexa du paquet dessous.
      return '<div class="cvb-nib"><div class="cvb-nib-bits">'+q.split("").map(function(c){return '<span class="cvb-bit'+(c==="1"?" on":"")+'">'+c+'</span>'}).join("")+'</div><span class="cvb-nib-hex">'+parseInt(q,2).toString(16).toUpperCase()+'</span></div>';
    // Fin du map : join("") colle tous les paquets.
    }).join("");

    // html = le HTML du calcul posé : un titre avec le nom de l'opération en minuscules.
    var html='<h3>Calcul posé : '+NOM[cur.op].toLowerCase()+'</h3>';
    // On ajoute le détail propre à l'opération : on choisit la bonne recette (stepsAdd, stepsSub, stepsMul ou stepsDiv) selon op et on l'appelle.
    html+={"+":stepsAdd,"-":stepsSub,"*":stepsMul,"/":stepsDiv}[cur.op](cur.a,cur.b,cur);
    // On affiche ce html dans la zone du calcul posé.
    steps.innerHTML=html;
  // Fin de render.
  }

  /* ---------- Addition : retenues ---------- */
  // addCols(x,y) = additionne les textes binaires x et y colonne par colonne et note les retenues.
  function addCols(x,y){
    // W = nombre de colonnes (le plus long + 1) ; c = retenues (0 au départ) ; res = résultat (vide) ; expl = phrases d'explication (vide).
    var W=Math.max(x.length,y.length)+1,c=[0],res="",expl=[];
    // Boucle : pour chaque colonne i, de la droite (0) vers la gauche :
    for(var i=0;i<W;i++){
      // ai et bi = bits de x et y à cette colonne ; t = leur somme + la retenue entrante.
      var ai=bitAt(x,i),bi=bitAt(y,i),t=ai+bi+c[i];
      // On écrit le chiffre t % 2 (devant le résultat) et la retenue suivante vaut t >> 1 (t divisé par 2).
      res=(t%2)+res;c[i+1]=t>>1;
      // On ajoute une phrase d'explication de cette colonne (sauf une dernière colonne inutile).
      if(i<W-1||t>0)expl.push("rang "+i+" : "+ai+" + "+bi+(c[i]?" + 1 (retenue)":"")+" = "+t.toString(2)+"  → on écrit "+(t%2)+(c[i+1]?", retenue 1":""));
    // Fin de la boucle.
    }
    // Renvoie le résultat sans zéros inutiles à gauche, les retenues et les explications.
    return {res:res.replace(/^0+(?=.)/,""),c:c,expl:expl};
  // Fin de addCols.
  }
  // stepsAdd(a,b,o) = fabrique le HTML de l'addition posée.
  function stepsAdd(a,b,o){
    // k = détail colonne par colonne ; W = largeur d'affichage.
    var k=addCols(a.s,b.s),W=Math.max(a.s.length,b.s.length,k.res.length);
    // car = ligne des retenues : « 1 » s'il y a une retenue à cette colonne, une espace sinon.
    var car="";for(var i=W-1;i>=0;i--)car+=k.c[i]?"1":" ";
    // t = lignes du calcul posé (liste) :
    var t=[
      // … ligne des retenues (en gris).
      '<span class="cvb-muted">'+row("retenues",car,W)+'</span>',
      // … ligne de A avec sa valeur décimale entre parenthèses.
      row("A",a.s,W,"("+a.v+")"),
      // … ligne de + B avec sa valeur décimale.
      row("+ B",b.s,W,"("+b.v+")"),
      // … le trait horizontal.
      line(W),
      // … ligne du résultat.
      row("=",k.res,W,"("+o.r+")")
    // Fin de la liste.
    ];
    // html = bloc <pre> avec les lignes collées par des retours à la ligne (\n).
    var html='<div><pre>'+t.join("\n")+'</pre></div>';
    // Si la largeur est ≤ 16 : on ajoute le bloc « Colonne par colonne ».
    if(W<=16)html+='<div><h3>Colonne par colonne (de droite à gauche)</h3><pre>'+k.expl.join("\n")+'</pre></div>';
    // On ajoute la vérification en décimal.
    html+=check(a.v+" + "+b.v+" = "+o.r);
    // Renvoie le HTML.
    return html;
  // Fin de stepsAdd.
  }

  /* ---------- Soustraction : emprunts + complément à 2 ---------- */
  // subCols(x,y) = soustrait y de x colonne par colonne (x ≥ y) en notant les emprunts.
  function subCols(x,y){            /* x ≥ y */
    // W = nombre de colonnes ; br = emprunts (0 au départ) ; res = résultat (vide) ; expl = explications (vide).
    var W=x.length,br=[0],res="",expl=[];
    // Boucle : pour chaque colonne i, de la droite vers la gauche :
    for(var i=0;i<W;i++){
      // ai, bi = bits ; d = ai − bi − emprunt entrant ; neg = vrai si d est négatif.
      var ai=bitAt(x,i),bi=bitAt(y,i),d=ai-bi-br[i],neg=d<0;
      // Si négatif : on ajoute 2 (on « emprunte ») ; l'emprunt suivant vaut 1 sinon 0 ; on écrit le chiffre d devant le résultat.
      if(neg)d+=2;br[i+1]=neg?1:0;res=d+res;
      // calc = texte du calcul de cette colonne (avec « − 1 (emprunt) » s'il y a lieu).
      var calc=ai+" − "+bi+(br[i]?" − 1 (emprunt)":"");
      // On ajoute la phrase d'explication de cette colonne (différente s'il y a un emprunt).
      expl.push("rang "+i+" : "+calc+(neg?" < 0 → on emprunte 1 au rang "+(i+1)+" (il vaut 2 ici) : 2 + "+calc.replace(" (emprunt)","")+" = "+d:" = "+d)+"  → on écrit "+d);
    // Fin de la boucle.
    }
    // Renvoie le résultat (sans zéros inutiles), les emprunts et les explications.
    return {res:res.replace(/^0+(?=.)/,""),br:br,expl:expl};
  // Fin de subCols.
  }
  // stepsSub(a,b,o) = fabrique le HTML de la soustraction posée.
  function stepsSub(a,b,o){
    // big = le plus grand, small = le plus petit (on suppose A ≥ B) ; swap = vrai si A est plus petit que B.
    var big=a,small=b,swap=a.v<b.v;
    // Si A < B : on échange (big = B, small = A).
    if(swap){big=b;small=a;}
    // k = détail de big − small ; W = largeur.
    var k=subCols(big.s,small.s),W=big.s.length;
    // emp = ligne des emprunts (« 1 » ou espace).
    var emp="";for(var i=W-1;i>=0;i--)emp+=k.br[i]?"1":" ";
    // html = texte HTML (vide au départ).
    var html="";
    // Si on a échangé : on explique « A est plus petit que B : on calcule B − A, puis on met un signe moins ».
    if(swap)html+='<p class="cvb-muted">A est plus petit que B : on calcule B − A, puis on met un signe moins devant le résultat.</p>';
    // t = lignes du calcul posé :
    var t=[
      // … ligne des emprunts (en gris).
      '<span class="cvb-muted">'+row("emprunts",emp,W)+'</span>',
      // … ligne du plus grand (A, ou B si échange) avec sa valeur.
      row(swap?"B":"A",big.s,W,"("+big.v+")"),
      // … ligne du plus petit précédée de « − ».
      row(swap?"− A":"− B",small.s,W,"("+small.v+")"),
      // … le trait.
      line(W),
      // … ligne du résultat.
      row("=",k.res,W,"("+(big.v-small.v)+")")
    // Fin de la liste.
    ];
    // Ajoute le bloc <pre> du calcul posé.
    html+='<div><pre>'+t.join("\n")+'</pre></div>';
    // Si échange : on ajoute « Donc A − B = −résultat = valeur décimale négative ».
    if(swap)html+='<p>Donc A − B = '+b2("−"+grp(k.res))+' = '+d10(n10(o.r))+'</p>';
    // Si W ≤ 16 : on ajoute le bloc « Colonne par colonne ».
    if(W<=16)html+='<div><h3>Colonne par colonne (de droite à gauche)</h3><pre>'+k.expl.join("\n")+'</pre></div>';

    /* Méthode de la machine : A + complément à 2 de B */
    // m = nombre de bits nécessaire (+1) ; n = taille choisie parmi 8, 16, 32, 64 (ou 0 si trop grand) selon m.
    var m=Math.max(a.s.length,b.s.length)+1,n=m<=8?8:m<=16?16:m<=32?32:m<=64?64:0;
    // Si une taille existe et que B > 0 : on montre la méthode du complément à 2 :
    if(n&&b.v>0n){
      // N = n ; mask = n bits à 1 (ex : 11111111) ; inv = bits de B inversés ; c2 = inv + 1 (complément à 2 = −B) ; sum = A + c2 ; res = sum coupé à n bits (& mask) ; over = le bit qui dépasse (sum >> N).
      var N=BigInt(n),mask=(1n<<N)-1n,inv=mask^b.v,c2=(inv+1n)&mask,sum=a.v+c2,res=sum&mask,over=sum>>N;
      // neg = vrai si le bit de gauche de res vaut 1 (nombre négatif) ; mag = valeur absolue de ce nombre négatif (on refait le complément à 2) ou res sinon.
      var neg=(res>>(N-1n))===1n,mag=neg?((mask^res)+1n)&mask:res;
      // L = largeur des étiquettes (34) ; R(l,v) = fabrique une ligne « étiquette complétée + valeur ».
      var L=34,R=function(l,v){return l.padEnd(L)+v;};
      // u = lignes du bloc « méthode de l'ordinateur » :
      var u=[
        // … A écrit sur n bits.
        R("A sur "+n+" bits",nbits(a.v,n)),
        // … B écrit sur n bits.
        R("B sur "+n+" bits",nbits(b.v,n)),
        // … bits de B inversés (complément à 1).
        R("On inverse les bits de B (C1)",nbits(inv,n)),
        // … on ajoute 1 : complément à 2 = −B.
        R("On ajoute 1 → C2(B) = −B",nbits(c2,n)),
        // … A + C2(B), avec une note si un 1 dépasse (il est ignoré).
        R("A + C2(B)",(over?"1 ":"")+nbits(res,n)+(over?'   <span class="cvb-muted">← le 1 qui dépasse est ignoré</span>':""))
      // Fin de la liste.
      ];
      // Si le bit de gauche est 1 : le résultat est négatif, on explique comment retrouver sa valeur.
      if(neg)u.push(R("Bit de gauche = 1 → négatif",'on reprend le C2 : '+nbits(mag,n)+' = '+mag+' → '+d10("−"+mag)));
      // Sinon : le résultat est positif, on l'indique avec sa valeur décimale.
      else u.push(R("Bit de gauche = 0 → positif",nbits(res,n)+" = "+d10(res)));
      // Ajoute au html le bloc « Méthode de l'ordinateur : complément à 2 ».
      html+='<div><h3>Méthode de l\'ordinateur : complément à 2</h3><pre>'+u.join("\n")+'</pre></div>';
    // Fin du « si ».
    }
    // Ajoute la vérification en décimal.
    html+=check(a.v+" − "+b.v+" = "+n10(o.r));
    // Renvoie le HTML.
    return html;
  // Fin de stepsSub.
  }

  /* ---------- Multiplication : produits partiels décalés ---------- */
  // stepsMul(a,b,o) = fabrique le HTML de la multiplication posée.
  function stepsMul(a,b,o){
    // R = résultat en binaire ; W = largeur (la plus grande longueur).
    var R=bin(o.r),W=Math.max(R.length,a.s.length,b.s.length);
    // Si les nombres sont trop longs (B > 16 bits ou largeur > 48) : on affiche un message et la vérification, puis on s'arrête.
    if(b.s.length>16||W>48)return '<p class="cvb-muted">Nombres trop longs pour poser le calcul ici : essaie avec moins de bits.</p>'+check(a.v+" × "+b.v+" = "+o.r);
    // t = lignes du calcul : A, × B, le trait ; lignes = compteur (inutilisé).
    var t=[row("A",a.s,W,"("+a.v+")"),row("× B",b.s,W,"("+b.v+")"),line(W)],lignes=0;
    // Boucle : pour chaque bit de B (de la droite vers la gauche), numéro i :
    for(var i=0;i<b.s.length;i++){
      // bi = ce bit ; p = ligne partielle : A recopié si bi vaut 1, que des 0 sinon, suivi de i zéros (le décalage).
      var bi=bitAt(b.s,i),p=(bi?a.s:"0".repeat(a.s.length))+"0".repeat(i);
      // On ajoute cette ligne (précédée d'un + sauf la première) avec une note « A × bit, décalé de i rangs ».
      t.push(row(i===0?"":"+",p,W,'<span class="cvb-muted">← A × '+bi+(i?", décalé de "+i+" rang"+(i>1?"s":""):"")+'</span>'));
      // Si le bit vaut 1, on compte une ligne de plus.
      if(bi)lignes++;
    // Fin de la boucle.
    }
    // On ajoute le trait puis la ligne du résultat.
    t.push(line(W));t.push(row("=",R,W,"("+o.r+")"));
    // Ajoute le bloc <pre> du calcul posé.
    var html='<div><pre>'+t.join("\n")+'</pre></div>';
    // Ajoute une phrase qui explique la méthode.
    html+='<p class="cvb-muted">Comme en décimal : chaque bit de B donne une ligne (A recopié si le bit vaut 1, que des 0 sinon), décalée d\'un rang de plus à chaque fois. On additionne ensuite les lignes avec les retenues.</p>';
    // Ajoute la vérification en décimal.
    html+=check(a.v+" × "+b.v+" = "+o.r);
    // Renvoie le HTML.
    return html;
  // Fin de stepsMul.
  }

  /* ---------- Division euclidienne posée ---------- */
  // stepsDiv(a,b,o) = fabrique le HTML de la division posée.
  function stepsDiv(a,b,o){
    // Si A dépasse 32 bits : message « trop long » + vérification, et on s'arrête.
    if(a.s.length>32)return '<p class="cvb-muted">Nombre A trop long pour poser la division ici (32 bits max).</p>'+check(a.v+" = "+b.v+" × "+o.r+" + "+o.rem);
    // part = reste en cours (0 au départ) ; q = quotient (vide) ; t = lignes (vide) ; w = largeur d'affichage.
    var part=0n,q="",t=[],w=Math.max(a.s.length,b.s.length)+2;
    // Première ligne : « On abaisse les bits de A un par un, de gauche à droite ».
    t.push('<span class="cvb-muted">On abaisse les bits de A un par un, de gauche à droite :</span>');
    // Boucle : pour chaque bit de A (de gauche à droite), numéro i :
    for(var i=0;i<a.s.length;i++){
      // On « abaisse » le bit : part = part × 2 + ce bit.
      part=part*2n+BigInt(a.s[i]);
      // ps = part écrit en binaire.
      var ps=bin(part);
      // Si part ≥ B (« ça rentre ») :
      if(part>=b.v){
        // rest = part − B.
        var rest=part-b.v;
        // On ajoute la ligne « bit n : part ≥ B → on écrit 1 ... = reste ».
        t.push("bit "+(i+1).toString().padStart(2)+" : "+ps.padStart(w)+"  ≥ "+b.s+"  → on écrit 1   "+ps+" − "+b.s+" = "+bin(rest));
        // Le nouveau part = rest ; on ajoute 1 au quotient.
        part=rest;q+="1";
      // Sinon (« ça rentre pas ») :
      }else{
        // On ajoute la ligne « bit n : part < B → on écrit 0 ».
        t.push("bit "+(i+1).toString().padStart(2)+" : "+ps.padStart(w)+"  < "+b.s+"  → on écrit 0");
        // On ajoute 0 au quotient.
        q+="0";
      // Fin du « sinon ».
      }
    // Fin de la boucle.
    }
    // On ajoute une ligne vide.
    t.push("");
    // On ajoute la ligne « Quotient = … Reste = … ».
    t.push("Quotient = "+b2(q.replace(/^0+(?=.)/,""))+" ("+o.r+")   Reste = "+b2(bin(o.rem))+" ("+o.rem+")");
    // On ajoute la ligne de vérification : B × quotient + reste = A.
    t.push('<span class="cvb-muted">Vérification : B × quotient + reste = '+b.s+" × "+bin(o.r)+" + "+bin(o.rem)+" = "+bin(b.v*o.r+o.rem)+" = A</span>");
    // Ajoute le bloc <pre> du calcul posé.
    var html='<div><pre>'+t.join("\n")+'</pre></div>';
    // Ajoute la vérification en décimal, avec la valeur approchée de A ÷ B (4 chiffres après la virgule) s'il y a un reste.
    html+=check(a.v+" = "+b.v+" × "+o.r+" + "+o.rem+(o.rem>0n?"   (A ÷ B ≈ "+(Number(a.v)/Number(b.v)).toLocaleString("fr-FR",{maximumFractionDigits:4})+")":""));
    // Renvoie le HTML.
    return html;
  // Fin de stepsDiv.
  }

  // check(txt) = fabrique la phrase « Vérification en décimal : … ✓ » avec le texte txt en bleu.
  function check(txt){return '<p class="cbc-check">Vérification en décimal : '+d10(txt)+' ✓</p>';}

  /* ---------- Historique (stocké dans le navigateur) ---------- */
  // hist = historique des calculs ; on essaie de le relire depuis le coffre-fort (localStorage) ; en cas d'erreur on ignore.
  var hist;try{hist=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  // Si ce n'est pas une liste valide : on part d'une liste vide.
  if(!Array.isArray(hist))hist=[];
  // save() = sauvegarde hist dans le coffre-fort (JSON.stringify le transforme en texte) ; ignore les erreurs.
  function save(){try{localStorage.setItem(KEY,JSON.stringify(hist))}catch(e){}}
  // renderHist() = redessine le tableau de l'historique.
  function renderHist(){
    // tb = corps du tableau de l'historique.
    var tb=$("cbc-tbody");
    // Si l'historique est vide : on affiche un message d'aide et on s'arrête.
    if(!hist.length){tb.innerHTML='<tr><td colspan="4" class="cvb-muted">Historique vide : fais un calcul puis clique « Ajouter à l\'historique ».</td></tr>';return;}
    // Sinon : pour chaque entrée h (numéro i) on fabrique une ligne de tableau :
    tb.innerHTML=hist.map(function(h,i){
      // a et b = nombres relus ; si l'un est invalide on ne fait pas de ligne (return "").
      var a=parse(h.a),b=parse(h.b);if(a.error||b.error||a.empty||b.empty)return "";
      // c = résultat recalculé ; s'il est impossible on ne fait pas de ligne.
      var c=compute(a,b,h.op);if(c.error)return "";
      // res = résultat en binaire (avec « reste … » pour une division).
      var res=sgn(c.r)+grp(bin(abs(c.r)))+(h.op==="/"?" reste "+grp(bin(c.rem)):"");
      // dec = résultat en décimal (avec « reste … » pour une division).
      var dec=n10(c.r)+(h.op==="/"?" reste "+c.rem:"");
      // La ligne <tr> : le calcul en binaire, le résultat binaire, le calcul en décimal et un bouton ✕ pour supprimer.
      return '<tr data-i="'+i+'"><td class="cvb-bin">'+grp(a.s)+" "+SYM[h.op]+" "+grp(b.s)+'</td><td class="cvb-bin">'+res+'</td><td class="cvb-dec">'+a.v+" "+SYM[h.op]+" "+b.v+" = "+dec+'</td><td class="cvb-del"><button type="button" data-del="'+i+'" aria-label="Supprimer">✕</button></td></tr>';
    // Fin du map : join("") colle toutes les lignes dans le tableau.
    }).join("");
  // Fin de renderHist.
  }

  /* ---------- Événements ---------- */
  // setOp(o) = choisit l'opération o.
  function setOp(o){
    // On mémorise l'opération dans op.
    op=o;
    // Pour chaque bouton d'opération : aria-pressed vaut true seulement pour celui choisi (le CSS le met en sombre).
    opBtns.forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.op===o))});
    // On recalcule.
    update();
  // Fin de setOp.
  }
  // Pour chaque bouton d'opération : au clic, on appelle setOp avec son data-op.
  opBtns.forEach(function(b){b.addEventListener("click",function(){setOp(b.dataset.op)})});
  // À chaque frappe dans le champ A : update.
  inA.addEventListener("input",update);
  // À chaque frappe dans le champ B : update.
  inB.addEventListener("input",update);
  // Quand on quitte un champ (blur) : si le nombre est valide, on le remet en forme par paquets de 4.
  [inA,inB].forEach(function(el){el.addEventListener("blur",function(){var r=parse(el.value);if(!r.empty&&!r.error)el.value=grp(r.s);});});

  // Au clic sur « Ajouter à l'historique » :
  $("cbc-add").addEventListener("click",function(){
    // S'il n'y a pas de calcul valide : message d'erreur et on s'arrête.
    if(!cur){err.textContent="Fais d'abord un calcul valide.";return;}
    // h = l'entrée à mémoriser : nombre A, opération, nombre B.
    var h={a:cur.a.s,op:cur.op,b:cur.b.s};
    // On retire de l'historique les entrées identiques (pas de doublon).
    hist=hist.filter(function(x){return !(x.a===h.a&&x.op===h.op&&x.b===h.b)});
    // On ajoute h au début (unshift), on garde 50 entrées au maximum (slice(0,50)), on sauvegarde et on redessine.
    hist.unshift(h);hist=hist.slice(0,50);save();renderHist();
  // Fin de la recette du clic.
  });
  // Au clic sur « Effacer » : on vide les deux champs, on recalcule et on remet le curseur dans A.
  $("cbc-clear").addEventListener("click",function(){inA.value=inB.value="";update();inA.focus();});
  // Au clic sur « Inverser A et B » : on échange le contenu des deux champs (t = boîte temporaire) puis on recalcule.
  $("cbc-swap").addEventListener("click",function(){var t=inA.value;inA.value=inB.value;inB.value=t;update();});
  // Au clic sur « Vider l'historique » : liste vide, on sauvegarde, on redessine.
  $("cbc-reset").addEventListener("click",function(){hist=[];save();renderHist();});
  // load(a,o,b) = remplit les champs avec a et b et choisit l'opération o.
  function load(a,o,b){inA.value=a;inB.value=b;setOp(o);}
  // Au clic dans le tableau de l'historique (e = infos sur le clic) :
  $("cbc-tbody").addEventListener("click",function(e){
    // d = le bouton ✕ cliqué, ou rien.
    var d=e.target.closest("[data-del]");
    // Si c'est un ✕ : splice retire cette entrée, on sauvegarde, on redessine et on s'arrête.
    if(d){hist.splice(+d.dataset.del,1);save();renderHist();return;}
    // tr = la ligne cliquée, ou rien.
    var tr=e.target.closest("tr[data-i]");
    // Si c'est une ligne : on recharge ce calcul dans la calculatrice et on fait défiler en douceur jusqu'à l'outil.
    if(tr){var h=hist[+tr.dataset.i];load(grp(h.a),h.op,grp(h.b));root.scrollIntoView({behavior:"smooth",block:"start"});}
  // Fin de la recette du clic.
  });
  // Pour chaque petit bouton d'exemple (1011 + 110...) :
  root.querySelectorAll(".cbc-chips button").forEach(function(btn){
    // Au clic : on charge son nombre A (data-a), son opération (data-op) et son nombre B (data-b).
    btn.addEventListener("click",function(){load(btn.dataset.a,btn.dataset.op,btn.dataset.b)});
  // Fin de la boucle sur les boutons.
  });

  /* Pas de valeur par défaut : les champs sont vides au chargement */
  // Premier affichage : on choisit l'addition (+) et on dessine l'historique.
  setOp("+");renderHist();
// Fin de la recette lancée immédiatement : })() = « et lance-la maintenant ».
})();