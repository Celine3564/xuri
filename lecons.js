"use strict";
/* Contenu des leçons.
   Phrase : [français, basque annoté, pièges facultatifs]
   =mot  auxiliaire ou verbe conjugué     *mot  verbe
   mot?  mot facultatif                   a_b   mots qui restent collés
   #mot  mot à trouver dans l'exercice à trou (sinon : l'auxiliaire)
   !     à la fin : ordre fixe
   Mot : [basque demandé, français, variante du Sud] */

const ELK = "https://elkarhizkuntzak.eus/ikaslearen-gunea/bakarkagunea/?saila=";

// Variantes acceptées partout (Sud, ou autre mot courant)
const SYN = {
  ttipia:["txikia","tipia","kipia"], pollita:["polita"], pollitak:["politak"], akitua:["nekatua","unatua"], eria:["gaixoa","gaixo","eri"], eriak:["gaixoak","gaixo","eri"],
  kontent:["pozik","kontentu"], horiek:["hauek"], mutikoa:["mutila"], mutikoak:["mutilak"], neskek:["neskatoek","neskatilek"], etorri:["jin"], etortzen:["jiten"], etorriko:["jinen","jinen"], etor:["jin"],
  hark:["berak"], hura:["bera"], goxokiak:["gozokiak","bonbonak"], nago:["naiz"], zaude:["zara"], dago:["da"], gaude:["gara"], daude:["dira"],
  amatxi:["amona","amama"], amatxik:["amonak","amamak"], amatxiri:["amonari","amamari"], amatxirekin:["amonarekin","amamarekin"], amatxiren:["amonaren","amamaren"], aitatxi:["aitona","aitita"], aitatxiri:["aitonari","aititari"],
  gatua:["katua"], merkatura:["azokara"], zakurra:["txakurra"], zakurrarekin:["txakurrarekin"], auzoarekin:["auzokoarekin","bizilagunarekin"], auzoari:["auzokoari","bizilagunari"], nirekin:["enekin"], mintzatu:["mintzatua"], gelditu:["egon"],
  haurra:["umea"], haurrak:["umeak"], haurrek:["umeek"], haurrari:["umeari"], jostatzen:["jolasten"], idazten:["izkiriatzen"],
  joanen:["joango"], eginen:["egingo"], janen:["jango"], gutuna:["eskutitza"], igorri:["bidali"], eskaini:["oparitu"], egia:["hegia"], erran:["esan"],
  autorik:["kotxerik"], autoa:["kotxea"], euritakoa:["aterkia"], nintzenean:["nintzelarik"], idek:["ireki","zabal"], isil:["ixil"], haragirik:["okelarik"]
};

