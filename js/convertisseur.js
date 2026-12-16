/* ==========================================================
   CONVERTISSEUR DÉCIMAL · BINAIRE · HEXADÉCIMAL
   HTML : section id="cvb" dans math.html — styles : css/outils.css
   Pour qu'il soit ouvert au chargement : ajoute la classe "cvb-open"
   sur <section id="cvb">.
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
// ---------------------------------------------------------------------------

// Début du fichier : on ouvre une recette sans nom, lancée immédiatement (voir fin du fichier : })();). Tout le code est à l'intérieur.
(function(){
  // root = l'élément de la page (la section id="cvb") qui contient tout le convertisseur ; getElementById cherche un élément par son id.
  var root=document.getElementById("cvb");
  /* Accordéon */
  // Trois éléments : tog = le bouton-titre qui ouvre/ferme ; body = la zone qui se déplie ; sub = la phrase sous le titre (querySelector cherche le 1er élément ayant la classe .cvb-acc-sub dans root).
  var tog=document.getElementById("cvb-toggle"),body=document.getElementById("cvb-body"),sub=root.querySelector(".cvb-acc-sub");
  // Recette setOpen(o) : ouvre (o = true) ou ferme (o = false) l'outil.
  function setOpen(o){
    // 1) classList.toggle ajoute la classe cvb-open si o est vrai, l'enlève sinon (c'est le CSS qui déplie) ; 2) met à jour aria-expanded (String(o) transforme true/false en texte) pour les lecteurs d'écran.
    root.classList.toggle("cvb-open",o);tog.setAttribute("aria-expanded",String(o));
    // Si o est vrai : on enlève l'attribut inert (zone utilisable) ; sinon on le remet (zone désactivée).
    if(o)body.removeAttribute("inert");else body.setAttribute("inert","");
    // Change la phrase sous le titre : le texte fixe + « Clique pour fermer. » si ouvert, « Clique pour ouvrir. » sinon. Modifie ces textes pour changer les phrases.
    sub.textContent="Décimal, binaire et hexadécimal, nombres à virgule compris. "+(o?"Clique pour fermer.":"Clique pour ouvrir.");
  // Fin de la recette setOpen.
  }
  // Au clic sur le bouton-titre : on appelle setOpen avec le contraire (!) de l'état actuel (contains = "a-t-il la classe cvb-open ?").
  tog.addEventListener("click",function(){setOpen(!root.classList.contains("cvb-open"));});
  // Au chargement : on applique l'état actuel (fermé par défaut, ouvert si la section a déjà la classe cvb-open dans math.html).
  setOpen(root.classList.contains("cvb-open"));
  // Crée un raccourci $ : $("nom") = document.getElementById("nom") (moins à écrire).
  var $=function(id){return document.getElementById(id)};
  // Récupère les 3 champs de saisie (décimal, binaire, hexa) et la zone de message d'erreur.
  var inDec=$("cvb-in-dec"),inBin=$("cvb-in-bin"),inHex=$("cvb-in-hex"),err=$("cvb-err");
  // BASE : associe chaque nom de système à sa base : dec = 10, bin = 2, hex = 16.
  var BASE={dec:10,bin:2,hex:16};
  // MAXF : nombre MAXIMUM de chiffres affichés après la virgule pour chaque base (10 → 40, 2 → 32, 16 → 8). Modifie les nombres pour changer la précision.
  var MAXF={10:40,2:32,16:8};          /* chiffres max après la virgule */
  // cur = valeur actuellement saisie, gardée sous forme de fraction exacte {n: numérateur, d: dénominateur}. null = rien de saisi.
  var cur=null;                          /* valeur exacte : {n: numérateur, d: dénominateur} (BigInt) */
  // KEY = nom de la case du coffre-fort (localStorage) où le tableau perso est sauvegardé.
  var KEY="cvb-rows-v2";
  // DEFAULTS = liste des nombres (écrits en décimal, virgule française) du tableau au départ. Ajoute/enlève des nombres entre guillemets pour changer les exemples.
  var DEFAULTS=["0","1","2","8","10","15","16","42","127","255","256","1024","0,5","0,25","0,1","12,375","3,14"];

  // pw(b,k) = puissance : b puissance k (** = « puissance »). BigInt(...) transforme en grand entier pour des calculs exacts.
  function pw(b,k){return BigInt(b)**BigInt(k);}
  // gcd(a,b) = plus grand diviseur commun de a et b (algorithme d'Euclide) : tant que b n'est pas 0, on remplace (a,b) par (b, reste de a÷b). Sert à simplifier les fractions.
  function gcd(a,b){while(b){var t=a%b;a=b;b=t;}return a;}
  // reduce(n,d) = simplifie la fraction n/d : g = pgcd ; si g > 1, on divise haut et bas par g ; sinon on garde tel quel.
  function reduce(n,d){var g=gcd(n,d);return g>1n?{n:n/g,d:d/g}:{n:n,d:d};}
  // toBig(s,base) = transforme le texte s (écrit dans la base donnée) en nombre exact : décimal tel quel, binaire avec le préfixe "0b", hexa avec "0x".
  function toBig(s,base){return base===10?BigInt(s):BigInt((base===2?"0b":"0x")+s);}

  /* valeur exacte -> chiffres dans une base (partie entière, partie après la virgule, exact ou tronqué) */
  // toBase(v,base,maxF) = convertit la valeur exacte v dans la base choisie ; renvoie partie entière, partie après la virgule, et si le résultat est exact.
  function toBase(v,base,maxF){
    // B = la base ; ip = partie entière (n÷d) ; r = reste de la division (la partie après la virgule, en fraction) ; f = chiffres après la virgule, vide au départ.
    var B=BigInt(base),ip=v.n/v.d,r=v.n%v.d,f="";
    // Si maxF n'est pas donné (undefined), on prend la limite de MAXF pour cette base.
    if(maxF===undefined)maxF=MAXF[base];
    // Boucle : tant qu'il reste un reste (r>0) et qu'on n'a pas atteint maxF chiffres : on multiplie r par la base, le chiffre obtenu (r÷d) s'ajoute à f (toString(base) l'écrit dans la base), puis on garde le nouveau reste.
    while(r>0n&&f.length<maxF){r*=B;f+=(r/v.d).toString(base);r%=v.d;}
    // Renvoie un objet : i = partie entière en majuscules, f = partie après la virgule en majuscules, exact = vrai si plus aucun reste (conversion sans arrondi).
    return {i:ip.toString(base).toUpperCase(),f:f.toUpperCase(),exact:r===0n};
  // Fin de toBase.
  }
  // groupInt(s) = écrit un entier binaire par paquets de 4 : "0" reste "0" ; sinon on complète à gauche par des 0 (padStart) pour que la longueur soit multiple de 4, puis match(/.{4}/g) découpe tous les paquets de 4 caractères et join(" ") les sépare par un espace.
  function groupInt(s){if(s==="0")return "0";var p=s.padStart(Math.ceil(s.length/4)*4,"0");return p.match(/.{4}/g).join(" ");}
  // groupFrac(s) = pareil pour la partie après la virgule : paquets de 1 à 4 caractères séparés par un espace.
  function groupFrac(s){return s.match(/.{1,4}/g).join(" ");}
  // fmt(v,base,maxF) = écrit la valeur v en texte lisible dans la base donnée.
  function fmt(v,base,maxF){
    // o = résultat de toBase ; s = partie entière (groupée par 4 si binaire).
    var o=toBase(v,base,maxF),s=base===2?groupInt(o.i):o.i;
    // Si il y a une partie après la virgule : on ajoute « , » puis ces chiffres (groupés par 4 si binaire).
    if(o.f)s+=","+(base===2?groupFrac(o.f):o.f);
    // Renvoie le texte ; si le résultat n'est pas exact on ajoute « … » à la fin.
    return s+(o.exact?"":"…");
  // Fin de fmt.
  }
  // dec(v,maxF) = écrit v en décimal avec 30 chiffres maximum après la virgule (ou maxF si donné).
  function dec(v,maxF){return fmt(v,10,maxF===undefined?30:maxF);}

  // parse(src,raw) = lit le texte tapé (raw) dans le champ src (dec, bin ou hex) et renvoie la valeur exacte, ou un message d'erreur, ou « vide ».
  function parse(src,raw){
    // v = texte nettoyé : on enlève espaces, tirets bas et « … » (replace(/[\s_…]/g,"")), on enlève un préfixe 0b ou 0x, et on remplace la virgule par un point.
    var v=raw.replace(/[\s_…]/g,"").replace(/^0[bx]/i,"").replace(",",".");
    // Si rien n'est tapé : on renvoie { empty:true } (= vide).
    if(v==="")return {empty:true};
    // base = la base du champ (10, 2 ou 16).
    var base=BASE[src];
    // re = le motif autorisé selon le champ : décimal = chiffres 0-9 ; binaire = 0 et 1 ; hexa = 0-9 et a-f ; avec au plus un point.
    var re={dec:/^\d*\.?\d*$/,bin:/^[01]*\.?[01]*$/,hex:/^[0-9a-f]*\.?[0-9a-f]*$/i}[src];
    // Si le texte ne respecte pas le motif (ou est un simple point) : erreur.
    if(!re.test(v)||v==="."){
      // On renvoie un message d'erreur adapté au champ (textes modifiables).
      return {error:{dec:"Décimal : chiffres 0 à 9, avec une seule virgule.",bin:"Binaire : des 0 et des 1, avec une seule virgule.",hex:"Hexadécimal : 0–9 et A–F, avec une seule virgule."}[src]};
    // Fin du « si ».
    }
    // p = texte coupé au point ; ip = partie avant (ou "0") ; fp = partie après (ou vide).
    var p=v.split("."),ip=p[0]||"0",fp=p[1]||"";
    // Calcule la fraction exacte : (chiffres collés) ÷ base^(nombre de chiffres après la virgule), puis la simplifie.
    return reduce(toBig(ip+fp,base),pw(base,fp.length));
  // Fin de parse.
  }
  // fill(except) = remplit les trois champs avec la valeur cur, SAUF celui qu'on est en train de taper (except).
  function fill(except){
    // Si ce n'est pas le champ décimal : on y écrit la valeur en base 10.
    if(except!=="dec")inDec.value=fmt(cur,10);
    // Si ce n'est pas le champ binaire : on y écrit la valeur en base 2.
    if(except!=="bin")inBin.value=fmt(cur,2);
    // Si ce n'est pas le champ hexa : on y écrit la valeur en base 16.
    if(except!=="hex")inHex.value=fmt(cur,16);
  // Fin de fill.
  }
  // update(src) = appelée à chaque frappe dans un champ ; src dit lequel (dec, bin, hex).
  function update(src){
    // el = le champ concerné ; r = ce qu'on lit dedans avec parse.
    var el={dec:inDec,bin:inBin,hex:inHex}[src],r=parse(src,el.value);
    // Si vide : cur devient rien, on vide les autres champs, on efface l'erreur, on redessine (render) et on s'arrête (return).
    if(r.empty){cur=null;[inDec,inBin,inHex].forEach(function(i){if(i!==el)i.value=""});err.textContent="";render();return;}
    // Si erreur : on affiche le message, cur devient rien, on redessine et on s'arrête.
    if(r.error){err.textContent=r.error;cur=null;render();return;}
    // Sinon : on efface l'erreur, on mémorise la valeur dans cur, on remplit les autres champs, on redessine.
    err.textContent="";cur=r;fill(src);render();
  // Fin de update.
  }
  // setVal(v) = impose directement la valeur v (clic sur un exemple ou une ligne du tableau) : on la mémorise, on remplit les 3 champs, on efface l'erreur, on redessine.
  function setVal(v){cur=v;fill();err.textContent="";render();}

  // render() = redessine tout ce qui est sous les champs : cases de bits et calcul détaillé.
  function render(){
    // bits = zone des cases de bits ; steps = zone du calcul détaillé.
    var bits=$("cvb-bits"),steps=$("cvb-steps");
    // Si aucune valeur : on vide les bits, on affiche « Entre un nombre pour voir les étapes. » et on s'arrête.
    if(cur===null){bits.innerHTML="";steps.innerHTML='<h3>Calcul détaillé</h3><p class="cvb-muted">Entre un nombre pour voir les étapes.</p>';return;}
    // b = valeur en binaire ; h = valeur en hexa.
    var b=toBase(cur,2),h=toBase(cur,16);
    // ni = partie entière binaire, complétée par des 0 à gauche et découpée en paquets de 4 bits.
    var ni=b.i.padStart(Math.ceil(b.i.length/4)*4,"0").match(/.{4}/g);
    // nf = partie après la virgule en binaire, complétée à droite et découpée en paquets de 4 (liste vide s'il n'y en a pas).
    var nf=b.f?b.f.padEnd(Math.ceil(b.f.length/4)*4,"0").match(/.{4}/g):[];
    // nib(q) = fabrique le code HTML d'un paquet de 4 bits : une case par bit (classe « on » si le bit vaut 1) et le chiffre hexa correspondant dessous.
    function nib(q){return '<div class="cvb-nib"><div class="cvb-nib-bits">'+q.split("").map(function(c){return '<span class="cvb-bit'+(c==="1"?" on":"")+'">'+c+'</span>'}).join("")+'</div><span class="cvb-nib-hex">'+parseInt(q,2).toString(16).toUpperCase()+'</span></div>';}
    // Affiche les cases de bits (seulement si 16 paquets ou moins en tout) : paquets entiers, puis une virgule et les paquets après la virgule s'il y en a.
    bits.innerHTML=(ni.length+nf.length)>16?"":ni.map(nib).join("")+(nf.length?'<span class="cvb-point">,</span>'+nf.map(nib).join(""):"");

    // html = le texte HTML du calcul détaillé, qui commence par le titre « Calcul détaillé » (on y ajoutera des morceaux ensuite).
    var html='<h3 style="font-size:1.05rem">Calcul détaillé</h3>';
    // ip = partie entière de la valeur ; fr = partie après la virgule sous forme de fraction.
    var ip=cur.n/cur.d,fr={n:cur.n%cur.d,d:cur.d};

    /* Décimal -> binaire */
    // lines = liste des lignes du calcul décimal → binaire (vide au départ).
    var lines=[];
    // Si la partie entière est ≤ 1 000 000 (sinon trop long à afficher) :
    if(ip<=1000000n){
      // n = nombre à diviser ; w = nombre de chiffres (pour aligner).
      var n=ip,w=String(ip).length;
      // Cas particulier du zéro : on écrit « 0 ÷ 2 = 0 reste 0 ».
      if(n===0n)lines.push("0 ÷ 2 = 0  reste 0");
      // Boucle des divisions par 2 : tant que n > 0, q = n÷2, on ajoute une ligne « n ÷ 2 = q reste (n%2) » (% = reste), puis n devient q.
      while(n>0n){var q=n/2n;lines.push(String(n).padStart(w)+" ÷ 2 = "+String(q).padEnd(w)+"  reste "+(n%2n));n=q;}
      // Ajoute la ligne finale : les restes se lisent de bas en haut → résultat binaire.
      lines.push('<span class="cvb-muted">Restes lus de bas en haut :</span> <span class="cvb-bin">'+b.i+'</span>');
    // Fin du « si ».
    }
    // S'il y a une partie après la virgule :
    if(fr.n>0n){
      // S'il y a déjà des lignes, on ajoute une ligne vide pour séparer.
      if(lines.length)lines.push("");
      // Ajoute la phrase d'explication de la méthode (× 2 et on garde le chiffre avant la virgule).
      lines.push('<span class="cvb-muted">Partie après la virgule : on multiplie par 2 et on garde le chiffre avant la virgule</span>');
      // r = reste à multiplier ; k = compteur de lignes ; got = chiffres obtenus (vide au départ).
      var r=fr.n,k=0,got="";
      // Boucle (16 lignes maximum) : r2 = r×2 ; bit = chiffre avant la virgule ; on ajoute la ligne « r × 2 = r2 → bit », on garde le bit dans got, le nouveau r = reste, k augmente de 1.
      while(r>0n&&k<16){var r2=r*2n,bit=r2/fr.d;lines.push(dec({n:r,d:fr.d})+" × 2 = "+dec({n:r2,d:fr.d})+"  → "+bit);got+=bit;r=r2%fr.d;k++;}
      // Si ça ne tombe pas juste (il reste un reste) : on le dit.
      if(r>0n)lines.push("… (ça ne tombe jamais juste : on s'arrête)");
      // Ajoute la ligne finale : chiffres lus de haut en bas = « 0, » + got (+ « … » si incomplet).
      lines.push('<span class="cvb-muted">Chiffres lus de haut en bas :</span> <span class="cvb-bin">0,'+got+(r>0n?"…":"")+'</span>');
    // Fin du « si ».
    }
    // S'il y a des lignes : on ajoute au html un bloc avec le titre « Décimal → binaire » et ces lignes collées avec des retours à la ligne (join("\n")) dans un <pre>.
    if(lines.length)html+='<div><h3><span class="cvb-dec">Décimal</span> → <span class="cvb-bin">binaire</span></h3><pre>'+lines.join("\n")+'</pre></div>';

    /* Binaire -> décimal (puissances de 2) */
    // bits2 = tous les bits (avant + après la virgule) collés.
    var bits2=b.i+b.f;
    // Si 24 bits ou moins : on affiche le détail en puissances de 2.
    if(bits2.length<=24){
      // t = liste des puissances de 2 à additionner (vide au départ).
      var t=[];
      // Boucle sur la partie entière : à chaque bit valant "1" on note sa puissance (position depuis la droite).
      for(var i=0;i<b.i.length;i++)if(b.i[i]==="1")t.push(b.i.length-1-i);
      // Boucle sur la partie après la virgule : chaque bit « 1 » donne une puissance négative.
      for(var j=0;j<b.f.length;j++)if(b.f[j]==="1")t.push(-(j+1));
      // vals = la valeur décimale de chaque puissance (entière ou fraction 1/2^k).
      var vals=t.map(function(p){return p>=0?String(pw(2,p)):dec({n:1n,d:pw(2,-p)})});
      // Ajoute au html le bloc « Binaire → décimal » : les puissances (2^…), leurs valeurs, puis le total (= si exact, ≈ sinon).
      html+='<div><h3><span class="cvb-bin">Binaire</span> → <span class="cvb-dec">décimal</span> : puissances de 2</h3><pre>'+(t.length?t.map(function(p){return "2^"+p}).join(" + "):"0")+'\n= '+(t.length?vals.join(" + "):"0")+'\n'+(b.exact?"= ":"≈ ")+'<span class="cvb-dec">'+dec(cur)+'</span></pre></div>';
    // Fin du « si ».
    }

    /* Hexa -> décimal (puissances de 16) */
    // Si l'hexa a 8 chiffres ou moins : on affiche le détail en puissances de 16.
    if(h.i.length+h.f.length<=8){
      // parts = liste des chiffres hexa avec leur valeur et leur puissance (vide au départ).
      var parts=[];
      // Pour chaque chiffre de la partie entière : on note le chiffre c, sa valeur v (parseInt(c,16) lit un chiffre hexa) et sa puissance p.
      h.i.split("").forEach(function(c,i){parts.push({c:c,v:parseInt(c,16),p:h.i.length-1-i})});
      // Pareil pour la partie après la virgule (puissances négatives).
      h.f.split("").forEach(function(c,i){parts.push({c:c,v:parseInt(c,16),p:-(i+1)})});
      // On garde seulement les chiffres non nuls (ou l'unique chiffre).
      parts=parts.filter(function(x){return x.v>0||parts.length===1});
      // Ajoute au html le bloc « Hexa → décimal » : chaque chiffre × 16^puissance, leurs valeurs, puis le total.
      html+='<div><h3><span class="cvb-hex">Hexa</span> → <span class="cvb-dec">décimal</span> : puissances de 16</h3><pre>'+parts.map(function(x){return x.c+"("+x.v+") × 16^"+x.p}).join(" + ")+'\n= '+parts.map(function(x){return x.p>=0?String(BigInt(x.v)*pw(16,x.p)):dec({n:BigInt(x.v),d:pw(16,-x.p)})}).join(" + ")+'\n'+(h.exact?"= ":"≈ ")+'<span class="cvb-dec">'+dec(cur)+'</span></pre></div>';
    // Fin du « si ».
    }

    /* Binaire <-> hexa */
    // Si 16 paquets ou moins : on affiche le bloc binaire ↔ hexa.
    if(ni.length+nf.length<=16){
      // top = ligne du haut : les paquets de 4 bits séparés par des espaces (avec une virgule avant la partie fractionnaire).
      var top=ni.join("   ")+(nf.length?" , "+nf.join("   "):"");
      // bot = ligne du dessous : le chiffre hexa de chaque paquet, aligné sous les bits.
      var bot=ni.map(function(q){return parseInt(q,2).toString(16).toUpperCase().padStart(4)}).join("   ")+(nf.length?"   "+nf.map(function(q){return parseInt(q,2).toString(16).toUpperCase().padStart(4)}).join("   "):"");
      // Ajoute au html le bloc « Binaire ↔ hexa » : ligne du haut, ligne du dessous et une phrase d'explication.
      html+='<div><h3><span class="cvb-bin">Binaire</span> ↔ <span class="cvb-hex">hexa</span> : paquets de 4 bits</h3><pre>'+top+'\n'+bot+'\n<span class="cvb-muted">Avant la virgule on complète à gauche, après la virgule on complète à droite.</span></pre></div>';
    // Fin du « si ».
    }
    // Si la conversion ne tombe pas juste : on ajoute une note expliquant que le résultat est coupé à 32 bits.
    if(!b.exact)html+='<p class="cvb-muted" style="font-size:.85rem">« … » : la conversion ne tombe pas juste. Le résultat est coupé à 32 bits (8 chiffres hexa) après la virgule.</p>';
    // Affiche tout le html construit dans la zone du calcul détaillé.
    steps.innerHTML=html;
  // Fin de render.
  }

  /* Tableau perso : chaque ligne est stockée en "numérateur/dénominateur" */
  // key(v) = transforme une valeur en texte « numérateur/dénominateur » (pour la sauvegarder).
  function key(v){return v.n+"/"+v.d;}
  // unkey(s) = fait l'inverse : relit un texte « n/d » et recrée la valeur exacte.
  function unkey(s){var p=String(s).split("/");return {n:BigInt(p[0]),d:BigInt(p[1]||"1")};}
  // rows = lignes du tableau perso ; on essaie de les relire depuis le coffre-fort (localStorage) ; en cas d'erreur on ignore.
  var rows;try{rows=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  // defaults() = renvoie la liste de départ : chaque nombre de DEFAULTS converti puis écrit en « n/d ».
  function defaults(){return DEFAULTS.map(function(s){return key(parse("dec",s))});}
  // Si rien de valide n'a été sauvegardé (ce n'est pas une liste), on prend la liste de départ.
  if(!Array.isArray(rows))rows=defaults();
  // save() = sauvegarde rows dans le coffre-fort (transformé en texte avec JSON.stringify) ; ignore les erreurs.
  function save(){try{localStorage.setItem(KEY,JSON.stringify(rows))}catch(e){}}
  // renderTable() = redessine le tableau perso.
  function renderTable(){
    // tb = le corps du tableau (tbody) dans la page.
    var tb=$("cvb-tbody");
    // Si le tableau est vide : on affiche une ligne d'explication et on s'arrête (return).
    if(!rows.length){tb.innerHTML='<tr><td colspan="4" class="cvb-muted">Tableau vide : convertis un nombre puis clique « Ajouter au tableau ».</td></tr>';return;}
    // Sinon : on copie la liste (slice), on la trie par valeur croissante (comparaison de fractions par produit en croix), puis map transforme chaque valeur en une ligne de tableau :
    tb.innerHTML=rows.slice().sort(function(a,b){a=unkey(a);b=unkey(b);var x=a.n*b.d,y=b.n*a.d;return x<y?-1:x>y?1:0}).map(function(k){
      // v = la valeur exacte de cette ligne.
      var v=unkey(k);
      // La ligne <tr> : la valeur en décimal, binaire, hexa (3 cellules colorées) et un bouton ✕ pour supprimer.
      return '<tr data-v="'+k+'"><td class="cvb-dec">'+fmt(v,10)+'</td><td class="cvb-bin">'+fmt(v,2)+'</td><td class="cvb-hex">'+fmt(v,16)+'</td><td class="cvb-del"><button type="button" data-del="'+k+'" aria-label="Supprimer">✕</button></td></tr>';
    // Fin du map : join("") colle toutes les lignes ; le résultat devient le contenu du tableau.
    }).join("");
  // Fin de renderTable.
  }

  // À chaque frappe dans le champ décimal : update("dec").
  inDec.addEventListener("input",function(){update("dec")});
  // À chaque frappe dans le champ binaire : update("bin").
  inBin.addEventListener("input",function(){update("bin")});
  // À chaque frappe dans le champ hexa : update("hex").
  inHex.addEventListener("input",function(){update("hex")});
  // Quand on quitte le champ binaire (blur) et qu'il n'y a pas d'erreur : on le remet en forme (paquets de 4).
  inBin.addEventListener("blur",function(){if(cur!==null&&!err.textContent)inBin.value=fmt(cur,2)});
  // Au clic dans le tableau (e = infos sur le clic) :
  $("cvb-tbody").addEventListener("click",function(e){
    // d = le bouton ✕ cliqué (closest cherche l'élément le plus proche ayant data-del), ou rien.
    var d=e.target.closest("[data-del]");
    // Si c'est un ✕ : on retire cette ligne (filter garde les autres), on sauvegarde, on redessine le tableau et on s'arrête.
    if(d){rows=rows.filter(function(r){return r!==d.dataset.del});save();renderTable();return;}
    // tr = la ligne du tableau cliquée, ou rien.
    var tr=e.target.closest("tr[data-v]");
    // Si c'est une ligne : on charge sa valeur dans le convertisseur et on fait défiler la page en douceur jusqu'à l'outil.
    if(tr){setVal(unkey(tr.dataset.v));root.scrollIntoView({behavior:"smooth",block:"start"});}
  // Fin de la recette du clic.
  });
  // Au clic sur « Ajouter au tableau » :
  $("cvb-add").addEventListener("click",function(){
    // Si rien n'est saisi : message d'erreur et on s'arrête.
    if(cur===null){err.textContent="Entre d'abord un nombre valide.";return;}
    // k = valeur sous forme « n/d » ; si elle n'est pas déjà dans rows (indexOf < 0), on l'ajoute (push) et on sauvegarde ; puis on redessine le tableau.
    var k=key(cur);if(rows.indexOf(k)<0){rows.push(k);save();}renderTable();
  // Fin de la recette.
  });
  // Au clic sur « Effacer » : on vide les 3 champs, cur redevient rien, on efface l'erreur, on redessine et on met le curseur dans le champ décimal.
  $("cvb-clear").addEventListener("click",function(){inDec.value=inBin.value=inHex.value="";cur=null;err.textContent="";render();inDec.focus();});
  // Au clic sur « Remettre les exemples » : rows = liste de départ, on sauvegarde, on redessine le tableau.
  $("cvb-reset").addEventListener("click",function(){rows=defaults();save();renderTable();});
  // Pour chaque petit bouton d'exemple (42, 255...) : au clic on charge sa valeur (data-v), lue comme un nombre décimal.
  root.querySelectorAll(".cvb-chips button").forEach(function(btn){btn.addEventListener("click",function(){setVal(parse("dec",btn.dataset.v))})});

  // ref = tableau de référence 0 à 15 : pour chaque k on fabrique une case avec k en décimal, en binaire sur 4 chiffres et en hexa.
  var ref="";for(var k=0;k<16;k++)ref+='<div><span class="cvb-dec">'+k+'</span><span class="cvb-bin">'+k.toString(2).padStart(4,"0")+'</span><span class="cvb-hex">'+k.toString(16).toUpperCase()+'</span></div>';
  // Affiche ce tableau de référence dans la page.
  $("cvb-ref").innerHTML=ref;

  /* Pas de valeur par défaut : les champs sont vides au chargement */
  // Premier affichage : on dessine le calcul détaillé (vide) et le tableau perso.
  render();renderTable();
// Fin de la recette lancée immédiatement : })() = « et lance-la maintenant ».
})();
