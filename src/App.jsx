import { useState, useEffect, useCallback, useRef } from "react";

const MODULES = [
  {
    id: 1,
    title: "Fondamentaux blockchain & crypto",
    icon: "◈",
    color: "#185FA5",
    accent: "#E6F1FB",
    lessons: [
      { title: "Consensus & registres distribués", content: "Les DLT (Distributed Ledger Technologies) sont le socle technique. Maîtrisez les différences entre Proof of Work et Proof of Stake, la notion de finalité des transactions, et les compromis du trilemme blockchain (décentralisation, sécurité, scalabilité). En cabinet, vous devez pouvoir expliquer à un CFO pourquoi une blockchain est différente d'une base de données partagée." },
      { title: "Smart contracts & EVM", content: "Un smart contract est du code auto-exécutable déployé on-chain. L'EVM (Ethereum Virtual Machine) est l'environnement d'exécution dominant. Comprenez les concepts de gas fees, d'immutabilité, et les patterns d'upgradabilité (proxy patterns). C'est le moteur technique de tout stablecoin." },
      { title: "Wallets & custody institutionnelle", content: "Hot wallets vs cold wallets, multi-signature, MPC (Multi-Party Computation). En contexte Big 4, focalisez-vous sur les solutions de custody institutionnelle : Fireblocks, Anchorage, Copper. La custody est souvent le premier sujet abordé par les clients corporate." },
      { title: "Écosystème L1/L2 & tokenisation", content: "Ethereum, Solana, Polygon, Arbitrum, Base — chaque chaîne a ses trade-offs. Les stablecoins circulent massivement sur les L2 (coûts réduits). La tokenisation d'actifs utilise les stablecoins comme unité de règlement. Standards clés : ERC-20 (fungible), ERC-3643 (compliant securities)." }
    ],
    flashcards: [
      { q: "Quelle est la différence fondamentale entre PoW et PoS en termes de sécurité économique ?", a: "PoW sécurise le réseau par le coût énergétique du minage (attaque = surpasser 51% de la puissance de calcul). PoS sécurise par le capital immobilisé en staking (attaque = contrôler 33% du stake, avec risque de slashing). PoS est moins énergivore mais concentre le pouvoir vers les plus gros détenteurs." },
      { q: "Pourquoi les gas fees sont-ils un enjeu critique pour les stablecoins ?", a: "Un transfert de 10$ en USDC qui coûte 15$ de gas est économiquement absurde. C'est pourquoi les stablecoins migrent massivement vers les L2 (Arbitrum, Base, Polygon) où les frais sont < 0.01$. Le gas impacte directement le business case des paiements cross-border." },
      { q: "Qu'est-ce qu'un proxy pattern et pourquoi est-ce important pour les stablecoins ?", a: "Un proxy pattern sépare la logique du contrat (implémentation) de son adresse de stockage (proxy). Cela permet de mettre à jour le code d'un stablecoin sans changer l'adresse du token. Circle utilise ce pattern pour USDC — essentiel pour corriger des bugs ou ajouter des fonctionnalités de compliance." },
      { q: "Quelle est la différence entre custody MPC et multi-sig ?", a: "Multi-sig requiert M-sur-N signatures de clés privées distinctes (visible on-chain). MPC distribue des fragments de clé entre plusieurs parties — la clé complète n'existe jamais en un seul point, et la transaction on-chain ressemble à une signature simple. MPC offre plus de flexibilité et de confidentialité." },
      { q: "Que signifie la 'finalité' d'une transaction et pourquoi cela compte pour les stablecoins ?", a: "La finalité est le moment où une transaction devient irréversible. Sur Bitcoin ~60 min (6 blocs), Ethereum ~13 min (2 epochs). Pour un paiement corporate en stablecoins, la finalité détermine quand le bénéficiaire peut considérer le paiement comme reçu — enjeu majeur en trade finance." }
    ]
  },
  {
    id: 2,
    title: "Types de stablecoins",
    icon: "◎",
    color: "#0F6E56",
    accent: "#E1F5EE",
    lessons: [
      { title: "Fiat-collateralized (USDC, USDT)", content: "Modèle dominant (~90% du marché). Chaque token est adossé 1:1 à des réserves en fiat ou équivalent (T-Bills, dépôts bancaires). USDC (Circle) mise sur la transparence et la compliance. USDT (Tether) domine par le volume mais soulève des questions de transparence. PYUSD (PayPal) marque l'entrée des big tech." },
      { title: "Crypto-collateralized (DAI/USDS)", content: "MakerDAO (rebrandé Sky) émet DAI/USDS via surcollatéralisation en crypto. Ratio typique : 150%. Si la valeur du collatéral baisse, liquidation automatique. Modèle décentralisé mais complexe. Dépendance aux oracles pour le prix du collatéral." },
      { title: "Algorithmiques & leçons de UST/Luna", content: "Les stablecoins algorithmiques maintiennent le peg par des mécanismes de mint/burn sans collatéral suffisant. L'effondrement de UST/Luna en mai 2022 (~40Mds$ évaporés) est le cas d'école. FRAX a pivoté vers un modèle hybride. En conseil, c'est un cas de risk management incontournable." },
      { title: "Dépôts tokenisés & frontière MNBC", content: "JPM Coin (Kinexys), EURCV (SG-Forge), Fnality : les banques tokenisent la monnaie de banque commerciale. Ce n'est pas un stablecoin au sens strict mais ça remplit la même fonction. La frontière avec les CBDC (e-CNY, euro numérique) s'estompe." }
    ],
    flashcards: [
      { q: "USDC et USDT ont le même modèle. Quelles sont les 3 différences clés à connaître pour un client ?", a: "1) Transparence : USDC publie des attestations mensuelles (Deloitte), Tether est moins transparent. 2) Régulation : Circle est régulé aux US (state money transmitter), Tether est basé aux BVI. 3) Composition des réserves : USDC = T-Bills + cash, USDT a historiquement inclus du commercial paper et des prêts. Tether domine le volume (60%+), Circle domine l'institutionnel." },
      { q: "Expliquez le mécanisme de depeg de UST/Luna en 3 étapes.", a: "1) UST perd son ancrage suite à des ventes massives sur Curve. 2) Le protocole mint massivement du LUNA pour absorber la pression vendeuse sur UST (mécanisme d'arbitrage). 3) L'hyperinflation de LUNA effondre son prix, ce qui détruit le mécanisme de stabilisation → spirale de la mort. Leçon : un peg purement algorithmique sans réserves suffisantes est intrinsèquement fragile." },
      { q: "Quelle est la différence entre un stablecoin et un dépôt tokenisé (ex: JPM Coin) ?", a: "Un stablecoin est émis par une entité non-bancaire et adossé à des réserves. Un dépôt tokenisé représente un dépôt bancaire sur blockchain — il est couvert par la garantie des dépôts et le bilan de la banque. Régulièrement, le stablecoin est un instrument e-money, le dépôt tokenisé reste de la monnaie de banque commerciale." },
      { q: "Qu'est-ce que la surcollatéralisation et pourquoi DAI l'utilise ?", a: "Pour emprunter 100$ de DAI, il faut déposer ~150$ d'ETH en collatéral. Le surplus (50%) absorbe la volatilité du collatéral crypto. Si le ratio tombe sous un seuil (ex: 120%), liquidation automatique. C'est le prix à payer pour un stablecoin décentralisé sans réserves fiat." },
      { q: "Pourquoi FRAX est-il qualifié de 'hybride' ?", a: "FRAX a évolué d'un modèle partiellement algorithmique vers un modèle quasi entièrement collatéralisé (>95% de collatéral réel). Il combine des réserves crypto + fiat avec un mécanisme algorithmique résiduel. Post-UST, le marché a sanctionné le modèle purement algorithmique." }
    ]
  },
  {
    id: 3,
    title: "Mécanismes techniques",
    icon: "⬡",
    color: "#D85A30",
    accent: "#FAECE7",
    lessons: [
      { title: "Mint / Burn & mécanismes de peg", content: "Le mint (création) et burn (destruction) de tokens sont les opérations fondamentales. Pour un fiat-backed : l'utilisateur dépose des USD → l'émetteur mint des USDC. L'arbitrage maintient le peg : si USDC < 1$, les arbitrageurs achètent du USDC et le redeem à 1$ auprès de Circle. Comprenez les scénarios de depeg." },
      { title: "Gestion des réserves", content: "La composition des réserves est le nerf de la guerre : T-Bills US (sans risque, liquide), cash en banque (risque de contrepartie — cf. SVB), reverse repo. La ségrégation (bankruptcy-remote) est critique. Le reporting (mensuel chez Circle, trimestriel chez Tether) conditionne la confiance du marché." },
      { title: "Oracles & price feeds", content: "Les oracles (Chainlink, Pyth, API3) transmettent les prix du monde réel vers la blockchain. Essentiels pour les stablecoins crypto-backed (liquidation) et la DeFi. Risques : manipulation d'oracle, latence, MEV (Maximal Extractable Value). Un oracle compromis peut provoquer des liquidations en cascade." },
      { title: "Architecture SC & interopérabilité", content: "Proxy patterns, access control (OpenZeppelin), pause mechanisms, blacklisting d'adresses (OFAC compliance). Le cross-chain est critique : CCTP (Circle) permet le transfert natif d'USDC entre chaînes. Les bridges génériques (Wormhole, LayerZero) posent des risques de sécurité majeurs (hacks > 2Mds$)." }
    ],
    flashcards: [
      { q: "Un client demande : 'Comment USDC maintient-il son prix à 1$ ?' Répondez simplement.", a: "Mécanisme d'arbitrage : si USDC s'échange à 0.99$, un arbitrageur achète du USDC sur le marché, le redeem à 1$ auprès de Circle (qui brûle le token et rend 1 USD). Profit = 0.01$/token. Si USDC = 1.01$, l'arbitrageur dépose 1 USD chez Circle, reçoit 1 USDC, le vend à 1.01$. Ces forces ramènent le prix vers 1$." },
      { q: "Quel événement de mars 2023 a causé un depeg de l'USDC et quelle leçon en tirer ?", a: "La faillite de Silicon Valley Bank (SVB) où Circle détenait 3.3Mds$ de réserves. USDC a chuté à ~0.87$. Leçon : même un stablecoin 'safe' porte un risque de contrepartie bancaire. Depuis, Circle a diversifié ses partenaires bancaires et augmenté la part en T-Bills. La ségrégation bankruptcy-remote est devenue un sujet prioritaire." },
      { q: "Qu'est-ce que le CCTP de Circle et pourquoi remplace-t-il les bridges ?", a: "Cross-Chain Transfer Protocol : burn l'USDC sur la chaîne source, mint du USDC natif sur la chaîne destination. Pas de wrapped token, pas de pool de liquidité, pas de risque de bridge. Circle joue le rôle d'attestation. C'est plus sûr mais centralisé (dépendance à Circle)." },
      { q: "Pourquoi la fonction 'blacklist' d'un smart contract stablecoin est-elle controversée mais nécessaire ?", a: "Elle permet à l'émetteur de geler des adresses (sanctions OFAC, blanchiment). USDC et USDT l'ont utilisée pour geler des fonds volés et des adresses sanctionnées (Tornado Cash). Controversée car elle contredit la décentralisation, mais nécessaire pour la conformité réglementaire et l'adoption institutionnelle." },
      { q: "Comment un oracle Chainlink fonctionne-t-il pour un stablecoin crypto-backed ?", a: "Réseau de nœuds indépendants qui agrègent les prix depuis plusieurs exchanges (Binance, Coinbase…). Médiane pondérée = prix on-chain. Mise à jour quand le prix dévie de >0.5% ou après un heartbeat (ex: 1h). Si l'oracle est manipulé, des positions peuvent être liquidées à tort ou le peg peut être faussé — d'où l'importance des mécanismes de circuit breaker." }
    ]
  },
  {
    id: 4,
    title: "Réglementation & compliance",
    icon: "§",
    color: "#993556",
    accent: "#FBEAF0",
    lessons: [
      { title: "MiCA — le cadre européen", content: "Le règlement MiCA (Markets in Crypto-Assets) est le cadre le plus structuré au monde. Titre III = ART (Asset-Referenced Tokens), Titre IV = EMT (E-Money Tokens = stablecoins). Exigences : licence EMI/banque, réserves ségrégées, whitepaper, capital minimum, reporting. Entrée en vigueur juin 2024. Les stablecoins non-EUR sont plafonnés en volume (200M€/jour)." },
      { title: "Le patchwork réglementaire US", content: "Aux US, pas de cadre fédéral unifié. SEC (securities ?), CFTC (commodities ?), OCC (banks), state licenses (money transmitter). Projets de loi : Stablecoin TRUST Act, Clarity for Payment Stablecoins Act. Circle opère sous licences state-by-state. Le débat Congrès est en cours — un consultant doit suivre les évolutions." },
      { title: "AML / KYC / CFT & Travel Rule", content: "5ème et 6ème directives anti-blanchiment (UE), Bank Secrecy Act (US). La Travel Rule (FATF Rec. 16) exige le partage d'informations sur l'émetteur et le bénéficiaire pour les transferts > 1000€. Solutions techniques : Notabene, Chainalysis. Le screening sanctions (OFAC, EU sanctions lists) est obligatoire." },
      { title: "Juridictions clés & CBDC", content: "UK (FCA), Singapour (MAS), Suisse (FINMA), EAU (VARA/ADGM), Hong Kong (HKMA) — chaque juridiction a son approche. Les CBDC (e-CNY, euro numérique) sont des concurrents publics aux stablecoins. Comprendre le positionnement CBDC vs stablecoins est essentiel pour les recommandations stratégiques." }
    ],
    flashcards: [
      { q: "Quelle est la différence entre un EMT et un ART sous MiCA ?", a: "EMT (E-Money Token) = stablecoin adossé à une seule monnaie fiat (ex: USDC, EURC). Émis par un EMI ou une banque. ART (Asset-Referenced Token) = adossé à un panier d'actifs (ex: un panier EUR+USD+or). Exigences plus strictes pour les ART (capital, gouvernance, restrictions si 'significatif'). En pratique, la majorité des stablecoins sont des EMT." },
      { q: "Un client veut émettre un stablecoin EUR. Quelles licences lui faut-il sous MiCA ?", a: "Il lui faut une licence EMI (Electronic Money Institution) ou être un établissement de crédit agréé. Étapes : whitepaper notifié à l'autorité compétente, programme d'activité, preuve de réserves ségrégées, capital minimum, plan de continuité, plan de rachat, dispositif AML. Délai estimé : 6-12 mois." },
      { q: "Qu'impose la Travel Rule pour un transfert de 5000€ en USDC entre deux exchanges ?", a: "L'exchange émetteur doit transmettre à l'exchange bénéficiaire : nom de l'émetteur, numéro de compte/wallet, adresse/date de naissance/identifiant. Le bénéficiaire doit vérifier ces infos. Pour les transferts > 1000€ en UE (règlement TFR). Solutions techniques : protocoles comme Notabene, Sygna, ou TRISA." },
      { q: "Pourquoi MiCA plafonne-t-il les stablecoins non-EUR à 200M€/jour de transactions ?", a: "Pour protéger la souveraineté monétaire de la zone euro. Si l'USDC devenait le principal moyen de paiement en Europe, cela donnerait un pouvoir monétaire de facto aux US. Le plafond (200M€/jour ou 1M de transactions/jour) vise les stablecoins 'significatifs'. En pratique, cela pourrait forcer les émetteurs à créer des versions EUR." },
      { q: "En quoi l'euro numérique (CBDC) est-il un concurrent des stablecoins ?", a: "L'euro numérique serait émis par la BCE, sans risque de crédit, cours légal, gratuit pour les usages de base. Mais : pas programmable (pas de smart contract natif), plafond de détention (~3000€), pas d'intérêt. Les stablecoins restent plus flexibles pour la DeFi, le cross-border et la programmabilité. Les deux coexisteront probablement." }
    ]
  },
  {
    id: 5,
    title: "Risques & risk management",
    icon: "△",
    color: "#A32D2D",
    accent: "#FCEBEB",
    lessons: [
      { title: "Risque de depeg", content: "Scénarios de perte d'ancrage : bank run (retrait massif), crise de liquidité des réserves, perte de confiance. Cas SVB/USDC (mars 2023), UST/Luna (mai 2022), Tether en 2018-2019. Pour un consultant, savoir modéliser les scénarios de depeg et leurs impacts sur le bilan d'un client est différenciant." },
      { title: "Risque de contrepartie", content: "Chaîne de dépendances : émetteur → dépositaire des réserves → banques partenaires → blockchain. Chaque maillon est un point de risque. L'analyse de la solidité financière de l'émetteur (Circle, Tether), de ses banques (cf. SVB), et de son modèle de ségrégation est fondamentale pour le risk advisory." },
      { title: "Risque smart contract & audit", content: "Bugs, exploits, reentrancy attacks, oracle manipulation. Les plus grands hacks crypto sont des exploits de smart contracts ou de bridges (>2Mds$ en 2022). Les audits (Trail of Bits, OpenZeppelin, Certik) sont nécessaires mais pas suffisants. Comprendre la portée et les limites d'un audit est essentiel." },
      { title: "Risque systémique & opérationnel", content: "USDT représente >60% du marché — un depeg de Tether serait systémique pour toute la crypto. Interconnexion DeFi : les stablecoins sont le collatéral de nombreux protocoles. Risques opérationnels : blacklisting, censure, freeze functions, key management, single points of failure." }
    ],
    flashcards: [
      { q: "Listez 5 types de risques spécifiques aux stablecoins pour un framework de risk assessment.", a: "1) Risque de depeg (perte d'ancrage). 2) Risque de contrepartie (émetteur, banques, dépositaires). 3) Risque smart contract (bug, exploit, upgrade malveillant). 4) Risque réglementaire (changement de classification, sanctions). 5) Risque de concentration (dépendance à un seul stablecoin/émetteur). Bonus : risque opérationnel (key management), risque de liquidité (capacity to redeem)." },
      { q: "Comment le depeg de l'USDC en mars 2023 illustre-t-il le risque de contrepartie ?", a: "Circle avait 3.3Mds$ chez SVB. Quand SVB a fait faillite, le marché a craint que Circle ne puisse honorer les redemptions 1:1. USDC a chuté à 0.87$. La FDIC a garanti tous les dépôts le dimanche → USDC est revenu à 1$. Leçon : un stablecoin 'sûr' peut dépéger si l'une de ses banques partenaires fait défaut. La diversification des contreparties est critique." },
      { q: "Qu'est-ce qu'une reentrancy attack et quel est son impact potentiel sur un stablecoin ?", a: "Un attaquant exploite une fonction qui fait un appel externe avant de mettre à jour son état interne. L'attaquant rappelle la fonction pendant l'exécution et draine les fonds. Pour un stablecoin, cela pourrait permettre de mint des tokens sans collatéral ou de vider les réserves on-chain. Le hack de The DAO (2016, 60M$) est le cas fondateur." },
      { q: "Pourquoi un depeg de Tether (USDT) serait-il systémique ?", a: "USDT = >60% du marché des stablecoins, ~100Mds$ de capitalisation. Il est la paire de trading dominante sur la plupart des exchanges. Un depeg provoquerait : (1) liquidations en cascade sur les protocoles DeFi qui utilisent USDT comme collatéral, (2) panique sur tous les stablecoins par contagion, (3) crise de liquidité sur les exchanges. Effet domino comparable à Lehman Brothers pour la crypto." },
      { q: "Quelle est la différence entre un audit de smart contract et une attestation de réserves ?", a: "Audit SC = revue du code source pour identifier des vulnérabilités techniques (bugs, exploits). Fait par des firmes spécialisées (Trail of Bits, OpenZeppelin). Attestation de réserves = vérification que les réserves existent et couvrent les tokens en circulation. Fait par un cabinet (Deloitte pour Circle). Ce n'est PAS un audit financier complet — la portée est limitée." }
    ]
  },
  {
    id: 6,
    title: "Comptabilité, audit & fiscalité",
    icon: "⊞",
    color: "#534AB7",
    accent: "#EEEDFE",
    lessons: [
      { title: "Traitement comptable IFRS / US GAAP", content: "Zone grise majeure. Un stablecoin est-il un instrument financier (IAS 32), un actif numérique (IAS 38), ou de la trésorerie (IAS 7) ? ASU 2023-08 (FASB) introduit la fair value pour les crypto-actifs. Sous IFRS, pas de norme spécifique — l'IFRIC pousse vers IAS 38 (intangible) mais le débat continue. En conseil, la classification comptable impacte les ratios financiers du client." },
      { title: "Proof of Reserves & attestation", content: "Les Proof of Reserves (PoR) utilisent des Merkle trees pour prouver que les réserves couvrent les tokens. Mazars (puis abandonné), Deloitte (Circle), Grant Thornton. La différence audit vs attestation est cruciale : une attestation a une portée limitée (existence des réserves à un instant T), un audit est plus complet. Le real-time attestation émerge (Chainlink PoR)." },
      { title: "Audit de smart contracts", content: "Méthodologies : revue manuelle du code, tests automatisés (fuzzing), vérification formelle (prouve mathématiquement l'absence de bugs). Comprendre un rapport d'audit, scorer les findings (critical/high/medium/low), évaluer la qualité de la remédiation. En Big 4, c'est un service à forte valeur ajoutée." },
      { title: "Fiscalité & contrôle interne", content: "La qualification fiscale varie : TVA sur les transactions, plus-values sur la cession, retenue à la source. En France, les stablecoins suivent le régime des actifs numériques (flat tax 30%). COSO framework appliqué aux opérations blockchain, SOC 1/2 reports, IT general controls adaptés, ségrégation des duties on-chain." }
    ],
    flashcards: [
      { q: "Un client détient 50M€ d'USDC en trésorerie. Comment le classifier en IFRS ?", a: "Pas de norme spécifique. Options : (1) Trésorerie/équivalent (IAS 7) — peu probable car USDC n'est pas émis par un État. (2) Actif financier (IFRS 9) — si considéré comme un droit contractuel de recevoir du cash. (3) Actif incorporel (IAS 38) — position conservatrice. L'impact est majeur : en IAS 38, pas de fair value en résultat (sauf perte de valeur), en IFRS 9, variations de juste valeur en P&L. Recommandez une note en annexe détaillant le choix." },
      { q: "Quelle est la portée exacte d'une 'attestation de réserves' vs un audit financier ?", a: "Attestation (ex: Circle/Deloitte) = vérification à un instant T que les réserves ≥ tokens en circulation. Portée limitée : pas de vérification des processus, pas de continuité, pas d'opinion sur les états financiers. Audit financier = opinion sur la fidélité des comptes annuels, incluant contrôle interne, continuité d'exploitation, respect des normes. L'attestation est un snapshot, l'audit est un film." },
      { q: "Comment le COSO framework s'applique-t-il à un émetteur de stablecoin ?", a: "Les 5 composantes s'adaptent : (1) Environnement de contrôle = gouvernance on-chain, rôles admin du smart contract. (2) Évaluation des risques = risques SC, contrepartie, depeg. (3) Activités de contrôle = multi-sig pour mint/burn, time-locks, rate limits. (4) Information = reporting des réserves, monitoring on-chain. (5) Pilotage = audits réguliers, bug bounties, incident response." },
      { q: "En quoi ASU 2023-08 change-t-il la donne pour les stablecoins en US GAAP ?", a: "ASU 2023-08 permet la comptabilisation en fair value des crypto-actifs (avant : modèle de coût avec impairment only, jamais de plus-value). Mais les stablecoins posent question : si la fair value est toujours ~1$, l'impact est neutre. L'enjeu est surtout la classification : si le stablecoin est considéré comme un instrument financier plutôt qu'un crypto-actif, ASU 2023-08 ne s'applique pas." },
      { q: "Un client veut un SOC 2 report pour son service de custody de stablecoins. Quels sont les Trust Service Criteria pertinents ?", a: "Les 5 critères TSC : (1) Sécurité — protection des clés privées, MPC, contrôle d'accès. (2) Disponibilité — uptime des systèmes de signing, disaster recovery. (3) Intégrité du traitement — les transactions sont correctement signées et broadcast. (4) Confidentialité — protection des données client. (5) Vie privée — si applicable. Focus sur les 3 premiers pour la custody. Exigence croissante des clients institutionnels." }
    ]
  },
  {
    id: 7,
    title: "Use cases & stratégie",
    icon: "◆",
    color: "#854F0B",
    accent: "#FAEEDA",
    lessons: [
      { title: "Paiements cross-border", content: "Le use case dominant. Comparatif : un virement SWIFT = 2-5 jours, 15-50$ de frais, opaque. Un transfert USDC = 2-15 secondes, <0.01$ de frais, traçable. Visa et Mastercard règlent déjà en USDC. Corridors émergents (Philippines, Nigeria, Mexique) où les stablecoins explosent pour les remittances." },
      { title: "DeFi & yield", content: "Les stablecoins sont le collatéral dominant en DeFi : lending (Aave, Compound, Morpho), liquidity pools (Uniswap, Curve), yield farming. La question client récurrente : 'd'où vient le rendement ?' Réponse : intérêts sur les prêts, frais de trading, et parfois des incentives token (non durables). Rendement typique : 3-8%." },
      { title: "Treasury management corporate", content: "Des entreprises utilisent les stablecoins pour : cash pooling international, paiement des fournisseurs cross-border, gestion de la liquidité intra-groupe. Avantages : instantanéité, disponibilité 24/7, réduction des intermédiaires. Enjeux : comptabilité, compliance, volatilité résiduelle, intégration ERP." },
      { title: "Trade finance & marchés tokenisés", content: "Lettres de crédit tokenisées, financement de supply chain, règlement DVP (Delivery vs Payment) en stablecoins. Les marchés de capitaux tokenisés (security tokens, fonds tokenisés) utilisent les stablecoins comme monnaie de règlement. Projets : Project Guardian (MAS), Project Mariana (BIS)." }
    ],
    flashcards: [
      { q: "Un directeur financier demande : 'Pourquoi utiliser l'USDC plutôt qu'un virement SWIFT pour payer nos fournisseurs en Asie ?' Que répondez-vous ?", a: "Arguments : (1) Vitesse : 2-15 sec vs 2-5 jours (2) Coût : <1$ vs 15-50$ par transaction (3) Disponibilité : 24/7/365 vs heures ouvrées (4) Transparence : traçabilité on-chain en temps réel. Mais nuancez : (1) Le fournisseur doit accepter/convertir (2) Enjeux de compliance (KYC/AML) (3) Comptabilité non standardisée (4) Pas de recours en cas d'erreur. Recommandation : POC sur un corridor spécifique." },
      { q: "Un client bancaire demande : 'Le yield DeFi à 5% sur USDC, c'est du risque ou du rendement réel ?' Répondez.", a: "C'est du rendement réel MAIS avec des risques spécifiques : (1) Le yield vient des intérêts payés par les emprunteurs on-chain (lending) ou des frais de trading (LP). (2) Risques : smart contract exploit, risque de liquidité (bank run sur le protocole), risque de contrepartie (emprunteurs insolvables). (3) Comparaison : le T-Bill rate est à ~5% aussi, sans risque SC. Le spread de rendement DeFi vs T-Bill rémunère les risques additionnels." },
      { q: "Qu'est-ce que le DVP (Delivery vs Payment) et comment les stablecoins le transforment ?", a: "DVP = le titre et le paiement sont échangés simultanément (pas de risque Herstatt). Traditionnellement, le settlement prend T+2 via des CSD. Avec les stablecoins + security tokens : atomic swap on-chain, settlement en temps réel, T+0. Projets pilotes : Project Guardian (MAS + JPM + DBS), Broadridge DLR. Impact : réduction du risque de contrepartie et libération de capital." },
      { q: "Comment les stablecoins s'intègrent-ils dans un cash pooling international ?", a: "Schéma : les filiales convertissent leurs devises locales en USDC → transfert instantané vers le pool central → la trésorerie centrale gère la liquidité globale → redistribution aux filiales selon les besoins. Avantages : élimine les comptes nostro/vostro, réduit le float, disponible 24/7. Enjeux : qualification comptable dans chaque juridiction, FX risk au moment de la conversion, intégration avec les TMS (Treasury Management Systems)." },
      { q: "Citez 3 projets institutionnels de stablecoins dans les marchés de capitaux.", a: "1) Project Guardian (MAS, Singapour) : JPMorgan, DBS, SBI testent le trading de forex et obligations tokenisées avec settlement en stablecoins. 2) Broadridge DLR : repo intraday en stablecoins, >1 trillion$ traité. 3) SG-Forge EURCV : obligations tokenisées de la BEI réglées en EURCV (stablecoin EUR de Société Générale). Ces projets prouvent la viabilité du modèle — les Big 4 les accompagnent." }
    ]
  },
  {
    id: 8,
    title: "Écosystème & acteurs clés",
    icon: "⬢",
    color: "#5F5E5A",
    accent: "#F1EFE8",
    lessons: [
      { title: "Émetteurs majeurs", content: "Circle (USDC/EURC) : régulé, transparent, partenaire Visa/Coinbase. Market cap ~30Mds$. Tether (USDT) : dominant (~100Mds$), controversé. Paxos : émetteur white-label (PYUSD pour PayPal, ex-BUSD). PayPal (PYUSD) : entrée big tech. Chaque émetteur a un business model basé sur le yield des réserves." },
      { title: "Initiatives bancaires", content: "JPMorgan Kinexys (ex-JPM Coin) : paiements interbancaires wholesale. SG-Forge (EURCV) : stablecoin EUR d'une banque systémique. Fnality : consortium de banques pour le settlement wholesale. Ces initiatives brouillent la frontière entre stablecoins et banking-as-usual — c'est le terrain de jeu naturel des Big 4." },
      { title: "Infrastructure & middleware", content: "Fireblocks : custody + orchestration institutionnelle. Circle APIs : mint/burn/transfer programmables. Stripe Crypto : intégration paiement stablecoin. Bridge : conversion fiat↔stablecoin. Chainalysis/Elliptic : analytics blockchain pour compliance. C'est la couche qui permet l'adoption enterprise." },
      { title: "Fintechs & adoption retail", content: "Revolut, Wise, Nubank intègrent progressivement les stablecoins. Use case dominant : les corridors de remittances (Philippines→US, Mexique→US). L'adoption retail passe par l'invisibilisation de la blockchain — l'utilisateur ne sait pas qu'il utilise un stablecoin." }
    ],
    flashcards: [
      { q: "Quel est le business model d'un émetteur de stablecoin comme Circle ?", a: "Modèle simple : Circle reçoit des USD → investit en T-Bills/money market → garde le yield. Avec 30Mds$ de réserves et un taux de ~5%, Circle génère ~1.5Mds$/an de revenus passifs. Les frais de mint/burn sont gratuits pour attirer le volume. Le modèle est donc : faire croître la market cap pour maximiser le yield sur les réserves. Circle est profitable depuis 2023 et prépare une IPO." },
      { q: "Comparez JPM Coin (Kinexys) et USDC en 3 points.", a: "1) Émetteur : JPM Coin = banque systémique (bilan JPMorgan), USDC = fintech régulée (Circle). 2) Accès : JPM Coin = fermé (clients JPM uniquement), USDC = ouvert (permissionless). 3) Cadre : JPM Coin = monnaie de banque commerciale (régulé comme dépôt), USDC = e-money token. JPM Coin sert le wholesale (règlements interbancaires, intraday repo), USDC sert l'écosystème crypto + paiements cross-border." },
      { q: "Pourquoi Fireblocks est-il devenu incontournable pour les institutions ?", a: "Fireblocks fournit : (1) Custody MPC (pas de single point of failure), (2) Orchestration des transactions (workflows d'approbation, policies), (3) Connectivité multi-chaîne (40+ blockchains), (4) Intégration DeFi native. Utilisé par 1800+ institutions (BNY Mellon, BNP Paribas). C'est le 'AWS de la crypto institutionnelle' — souvent le premier choix quand un client Big 4 veut opérer on-chain." },
      { q: "Qu'est-ce que Bridge et pourquoi c'est stratégique ?", a: "Bridge est une API de conversion fiat↔stablecoin (on/off ramp). Acquis par Stripe en 2024 pour ~1.1Mds$. Stratégique car : le point de friction #1 de l'adoption stablecoin est le passage fiat→crypto. Bridge résout ça en quelques lignes de code. Avec Stripe, chaque marchand Stripe pourrait potentiellement accepter/payer en stablecoins sans le savoir." },
      { q: "Comment l'adoption retail des stablecoins fonctionne-t-elle dans les corridors de remittances ?", a: "Exemple Philippines : un travailleur aux US achète de l'USDC via une app (ex: Coins.ph, GCash), envoie en 30 secondes et quasi-gratuitement, le bénéficiaire aux Philippines cash out en pesos via un agent local. Avantage vs Western Union : 0.5% de frais vs 7-10%, instantané vs 1-3 jours. La blockchain est invisible — l'UX ressemble à du Venmo/PayPal." }
    ]
  },
  {
    id: 9,
    title: "Compétences différenciantes Big 4",
    icon: "★",
    color: "#3C3489",
    accent: "#EEEDFE",
    lessons: [
      { title: "Due diligence stablecoin", content: "Framework de DD pour investir/partenariat avec un émetteur : (1) Réserves — composition, custody, ségrégation, reporting. (2) Technologie — audit SC, architecture, governance on-chain. (3) Compliance — licences, AML, sanctions screening. (4) Gouvernance — équipe, board, conflits d'intérêts. (5) Business model — unit economics, concentration clients, runway." },
      { title: "Business case d'émission", content: "Modélisation financière d'un projet d'émission : revenus (yield sur réserves × market cap projetée), coûts (compliance, infra blockchain, audit, personnel, licences), break-even analysis. Un stablecoin devient rentable quand la market cap atteint un seuil critique (~1-5Mds$ selon les coûts). C'est le livrable qui convainc un board." },
      { title: "Target Operating Model (TOM)", content: "Concevoir l'organisation d'un émetteur : front office (distribution, partenariats), middle office (risk, compliance), back office (treasury, ops). Processus clés : mint/burn workflow, KYC onboarding, reserve management, incident response. Tech stack : blockchain + custody + banking + monitoring. Modèle d'outsourcing." },
      { title: "Stratégie réglementaire & impact assessment", content: "Accompagner le choix de juridiction (MiCA, UK, Singapour), structuration de l'entité, dossier de licence. Évaluer l'impact des stablecoins sur le bilan d'une banque : ratios prudentiels (LCR, NSFR), traitement des réserves, exigences en capital. C'est le cœur de la proposition de valeur Big 4." }
    ],
    flashcards: [
      { q: "Vous devez structurer une due diligence sur Tether pour un client hedge fund. Quels sont les 5 red flags à investiguer ?", a: "1) Transparence des réserves : pas d'audit complet, seulement des attestations (portée limitée). 2) Juridiction : BVI, moins de supervision réglementaire. 3) Concentration : liens étroits avec Bitfinex (même actionnaires), conflits d'intérêts. 4) Historique : amendes SEC/CFTC, allégations de manipulation de marché. 5) Composition des réserves : historiquement du commercial paper opaque, amélioration récente vers T-Bills mais vérification indépendante limitée." },
      { q: "Modélisez le break-even d'un stablecoin EUR. Quelles hypothèses clés ?", a: "Revenus : market cap × yield des réserves (T-Bills EUR ~3.5%). Coûts fixes : licence EMI (~500K€), compliance team (~1M€/an), tech infrastructure (~2M€/an), audits (~500K€/an). Coûts variables : banking fees (~0.1% des flux), customer support. Break-even : ~4M€/an de coûts / 3.5% yield = ~115M€ de market cap minimum. Hypothèses sensibles : taux d'intérêt (si BCE baisse les taux, le break-even monte), vitesse d'adoption, réglementation." },
      { q: "Quelles sont les composantes clés d'un TOM pour un émetteur de stablecoin ?", a: "6 composantes : (1) Organisation & gouvernance — comités (risk, compliance, tech), ségrégation des rôles. (2) Processus métier — mint/burn, KYC, reserve management, incident response. (3) Tech stack — blockchain (multi-chain), custody (MPC), banking (core banking), monitoring (on-chain analytics). (4) Données & reporting — réserves, volumes, compliance. (5) Risques & contrôles — framework de risk appetite, KRI. (6) Modèle d'outsourcing — quoi garder interne (compliance, treasury) vs externaliser (custody, KYC)." },
      { q: "Comment un stablecoin impacte-t-il le LCR d'une banque qui l'émet ?", a: "Le LCR (Liquidity Coverage Ratio) = HQLA / Net Cash Outflows sur 30 jours. Si une banque émet un stablecoin : (1) Les réserves en T-Bills sont des HQLA Level 1 (positif). (2) Les tokens en circulation sont des passifs exigibles à vue (run-off rate élevé, négatif). (3) Le régulateur peut appliquer un run-off rate de 40-100% selon la stabilité estimée des détenteurs. Net : le LCR peut se dégrader si le run-off rate est conservateur. C'est un arbitrage réglementaire clé." },
      { q: "Un client banque veut lancer un stablecoin EUR sous MiCA. Structurez la recommandation en 4 workstreams.", a: "WS1 — Regulatory & licensing : dossier EMI/EMT, gap analysis vs MiCA Titre IV, whitepaper réglementaire, plan de rachat. WS2 — Operating model : TOM, processus mint/burn, reserve management policy, sélection custody provider. WS3 — Technology : smart contract design, audit, choix de blockchain(s), intégration core banking. WS4 — Go-to-market : business case, pricing, distribution (B2B vs B2C), partenariats exchanges/fintechs. Timeline : 12-18 mois. Budget estimé : 5-15M€ selon la complexité." }
    ]
  }
];