const UNITES = [
{ t:"Être et avoir", b:"Bakarka 1", p:"p. 25 à 75", au:["1.1&unitatea=4","1.18 Zer nahi duzu? (IPAR)"], l:[
  { t:"Naiz, zara, da", r:"Avec IZAN, le sujet (NOR) ne prend pas de -k.",
    n:"<p>IZAN décrit : qui je suis, comment je suis.</p><p class='eu'>naiz, zara, da, gara, zarete, dira</p><p>À la forme négative, <b>ez</b> et le verbe passent devant : <span class='eu'>Zu ez zara eria.</span></p>",
    m:[["pollita","joli","polita"],["ttipia","petit","txikia"],["kontent","content","pozik"],["akitua","fatigué","nekatua"],["eria","malade","gaixoa"],["irakaslea","l'enseignant",""]],
    ph:[["Je suis fatiguée.","Ni? akitua =naiz"],["La maison est petite.","Etxea ttipia =da"],["Nous sommes contents.","Gu? kontent =gara"],["Tu n'es pas malade.","Zu? ez =zara eria"],["Les fleurs sont jolies.","Loreak pollitak =dira"],["Ils sont enseignants.","Haiek? irakasleak =dira"]] },
  { t:"NOR ou NORK ?", r:"Celui qui fait l'action sur quelque chose (NORK) prend un -k.",
    n:"<p>Avec UKAN, celui qui agit porte un <b>-k</b> :</p><p><span class='eu'>Mutikoak sagarra jan du.</span><br>Le garçon a mangé la pomme.</p><p>Sans complément d'objet, on garde IZAN et NOR :</p><p><span class='eu'>Mutikoa etorri da.</span><br>Le garçon est venu.</p>",
    m:[["ogia","le pain",""],["sagarra","la pomme",""],["mutikoa","le garçon","mutila"],["neska","la fille",""],["erosi","acheter",""],["jan","manger",""]],
    ph:[["J'ai acheté le pain.","Nik? ogia *erosi =dut"],["Le garçon a mangé la pomme.","#Mutikoak sagarra *jan =du","Mutikoa,Mutikoari"],["Les filles ont vu la maison.","Neskek etxea *ikusi =dute"],["Le garçon est venu.","#Mutikoa *etorri =da","Mutikoak,Mutikoari"],["Tu n'as pas mangé le pain.","Zuk? ez =duzu ogia *jan"],["Nous avons vu la fille.","Guk? neska *ikusi =dugu"]] },
  { t:"Un ou plusieurs : dut, ditut", r:"Quand l'objet est au pluriel, l'auxiliaire prend -it- : dut devient ditut.",
    n:"<p>UKAN s'accorde aussi avec l'objet.</p><p><span class='eu'>Giltza galdu dut.</span> J'ai perdu la clé.<br><span class='eu'>Giltzak galdu ditut.</span> J'ai perdu les clés.</p><p class='eu'>ditut, dituzu, ditu, ditugu, dituzue, dituzte</p>",
    m:[["liburua","le livre",""],["giltza","la clé",""],["goxokia","le bonbon","gozokia"],["irakurri","lire",""],["galdu","perdre",""],["saldu","vendre",""]],
    ph:[["J'ai lu les livres.","Nik? liburuak *irakurri =ditut","dut,dituzte"],["Tu as perdu les clés.","Zuk? giltzak *galdu =dituzu","duzu,ditut"],["Les enfants ont mangé les bonbons.","Haurrek goxokiak *jan =dituzte","dute,ditu"],["Elle a vendu les fleurs.","Hark? loreak *saldu =ditu","du,dituzte"],["Nous n'avons pas lu les livres.","Guk? ez =ditugu liburuak *irakurri","dugu,dituzue"],["J'ai perdu la clé.","Nik? giltza *galdu =dut","ditut,du"]] } ]},

{ t:"Les lieux et les gens", b:"Bakarka 1", p:"p. 83 à 172 et 219", au:["1.2&unitatea=12","2.15 Geltokira (IPAR)"], l:[
  { t:"Où ? NON", r:"NON (où) : on ajoute -an ou -n au nom. Etxean, à la maison.",
    n:"<p><span class='eu'>Non dago?</span> Où est-il ?</p><p>mendia, <span class='eu'>mendian</span><br>etxea, <span class='eu'>etxean</span></p><p>EGON : <span class='eu'>nago, zaude, dago, gaude, zaudete, daude</span></p><p>Au Nord, tu entendras aussi IZAN : <span class='eu'>etxean naiz</span>.</p>",
    m:[["sukaldea","la cuisine",""],["herria","le village",""],["eskola","l'école",""],["mendia","la montagne",""],["ohea","le lit",""],["gatua","le chat","katua"]],
    ph:[["Je suis à la maison.","Ni? etxean =nago"],["Mamie est dans la cuisine.","Amatxi sukaldean =dago"],["Les enfants sont à l'école.","Haurrak eskolan =daude"],["Nous sommes à la montagne.","Gu? #mendian =gaude","mendira,mendia"],["Tu n'es pas au lit.","Zu? ez =zaude ohean"],["Le chat est à la maison.","Gatua #etxean =dago","etxera,etxetik"]] },
  { t:"Vers où, d'où ? NORA, NONDIK", r:"NORA : -ra (vers). NONDIK : -tik (depuis).",
    n:"<p><span class='eu'>Nora zoaz?</span> Où vas-tu ?<br><span class='eu'>Nondik zatoz?</span> D'où viens-tu ?</p><p>herrira, <b>au</b> village<br>herritik, <b>du</b> village</p><p>JOAN : <span class='eu'>noa, zoaz, doa, goaz, zoazte, doaz</span><br>ETORRI : <span class='eu'>nator, zatoz, dator, gatoz, zatozte, datoz</span></p><p>Ici, on parle de maintenant, pas d'une habitude.</p>",
    m:[["merkatua","le marché","azoka"],["hondartza","la plage",""],["hiria","la ville",""],["eliza","l'église",""],["lana","le travail",""],["aitatxi","papi","aitona"]],
    ph:[["Je vais au village.","Ni? #herrira =noa","herrian,herritik"],["Où vas-tu ?","Nora =zoaz!"],["Nous venons de la maison.","Gu? #etxetik =gatoz","etxera,etxean"],["Papi va au marché.","Aitatxi merkatura =doa"],["Les enfants viennent de l'école.","Haurrak eskolatik =datoz"],["Je ne vais pas à la plage.","Ni? ez =noa hondartzara"]] },
  { t:"Avec qui ? NOREKIN", r:"NOREKIN (avec qui) : -arekin au singulier. Nirekin, zurekin, gurekin.",
    n:"<p>zakurra, <span class='eu'>zakurrarekin</span> : avec le chien<br>amatxi, <span class='eu'>amatxirekin</span> : avec mamie</p><p class='eu'>nirekin, zurekin, harekin, gurekin, zuekin, haiekin</p><p>Au Nord, on entend aussi <span class='eu'>enekin</span> pour <span class='eu'>nirekin</span>.</p>",
    m:[["laguna","l'ami",""],["zakurra","le chien","txakurra"],["auzoa","le voisin",""],["gelditu","rester",""],["mintzatu","parler","hitz egin"],["joan","aller",""]],
    ph:[["Je suis allée au village avec toi.","Ni? #zurekin herrira *joan =naiz","zuri,zure"],["L'enfant est resté avec mamie.","Haurra amatxirekin *gelditu =da"],["Nous sommes venus avec le chien.","Gu? #zakurrarekin *etorri =gara","zakurrari,zakurraren"],["J'ai parlé avec le voisin.","Ni? auzoarekin *mintzatu =naiz"],["Elle n'est pas venue avec moi.","Hura? ez =da nirekin *etorri"],["Les amis sont allés à la plage avec nous.","Lagunak gurekin hondartzara *joan =dira"]] } ]},

{ t:"Chaque jour, maintenant, demain", b:"Bakarka 1", p:"p. 181 à 191 et 223", au:["1.2&unitatea=13","2.19 Itziarren eguna (IPAR)"], l:[
  { t:"D'habitude : -tzen", r:"Pour une habitude, le verbe prend -ten ou -tzen : edaten dut, je bois (d'habitude).",
    n:"<p>edan, <span class='eu'>edaten</span><br>joan, <span class='eu'>joaten</span><br>prestatu, <span class='eu'>prestatzen</span></p><p><span class='eu'>Edan dut</span> : j'ai bu.<br><span class='eu'>Edaten dut</span> : je bois, d'habitude.</p>",
    m:[["goizero","chaque matin",""],["egunero","chaque jour",""],["beti","toujours",""],["afaria","le dîner",""],["haragia","la viande","okela"],["prestatu","préparer",""]],
    ph:[["Je bois du café chaque matin.","Nik? goizero kafea *#edaten =dut","edan,edanen"],["Tu lis toujours.","Zuk? beti *irakurtzen =duzu"],["Les enfants vont à l'école chaque matin.","Haurrak goizero eskolara *#joaten =dira","joan,joanen"],["Papa prépare toujours le dîner.","Aitak beti afaria *prestatzen =du"],["Nous ne mangeons pas de viande.","Guk? ez =dugu haragirik *jaten"],["Elle vient chaque jour.","Hura? egunero *#etortzen =da","etorri,etorriko"]] },
  { t:"En ce moment : ari", r:"Être en train de : verbe en -t(z)en + ari + IZAN. Pour la météo : ari du.",
    n:"<p><span class='eu'>Idazten ari naiz.</span> Je suis en train d'écrire.</p><p>Avec <b>ari</b>, on utilise IZAN, même s'il y a un objet :</p><p><span class='eu'>Irratia entzuten ari gara.</span></p><p>Exception, la météo :</p><p><span class='eu'>Euria ari du.</span> Il pleut.</p>",
    m:[["euria","la pluie",""],["elurra","la neige",""],["idatzi","écrire",""],["entzun","écouter",""],["jostatu","jouer","jolastu"],["lo egin","dormir",""]],
    ph:[["L'enfant est en train de jouer.","Haurra *jostatzen_ari =da"],["Je suis en train d'écrire.","Ni? *idazten_ari =naiz","dut,nago"],["Il pleut.","Euria *ari =du","dira,naiz"],["Nous sommes en train d'écouter la radio.","Gu? irratia *entzuten_ari =gara","dugu,gaude"],["Que fais-tu en ce moment ?","Zertan *ari =zara!"],["Ils ne sont pas en train de dormir.","Haiek? ez =dira *lo_egiten_ari"]] },
  { t:"Demain : le futur", r:"Futur : -ko (etorriko). Après un -n, le Nord dit -en : joanen, eginen, janen.",
    n:"<p>etorri, <span class='eu'>etorriko</span><br>saldu, <span class='eu'>salduko</span></p><p>Verbes en -n :</p><table><tr><th></th><th>Au Nord</th><th>Au Sud</th></tr><tr><td>joan</td><td class='eu'>joanen</td><td>joango</td></tr><tr><td>egin</td><td class='eu'>eginen</td><td>egingo</td></tr></table>",
    m:[["bihar","demain",""],["laster","bientôt",""],["gaur","aujourd'hui",""],["erosketak","les courses",""],["egin","faire",""],["hasi","commencer",""]],
    ph:[["Demain, j'irai au marché.","Ni? bihar merkatura *#joanen =naiz","joan,joaten"],["Nous ferons les courses.","Guk? erosketak *eginen =ditugu","dugu,dituzte"],["Tu mangeras la pomme.","Zuk? sagarra *janen =duzu"],["L'amie viendra bientôt.","Laguna laster *#etorriko =da","etorri,etortzen"],["Je ne vendrai pas la maison.","Nik? ez =dut etxea *salduko"],["Ils achèteront le pain.","Haiek? ogia *erosiko =dute"]] } ]},

{ t:"Donner, raconter, expliquer", b:"Bakarka 1", p:"p. 108, 143, 176 et 199 à 203", au:["1.2&unitatea=14","2.27 Iñakiren oparia (IPAR)"], l:[
  { t:"À qui ? Diot, dio", r:"NORI (à qui) : -ari. L'auxiliaire dit tout : di (le) + o (à lui) + t (moi).",
    mo:[["Je le lui ai (donné)",["di","o","t"],["zki","zu"]],["Nous le lui avons (donné)",["di","o","gu"],["zki","te"]]],
    n:"<p><span class='eu'>Nik Anari lorea eskaini diot.</span><br>J'ai offert la fleur à Ana.</p><p><b>di</b> : la fleur (NOR)<br><b>o</b> : à elle (NORI)<br><b>t</b> : moi (NORK)</p><p class='eu'>diot, diozu, dio, diogu, diozue, diote</p>",
    m:[["amatxi","mamie","amona"],["oparia","le cadeau",""],["gutuna","la lettre",""],["igorri","envoyer","bidali"],["erran","dire","esan"],["egia","la vérité",""]],
    ph:[["J'ai offert la fleur à Ana.","Nik? Anari lorea *eskaini =diot"],["Mamie a donné le cadeau à l'enfant.","Amatxik #haurrari oparia *eman =dio","haurra,haurrak"],["Tu as envoyé la lettre à papi.","Zuk? aitatxiri gutuna *igorri =diozu"],["Je n'ai pas offert le livre à Ana.","Nik? Anari ez =diot liburua *eskaini"],["Nous avons montré la maison à l'ami.","Guk? lagunari etxea *erakutsi =diogu"],["Ils ont dit la vérité au voisin.","Haiek? auzoari egia *erran =diote"]] },
  { t:"Plusieurs choses : dizkiot", r:"Si on donne plusieurs choses, on ajoute -zki- : diot devient dizkiot.",
    mo:[["Je les lui ai (donnés)",["di","zki","o","t"],["gu","te"]],["Ils les lui ont (donnés)",["di","zki","o","te"],["zu","t"]]],
    n:"<p><span class='eu'>Haurrari liburua eman diot.</span> Un livre.<br><span class='eu'>Haurrari liburuak eman dizkiot.</span> Des livres.</p><p class='eu'>dizkiot, dizkiozu, dizkio, dizkiogu, dizkiozue, dizkiote</p>",
    m:[["haurra","l'enfant","umea"],["lorea","la fleur",""],["argazkia","la photo",""],["eman","donner",""],["erakutsi","montrer",""],["eskaini","offrir",""]],
    ph:[["J'ai donné les livres à l'enfant.","Nik? haurrari liburuak *eman =dizkiot","diot,dizkio"],["Nous avons donné les fleurs au voisin.","Guk? auzoari loreak *eman =dizkiogu","diogu,dizkiote"],["Tu as montré les photos à mamie.","Zuk? amatxiri argazkiak *erakutsi =dizkiozu","diozu,dizkiot"],["Ils ont donné les clés au voisin.","Haiek? auzoari giltzak *eman =dizkiote","diote,dizkio"],["La mère n'a pas donné les bonbons à l'enfant.","Amak haurrari ez =dizkio goxokiak *eman","dio,dizkiote"],["J'ai envoyé la lettre à l'ami.","Nik? lagunari gutuna *igorri =diot","dizkiot,dio"]] },
  { t:"Parce que, quand, que", r:"À la fin du verbe : -lako (parce que), -nean (quand), -la (que).",
    n:"<p>da, <span class='eu'>delako</span> : parce qu'il est<br>da, <span class='eu'>denean</span> : quand il est<br>da, <span class='eu'>dela</span> : qu'il est</p><p>Avec <b>dut</b>, le t devient da : <span class='eu'>dudanean</span>, <span class='eu'>dudalako</span>.</p><p>Au Nord, on dit aussi <span class='eu'>-larik</span> pour « quand », et <span class='eu'>bait-</span> pour « car ».</p>",
    m:[["hortza","la dent",""],["mina","la douleur",""],["galdegin","demander","galdetu"],["zergatik","pourquoi",""],["noiz","quand",""],["zintzoa","sage",""]],
    ph:[["Elle est restée à la maison parce qu'elle est malade.","Hura? etxean *gelditu =da eria_#delako","dela,denean"],["Je suis contente parce que tu es venu.","Ni? kontent =naiz etorri_#zarelako","zarela,zarenean"],["Quand je viens, le chien est content.","etortzen_#naizenean zakurra kontent =da","naizelako,naizela"],["Quand je mange une pomme, j'ai mal aux dents.","sagarra_jaten_#dudanean hortzetan min =dut","dudalako,dudala"],["Elle a dit qu'elle viendra.","Hark? *erran =du etorriko_#dela","delako,denean"],["L'enfant a dit que la maison est jolie.","Haurrak *erran =du etxea_pollita_#dela","delako,den"]] } ]},

{ t:"Avoir besoin, devoir", b:"Bakarka 2, unité 1", p:"p. 30 à 32", au:["2.1&unitatea=1","01.05 Bihar oporrak (IPAR)"], l:[
  { t:"Behar + un nom", r:"Behar + nom = avoir besoin de. Toujours avec UKAN.",
    n:"<p><span class='eu'>Dirua behar dut.</span> J'ai besoin d'argent.</p><p>Au pluriel : <span class='eu'>Giltzak behar ditut.</span></p><p>À la forme négative, le nom prend <b>-ik</b> ou <b>-rik</b> : <span class='eu'>Ez dut dirurik behar.</span></p>",
    m:[["dirua","l'argent",""],["laguntza","l'aide",""],["ura","l'eau",""],["denbora","le temps (qui passe)",""],["autoa","la voiture","kotxea"],["beharra","le besoin",""]],
    ph:[["J'ai besoin d'argent.","Nik? dirua *behar =dut","naiz,ditut"],["Tu as besoin d'aide.","Zuk? laguntza *behar =duzu","zara,dituzu"],["L'enfant a besoin d'eau.","#Haurrak ura *behar =du","Haurra,Haurrari"],["Nous n'avons pas besoin de voiture.","Guk? ez =dugu #autorik *behar","autoa,autoak"],["Ils ont besoin des clés.","Haiek? giltzak *behar =dituzte","dute,dira"],["De quoi as-tu besoin ?","Zer *behar =duzu!","zara,da"]] },
  { t:"Behar + un verbe", r:"Verbe + behar = devoir. Toujours avec UKAN, même avec joan ou etorri.",
    n:"<p><span class='eu'>Etxera joan behar dut.</span><br>Je dois aller à la maison.</p><p>Seul, <b>joan</b> demande IZAN. Avec <b>behar</b>, on passe à UKAN.</p><p>Tournure impersonnelle, avec IZAN :</p><p><span class='eu'>Zer egin behar da?</span> Que faut-il faire ?</p>",
    m:[["lan egin","travailler",""],["ikasi","apprendre",""],["garbitu","nettoyer",""],["euskara","le basque",""],["irratia","la radio",""],["edan","boire",""]],
    ph:[["Je dois aller à la maison.","Nik? etxera *joan_behar =dut","naiz,noa"],["Tu dois boire de l'eau.","Zuk? ura *edan_behar =duzu","zara,dituzu"],["Nous devons nettoyer la cuisine.","Guk? sukaldea *garbitu_behar =dugu","gara,ditugu"],["Ils doivent apprendre le basque.","Haiek? euskara *ikasi_behar =dute","dira,dituzte"],["Elle ne doit pas travailler aujourd'hui.","Hark? ez =du gaur *lan_egin_behar","da,ditu"],["Que faut-il faire ?","Zer *egin_behar =da!","dut,dira"]] },
  { t:"Beharko, behar izan", r:"Futur : beharko. Passé composé : behar izan. Habitude : behar izaten.",
    n:"<p><span class='eu'>Giltza beharko dut.</span> J'aurai besoin de la clé.<br><span class='eu'>Giltza behar izan dut.</span> J'ai eu besoin de la clé.<br><span class='eu'>Giltza behar izaten dut.</span> J'ai besoin de la clé, d'habitude.</p>",
    m:[["euritakoa","le parapluie","aterkia"],["gero","plus tard",""],["etxea","la maison",""],["atzo","hier",""]],
    ph:[["J'aurai besoin du parapluie.","Nik? euritakoa *#beharko =dut","behar,izan"],["Nous avons eu besoin d'aide.","Guk? laguntza *behar_#izan =dugu","izaten,izanen"],["J'ai besoin de la voiture chaque jour.","Nik? egunero autoa *behar_#izaten =dut","izan,izanen"],["Tu devras venir plus tard.","Zuk? gero *etorri_#beharko =duzu","behar,izan"],["Elle a dû rester à la maison.","Hark? etxean *gelditu_behar_#izan =du","izaten,izanen"],["Nous n'aurons pas besoin d'argent.","Guk? ez =dugu dirurik *#beharko","behar,izaten"]] } ]},

{ t:"Hier, avant, et donner un ordre", b:"Bakarka 2, unité 2", p:"p. 35 à 47", au:["2.1&unitatea=2","01.08 Non ibili zinen atzo? (IPAR)"], l:[
  { t:"J'étais : nintzen", r:"IZAN au passé : nintzen, zinen, zen, ginen, zineten, ziren.",
    n:"<table><tr><td>naiz</td><td class='eu'>nintzen</td></tr><tr><td>zara</td><td class='eu'>zinen</td></tr><tr><td>da</td><td class='eu'>zen</td></tr><tr><td>gara</td><td class='eu'>ginen</td></tr><tr><td>zarete</td><td class='eu'>zineten</td></tr><tr><td>dira</td><td class='eu'>ziren</td></tr></table>",
    m:[["gaztea","jeune",""],["zaharra","vieux",""],["bakarrik","seul",""],["lehen","avant",""],["hotza","froid",""],["beroa","chaud",""]],
    ph:[["J'étais petite.","Ni? ttipia =nintzen","naiz,zen"],["Tu étais seul.","Zu? bakarrik =zinen","zara,ziren"],["Hier, j'étais fatiguée.","Ni? atzo akitua =nintzen","naiz,ginen"],["Les livres étaient vieux.","Liburuak zaharrak =ziren","dira,zen"],["Nous n'étions pas malades.","Gu? ez =ginen eriak","gara,zinen"],["Mamie était jeune.","Amatxi gaztea =zen","da,ziren"]] },
  { t:"Joan nintzen ou joaten nintzen ?", r:"Une fois : joan nintzen. Une habitude passée : joaten nintzen.",
    n:"<p>Une seule fois, hier :</p><p><span class='eu'>Atzo dendara joan nintzen.</span><br>Hier, je suis allée au magasin.</p><p>Souvent, avant :</p><p><span class='eu'>Dendara joaten nintzen.</span><br>J'allais au magasin.</p><p>« Quand j'étais » : <span class='eu'>nintzenean</span>, ou <span class='eu'>nintzelarik</span> au Nord.</p>",
    m:[["denda","le magasin",""],["iaz","l'an dernier",""],["berandu","tard",""],["jaiki","se lever",""]],
    ph:[["Hier, je suis allée au magasin.","Ni? atzo dendara *#joan =nintzen","joaten,joanen"],["Quand j'étais petite, j'allais à la maison de mamie.","ttipia_nintzenean amatxiren_etxera *#joaten =nintzen","joan,joanen"],["L'an dernier, nous sommes restés à la maison.","Gu? iaz etxean *gelditu =ginen","gara,ziren"],["Avant, les enfants venaient chaque jour.","Haurrak lehen egunero *#etortzen =ziren","etorri,etorriko"],["Hier, tu n'es pas venu.","Zu? atzo ez =zinen *etorri","zara,ziren"],["Elle se levait tard.","Hura? berandu *#jaikitzen =zen","jaiki,jaikiko"]] },
  { t:"Entre ! Lis ! L'impératif", r:"Verbe sans terminaison + zaitez (IZAN) ou ezazu, itzazu (UKAN).",
    n:"<p>On enlève la terminaison : sartu, <span class='eu'>sar</span> ; irakurri, <span class='eu'>irakur</span>.</p><p>Sans objet : <span class='eu'>Sar zaitez!</span><br>Un objet : <span class='eu'>Liburua irakur ezazu!</span><br>Plusieurs : <span class='eu'>Liburuak irakur itzazu!</span></p><p>Interdire : <span class='eu'>Ez ezazu etxea sal!</span></p>",
    m:[["sartu","entrer",""],["ideki","ouvrir","ireki"],["atea","la porte",""],["isildu","se taire",""]],
    ph:[["Entre dans la maison.","Etxera *sar =zaitez","ezazu,itzazu"],["Lis le livre.","Liburua *irakur =ezazu","itzazu,zaitez"],["Ouvre la porte.","Atea *idek =ezazu","itzazu,zaitez"],["Achète les pommes.","Sagarrak *eros =itzazu","ezazu,zaitez"],["Ne vends pas la maison.","ez =ezazu etxea *sal","itzazu,zaitez"],["Ne viens pas demain.","ez =zaitez bihar *etor","ezazu,itzazu"]] } ]}
];
