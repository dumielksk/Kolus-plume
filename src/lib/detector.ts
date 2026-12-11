// Détecteur de tics d'écriture IA en français (règles du skill humaniseur-fr).
// Fonctionne entièrement dans le navigateur : l'analyse gratuite n'envoie rien au serveur.
export type Rule = { w: number; n: string; c: string; re: RegExp };
export type Range = { s: number; e: number; w: number; n: string; c: string };
export type Extra = { w: number; n: string; c: string };
export type Analysis = { ranges: Range[]; extra: Extra[]; words: number; score: number };

const L='(?<![\\p{L}\\p{N}])',R='(?![\\p{L}\\p{N}])';
const W=(list: string[])=>new RegExp(L+'(?:'+list.join('|')+')'+R,'giu');

export const RULES: Rule[]=[
 {w:3,n:"Opposition « ce n'est pas X, c'est Y »",c:"Énonce directement Y, sans réfuter une idée que personne n'a avancée.",re:/(?:ce n['’]est pas|ce n['’]était pas|il ne s['’]agit pas|ce ne sont pas)[^.!?\n]{1,90}?[,;.:]\s*(?:c['’]est|c['’]était|mais|il s['’]agit|ce sont|il|elle)\s/giu},
 {w:3,n:"Opposition « non seulement… mais »",c:"Garde seulement l'idée principale, ou deux faits reliés simplement.",re:/non seulement[^.!?\n]{1,90}?mais/giu},
 {w:3,n:"Formule pseudo-profonde",c:"Remplace par l'affirmation concrète.",re:W(["au fond","en réalité","la vraie question","le vrai défi","le vrai enjeu","une vraie opportunité","une véritable opportunité","l['’]angle à creuser","au cœur (?:du|de la|des)","force est de constater","loin d['’]être"])},
 {w:3,n:"Phrase de chute",c:"Supprime-la si elle répète ; garde-la si elle ajoute un fait.",re:W(["tout est dit","c['’]est là toute la différence","le message est clair","une leçon à retenir","et c['’]est là que","rien de moins","ni plus ni moins"])},
 {w:3,n:"Annonce avant le propos",c:"Commence directement par le propos.",re:W(["plongeons","explorons ensemble","voici ce qu['’]il faut savoir","voici pourquoi","concrètement, pour (?:toi|vous)","soyons honnêtes","décryptage","sans plus attendre","dans cet article, nous"])},
 {w:3,n:"Objection imaginaire",c:"Supprime si l'objection n'apparaît nulle part ailleurs.",re:W(["entendons-nous bien","je ne dis pas que","certains diront","on pourrait être tenté","détrompez-vous"])},
 {w:3,n:"Reste de chatbot",c:"Supprime l'emballage, garde le contenu.",re:W(["bien sûr ?!","excellente question","bonne question","j['’]espère que cela","n['’]hésitez pas","souhaitez-vous","voulez-vous que je","tu veux que je","je peux aussi","en tant qu['’](?:ia|intelligence artificielle)","à ma connaissance","selon les informations disponibles"])},
 {w:2,n:"Importance gonflée",c:"Garde le fait, retire la portée inventée.",re:W(["marque un tournant","témoigne d['’]une?","témoigne de","reflète une tendance","ouvre la voie","empreinte durable","l['’]avenir s['’]annonce","joue un rôle (?:clé|essentiel|crucial|majeur|déterminant)","s['’]inscri(?:t|vent) dans","une belle aventure","plus que jamais"])},
 {w:2,n:"Formule de remplissage",c:"Supprime ou dis la chose directement.",re:W(["il est important de (?:noter|souligner|rappeler)","il convient de (?:noter|souligner)","il est essentiel de","en somme","en définitive","en conclusion","dans un monde où","à l['’]ère d[eu]"])},
 {w:2,n:"Autorité anonyme",c:"Nomme la source, ou retire l'affirmation.",re:W(["les experts","de nombreuses études","des études montrent","selon les spécialistes","les spécialistes s['’]accordent"])},
 {w:2,n:"Langage publicitaire",c:"Dis simplement ce qu'est la chose.",re:W(["niché(?:e|s)?","à couper le souffle","riche patrimoine","de renom","large éventail","incontournable(?:s)?"])},
 {w:2,n:"Participe présent décoratif",c:"Garde le fait, supprime l'ajout non étayé.",re:/,\s(?:soulignant|reflétant|contribuant|témoignant|illustrant|favorisant|renforçant|permettant ainsi)/giu},
 {w:1,n:"Vocabulaire IA",c:"Remplace par un mot plus précis, surtout s'il y en a plusieurs.",re:W(["crucial(?:e|es|aux)?","essentiel(?:le|les|s)?","primordial(?:e|es|aux)?","véritable(?:s)?","levier(?:s)?","synergie(?:s)?","écosystème(?:s)?","holistique(?:s)?","robuste(?:s)?","optimiser","favoriser","renforcer","mettre en lumière","mettre en exergue","booster","révolutionn(?:er|e|ent)","de manière significative","paysage (?:numérique|actuel|sanitaire)","enjeux","défis","transformer"])},
 {w:1,n:"Vocabulaire de consultant",c:"Dis ce que le mot désigne concrètement.",re:W(["positionnement","proposition de valeur","actionnable(?:s)?","scalable(?:s)?","porteu(?:r|se)","pistes? solides?"])},
 {w:1,n:"Connecteur en cascade",c:"Supprime la plupart : l'enchaînement suffit souvent.",re:/(?:^|[.!?]\s+)(?:De plus|En outre|Par ailleurs|Ainsi|En effet|Enfin|Notamment)\s*,/gmu},
 {w:1,n:"Verbe allongé",c:"Préfère « est » ou « a ».",re:W(["se positionne comme","s['’]impose comme","constitue (?:un|une)","représente (?:un|une)","dispose d['’]une?","bénéficie d['’]une?"])},
 {w:2,n:"Gras décoratif",c:"Retire le gras ; écris en prose si l'étiquette n'apporte rien.",re:/\*\*[^*\n]{1,50}\*\*\s*:?/gu},
 {w:2,n:"Émoji ou flèche décorative",c:"Supprime la décoration.",re:/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}→➡️✅]/gu},
];