const ProgressBar = ({ value, max, color }) => (
  <div style={{ height: 4, background: "rgba(128,128,128,0.15)", borderRadius: 2, overflow: "hidden" }}>
    <div style={{ height: "100%", width: `${(value / max) * 100}%`, background: color, borderRadius: 2, transition: "width 0.4s ease" }} />
  </div>
);

const FlashCard = ({ card, index, total, onNext, onPrev, flipped, onFlip, onMark, marked }) => (
  <div style={{ perspective: 1000 }}>
    <div onClick={onFlip} style={{
      position: "relative", width: "100%", minHeight: 220, cursor: "pointer",
      transformStyle: "preserve-3d", transition: "transform 0.5s ease",
      transform: flipped ? "rotateY(180deg)" : "rotateY(0)"
    }}>
      <div style={{
        position: "absolute", inset: 0, backfaceVisibility: "hidden",
        background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: 12, padding: "28px 24px", display: "flex", flexDirection: "column", justifyContent: "center"
      }}>
        <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 12, letterSpacing: "0.05em" }}>QUESTION {index + 1}/{total}</div>
        <div style={{ fontSize: 15, lineHeight: 1.65, color: "var(--color-text-primary)" }}>{card.q}</div>
        <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginTop: 16 }}>Cliquez pour retourner</div>
      </div>
      <div style={{
        position: "absolute", inset: 0, backfaceVisibility: "hidden",
        transform: "rotateY(180deg)", background: "var(--color-background-secondary)",
        border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "28px 24px",
        display: "flex", flexDirection: "column", justifyContent: "flex-start", overflow: "auto"
      }}>
        <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 12, letterSpacing: "0.05em" }}>RÉPONSE</div>
        <div style={{ fontSize: 14, lineHeight: 1.7, color: "var(--color-text-primary)" }}>{card.a}</div>
      </div>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, gap: 8 }}>
      <button onClick={onPrev} disabled={index === 0}
        style={{ padding: "8px 16px", fontSize: 13, borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", color: "var(--color-text-secondary)", cursor: index === 0 ? "not-allowed" : "pointer", opacity: index === 0 ? 0.4 : 1 }}>
        Précédent
      </button>
      <button onClick={() => onMark(index)}
        style={{ padding: "8px 16px", fontSize: 13, borderRadius: 8, border: marked ? "1.5px solid #0F6E56" : "0.5px solid var(--color-border-secondary)", background: marked ? "#E1F5EE" : "transparent", color: marked ? "#085041" : "var(--color-text-secondary)", cursor: "pointer", fontWeight: marked ? 500 : 400, transition: "all 0.2s" }}>
        {marked ? "Acquis" : "Marquer acquis"}
      </button>
      <button onClick={onNext} disabled={index === total - 1}
        style={{ padding: "8px 16px", fontSize: 13, borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "transparent", color: "var(--color-text-secondary)", cursor: index === total - 1 ? "not-allowed" : "pointer", opacity: index === total - 1 ? 0.4 : 1 }}>
        Suivant
      </button>
    </div>
  </div>
);

export default function StablecoinAcademy() {
  const [view, setView] = useState("overview");
  const [activeModule, setActiveModule] = useState(null);
  const [activeTab, setActiveTab] = useState("learn");
  const [expandedLesson, setExpandedLesson] = useState(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] = useState(() => {
    const init = {};
    MODULES.forEach(m => { init[m.id] = { lessonsRead: [], cardsMarked: [] }; });
    return init;
  });

  const topRef = useRef(null);

  const openModule = (mod) => {
    setActiveModule(mod);
    setView("module");
    setActiveTab("learn");
    setExpandedLesson(null);
    setCardIndex(0);
    setFlipped(false);
  };

  const markLessonRead = (modId, lessonIdx) => {
    setProgress(p => {
      const mod = { ...p[modId] };
      if (!mod.lessonsRead.includes(lessonIdx)) mod.lessonsRead = [...mod.lessonsRead, lessonIdx];
      return { ...p, [modId]: mod };
    });
  };

  const toggleCardMarked = (modId, cardIdx) => {
    setProgress(p => {
      const mod = { ...p[modId] };
      if (mod.cardsMarked.includes(cardIdx)) {
        mod.cardsMarked = mod.cardsMarked.filter(i => i !== cardIdx);
      } else {
        mod.cardsMarked = [...mod.cardsMarked, cardIdx];
      }
      return { ...p, [modId]: mod };
    });
  };

  const totalLessons = MODULES.reduce((s, m) => s + m.lessons.length, 0);
  const totalCards = MODULES.reduce((s, m) => s + m.flashcards.length, 0);
  const doneL = Object.values(progress).reduce((s, p) => s + p.lessonsRead.length, 0);
  const doneC = Object.values(progress).reduce((s, p) => s + p.cardsMarked.length, 0);

  if (view === "overview") {
    return (
      <div ref={topRef} style={{ fontFamily: "var(--font-sans, system-ui)", maxWidth: 680, margin: "0 auto" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 4px", color: "var(--color-text-primary)" }}>Stablecoin Academy</h1>
          <p style={{ fontSize: 14, color: "var(--color-text-secondary)", margin: "0 0 16px" }}>Parcours de formation — 9 modules, {totalLessons} leçons, {totalCards} flash cards</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 8 }}>
            <div style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>Leçons complétées</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{doneL}<span style={{ fontSize: 14, fontWeight: 400, color: "var(--color-text-tertiary)" }}>/{totalLessons}</span></div>
              <ProgressBar value={doneL} max={totalLessons} color="#185FA5" />
            </div>
            <div style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>Flash cards acquises</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{doneC}<span style={{ fontSize: 14, fontWeight: 400, color: "var(--color-text-tertiary)" }}>/{totalCards}</span></div>
              <ProgressBar value={doneC} max={totalCards} color="#0F6E56" />
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {MODULES.map((m) => {
            const p = progress[m.id];
            const pctL = Math.round((p.lessonsRead.length / m.lessons.length) * 100);
            const pctC = Math.round((p.cardsMarked.length / m.flashcards.length) * 100);
            const done = pctL === 100 && pctC === 100;
            return (
              <div key={m.id} onClick={() => openModule(m)}
                style={{
                  background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)",
                  borderRadius: 12, padding: "16px 18px", cursor: "pointer",
                  transition: "border-color 0.15s, box-shadow 0.15s",
                  borderLeftWidth: 3, borderLeftColor: done ? "#0F6E56" : m.color,
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = m.color; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--color-border-tertiary)"; e.currentTarget.style.borderLeftColor = done ? "#0F6E56" : m.color; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 18, color: m.color }}>{m.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>Module {m.id}</span>
                  </div>
                  {done && <span style={{ fontSize: 11, background: "#E1F5EE", color: "#085041", padding: "2px 10px", borderRadius: 20, fontWeight: 500 }}>Terminé</span>}
                </div>
                <div style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 8 }}>{m.title}</div>
                <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--color-text-tertiary)" }}>
                  <span>{m.lessons.length} leçons · {pctL}%</span>
                  <span>{m.flashcards.length} flash cards · {pctC}%</span>
                </div>
                <div style={{ marginTop: 8 }}>
                  <ProgressBar value={p.lessonsRead.length + p.cardsMarked.length} max={m.lessons.length + m.flashcards.length} color={m.color} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const m = activeModule;
  const p = progress[m.id];

  return (
    <div ref={topRef} style={{ fontFamily: "var(--font-sans, system-ui)", maxWidth: 680, margin: "0 auto" }}>
      <button onClick={() => setView("overview")}
        style={{ background: "none", border: "none", color: "var(--color-text-secondary)", cursor: "pointer", fontSize: 13, padding: 0, marginBottom: 16, display: "flex", alignItems: "center", gap: 4 }}>
        ← Tous les modules
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
        <span style={{ fontSize: 22, color: m.color }}>{m.icon}</span>
        <div>
          <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>Module {m.id}</div>
          <h2 style={{ fontSize: 19, fontWeight: 500, margin: 0, color: "var(--color-text-primary)" }}>{m.title}</h2>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, margin: "16px 0 20px" }}>
        <button onClick={() => { setActiveTab("learn"); setFlipped(false); }}
          style={{
            padding: "8px 20px", fontSize: 13, borderRadius: 8, cursor: "pointer", fontWeight: 500,
            border: activeTab === "learn" ? `1.5px solid ${m.color}` : "0.5px solid var(--color-border-tertiary)",
            background: activeTab === "learn" ? m.accent : "transparent",
            color: activeTab === "learn" ? m.color : "var(--color-text-secondary)"
          }}>
          Leçons ({p.lessonsRead.length}/{m.lessons.length})
        </button>
        <button onClick={() => { setActiveTab("cards"); setCardIndex(0); setFlipped(false); }}
          style={{
            padding: "8px 20px", fontSize: 13, borderRadius: 8, cursor: "pointer", fontWeight: 500,
            border: activeTab === "cards" ? `1.5px solid ${m.color}` : "0.5px solid var(--color-border-tertiary)",
            background: activeTab === "cards" ? m.accent : "transparent",
            color: activeTab === "cards" ? m.color : "var(--color-text-secondary)"
          }}>
          Flash cards ({p.cardsMarked.length}/{m.flashcards.length})
        </button>
      </div>

      {activeTab === "learn" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {m.lessons.map((lesson, i) => {
            const isRead = p.lessonsRead.includes(i);
            const isOpen = expandedLesson === i;
            return (
              <div key={i}
                style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, overflow: "hidden", transition: "border-color 0.15s" }}>
                <div onClick={() => { setExpandedLesson(isOpen ? null : i); if (!isOpen) markLessonRead(m.id, i); }}
                  style={{ padding: "14px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: "50%",
                      background: isRead ? "#E1F5EE" : "var(--color-background-secondary)",
                      border: isRead ? "1.5px solid #0F6E56" : "0.5px solid var(--color-border-tertiary)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, color: isRead ? "#085041" : "var(--color-text-tertiary)", fontWeight: 500, flexShrink: 0
                    }}>
                      {isRead ? "✓" : i + 1}
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>{lesson.title}</span>
                  </div>
                  <span style={{ fontSize: 16, color: "var(--color-text-tertiary)", transform: isOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }}>▾</span>
                </div>
                {isOpen && (
                  <div style={{ padding: "0 16px 16px 48px", fontSize: 14, lineHeight: 1.7, color: "var(--color-text-secondary)" }}>
                    {lesson.content}
                  </div>
                )}
              </div>
            );
          })}
          {p.lessonsRead.length === m.lessons.length && (
            <div style={{ textAlign: "center", marginTop: 12 }}>
              <button onClick={() => { setActiveTab("cards"); setCardIndex(0); setFlipped(false); }}
                style={{ padding: "10px 24px", fontSize: 14, fontWeight: 500, borderRadius: 10, border: `1.5px solid ${m.color}`, background: m.accent, color: m.color, cursor: "pointer" }}>
                Passer aux flash cards →
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "cards" && (
        <div>
          <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
            {m.flashcards.map((_, i) => (
              <div key={i} onClick={() => { setCardIndex(i); setFlipped(false); }}
                style={{
                  width: 28, height: 28, borderRadius: 6, fontSize: 12, fontWeight: 500,
                  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                  background: p.cardsMarked.includes(i) ? "#E1F5EE" : cardIndex === i ? m.accent : "var(--color-background-secondary)",
                  color: p.cardsMarked.includes(i) ? "#085041" : cardIndex === i ? m.color : "var(--color-text-tertiary)",
                  border: cardIndex === i ? `1.5px solid ${m.color}` : p.cardsMarked.includes(i) ? "1.5px solid #0F6E56" : "0.5px solid var(--color-border-tertiary)"
                }}>
                {i + 1}
              </div>
            ))}
          </div>
          <FlashCard
            card={m.flashcards[cardIndex]}
            index={cardIndex}
            total={m.flashcards.length}
            flipped={flipped}
            onFlip={() => setFlipped(!flipped)}
            onNext={() => { setCardIndex(c => Math.min(c + 1, m.flashcards.length - 1)); setFlipped(false); }}
            onPrev={() => { setCardIndex(c => Math.max(c - 1, 0)); setFlipped(false); }}
            onMark={(idx) => toggleCardMarked(m.id, idx)}
            marked={p.cardsMarked.includes(cardIndex)}
          />
          {p.cardsMarked.length === m.flashcards.length && (
            <div style={{ textAlign: "center", marginTop: 20, padding: 16, background: "#E1F5EE", borderRadius: 10 }}>
              <div style={{ fontSize: 15, fontWeight: 500, color: "#085041", marginBottom: 4 }}>Module {m.id} terminé</div>
              <div style={{ fontSize: 13, color: "#0F6E56" }}>Toutes les flash cards sont acquises</div>
              {m.id < 9 && (
                <button onClick={() => openModule(MODULES[m.id])}
                  style={{ marginTop: 12, padding: "8px 20px", fontSize: 13, fontWeight: 500, borderRadius: 8, border: "1.5px solid #0F6E56", background: "white", color: "#085041", cursor: "pointer" }}>
                  Module suivant →
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