export function analyse(text: string): Analysis {
  const ranges: Range[]=[];
  for(const r of RULES){
    r.re.lastIndex=0;let m: RegExpExecArray|null;
    while((m=r.re.exec(text))){ if(!m[0])break;
      let s=m.index,e=m.index+m[0].length;
      const lead=m[0].match(/^[\s.!?,]+/); if(lead)s+=lead[0].length;
      ranges.push({s,e,w:r.w,n:r.n,c:r.c});
    }
  }
  const words=(text.match(/[\p{L}\p{N}'’-]+/gu)||[]).length;
  const extra: Extra[]=[];
  const dashes=(text.match(/[—–]/g)||[]).length, paras=Math.max(1,text.split(/\n\s*\n/).filter(p=>p.trim()).length);
  if(dashes>paras) extra.push({w:2,n:"Tirets en excès",c:`${dashes} tirets pour ${paras} paragraphe(s). En français le tiret d'incise est correct, mais pas à chaque phrase.`});
  const triads=(text.match(/[\p{L}-]+, [\p{L}-]+,? et [\p{L}-]+/gu)||[]).length;
  if(triads>=2) extra.push({w:2,n:"Triades répétées",c:`${triads} énumérations en trois. Garde trois éléments seulement si le sujet en a vraiment trois.`});
  const sents=text.split(/(?<=[.!?])\s+/).map(s=>(s.match(/[\p{L}\p{N}]+/gu)||[]).length).filter(n=>n>2);
  if(sents.length>=6){const mean=sents.reduce((a,b)=>a+b,0)/sents.length;const sd=Math.sqrt(sents.reduce((a,b)=>a+(b-mean)**2,0)/sents.length);
    if(sd/mean<0.35) extra.push({w:2,n:"Rythme uniforme",c:`Les phrases font presque toutes ${Math.round(mean)} mots. Alterne phrases courtes et longues.`});}
  if(/\?\s*$/.test(text.trim())&&words>60) extra.push({w:1,n:"Question finale",c:"Finis sur la dernière information utile, sauf si la suite dépend vraiment d'une réponse."});
  const pts=ranges.reduce((a,r)=>a+r.w,0)+extra.reduce((a,x)=>a+x.w*1.5,0);
  const density=words?pts/words*100:0;
  const score=words<15?0:Math.min(100,Math.round(100*(1-Math.exp(-density/6))));
  return {ranges,extra,words,score};
}


export function verdict(score: number): { label: string; tone: "ok" | "warn" | "bad" } {
  if (score < 25) return { label: "Naturel", tone: "ok" };
  if (score < 50) return { label: "Quelques tics", tone: "warn" };
  if (score < 75) return { label: "Sonne IA", tone: "bad" };
  return { label: "Très IA", tone: "bad" };
}
