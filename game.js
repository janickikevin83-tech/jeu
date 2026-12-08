const scene = document.getElementById("scene");
const hotspots = document.getElementById("hotspots");
const roomProgress = document.getElementById("room-progress");
const roomNumber = document.getElementById("room-number");
const roomTitle = document.getElementById("room-title");
const messageCard = document.querySelector(".journal-card");
const messageTitle = document.getElementById("message-title");
const messageText = document.getElementById("message");
const objectiveText = document.getElementById("objective-text");
const inventory = document.getElementById("inventory");
const inventoryEmpty = document.getElementById("inventory-empty");
const inventoryTip = document.getElementById("inventory-tip");
const itemCount = document.getElementById("item-count");
const clueList = document.getElementById("clue-list");
const noteCount = document.getElementById("note-count");
const codeForm = document.getElementById("code-form");
const codeInput = document.getElementById("code-input");
const formFeedback = document.getElementById("form-feedback");
const puzzleProgress = document.getElementById("puzzle-progress");

const items = [
  { id: "machete", name: "Machette", symbol: "╱" },
  { id: "key", name: "Clé ancienne", symbol: "⚿" },
  { id: "medallion", name: "Médaillon solaire", symbol: "✺" },
  { id: "mirrorShard", name: "Éclat de miroir", symbol: "◇" }
];

const roomNames = [
  "Le seuil englouti",
  "La galerie des glyphes",
  "La chambre des offrandes",
  "Le sanctuaire solaire"
];
const progressNames = ["Le seuil", "Les glyphes", "Les offrandes", "Le sanctuaire"];

const roomHotspots = [
  [
    { id: "backpack", label: "Sac abandonné", icon: "▤", className: "backpack" },
    { id: "vines", label: "Lianes", icon: "⌁", className: "vines" },
    { id: "key", label: "Clé ancienne", icon: "⚿", className: "key" },
    { id: "door", label: "Porte de pierre", icon: "⌑", className: "door" }
  ],
  [
    { id: "stele", label: "Stèle", icon: "▥", className: "stele" },
    { id: "mural", label: "Fresque", icon: "◉", className: "mural" },
    { id: "chest", label: "Coffre", icon: "▣", className: "chest" },
    { id: "door", label: "Porte intérieure", icon: "⌑", className: "door" }
  ],
  [
    { id: "inscription", label: "Mosaïque", icon: "▦", className: "mural" },
    { id: "rubble", label: "Débris", icon: "◇", className: "rubble" },
    { id: "sun-idol", label: "Idole solaire", icon: "✺", className: "idol idol-sun" },
    { id: "serpent-idol", label: "Idole serpent", icon: "∿", className: "idol idol-serpent" },
    { id: "jaguar-idol", label: "Idole jaguar", icon: "◈", className: "idol idol-jaguar" },
    { id: "passage", label: "Passage", icon: "⌑", className: "passage" }
  ],
  [
    { id: "final-mural", label: "Fresque", icon: "◉", className: "mural" },
    { id: "lens", label: "Socle du miroir", icon: "◇", className: "lens" },
    { id: "mirror-west", label: "Miroir ouest", icon: "◫", className: "mirror mirror-west" },
    { id: "mirror-jade", label: "Miroir de jade", icon: "◫", className: "mirror mirror-jade" },
    { id: "mirror-sun", label: "Miroir solaire", icon: "◫", className: "mirror mirror-sun" },
    { id: "exit", label: "Sortie", icon: "⌑", className: "passage" }
  ]
];

const initialMessage = {
  title: "Au cœur de la jungle",
  text: "La végétation a envahi ces ruines. Le temple semble verrouillé… fouille les environs."
};

const game = {
  room: 0,
  found: new Set(),
  selected: null,
  vinesCut: false,
  keyFound: false,
  readStele: false,
  readGlyphs: false,
  chestOpen: false,
  readOffering: false,
  mirrorFound: false,
  offeringSequence: [],
  lensInstalled: false,
  readFinalMural: false,
  mirrorSequence: [],
  escaped: false
};

function showMessage(title, text) {
  messageTitle.textContent = title;
  messageText.textContent = text;
  messageCard.classList.remove("is-updating");
  void messageCard.offsetWidth;
  messageCard.classList.add("is-updating");
}

function animateScene(className, duration = 700) {
  scene.classList.remove(className);
  void scene.offsetWidth;
  scene.classList.add(className);
  window.setTimeout(() => scene.classList.remove(className), duration);
}

function animateHotspot(id, className = "is-active") {
  const hotspot = hotspots.querySelector(`[data-action="${id}"]`);
  if (!hotspot) return;
  hotspot.classList.remove(className);
  void hotspot.offsetWidth;
  hotspot.classList.add(className);
  window.setTimeout(() => hotspot.classList.remove(className), 850);
}

function addClue(text) {
  if (Array.from(clueList.children).some((entry) => entry.textContent === text)) return;
  const emptyNote = clueList.querySelector(".empty-note");
  if (emptyNote) emptyNote.remove();
  const note = document.createElement("li");
  note.textContent = text;
  clueList.appendChild(note);
  noteCount.textContent = clueList.children.length;
  note.animate(
    [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "translateY(0)" }],
    { duration: 380, easing: "ease-out" }
  );
}

function renderInventory() {
  inventory.replaceChildren();
  const foundItems = items.filter((item) => game.found.has(item.id));
  inventoryEmpty.hidden = foundItems.length > 0;
  inventoryTip.hidden = foundItems.length === 0;
  itemCount.textContent = `${foundItems.length} ${foundItems.length === 1 ? "objet" : "objets"}`;

  foundItems.forEach((item) => {
    const button = document.createElement("button");
    button.className = "inventory-item";
    button.type = "button";
    button.setAttribute("aria-pressed", String(game.selected === item.id));
    if (game.selected === item.id) button.classList.add("selected");
    button.innerHTML = `<span class="item-symbol" aria-hidden="true">${item.symbol}</span><span>${item.name}</span>`;
    button.addEventListener("click", () => selectItem(item.id));
    inventory.appendChild(button);
  });
}

function addItem(id) {
  if (game.found.has(id)) return;
  game.found.add(id);
  renderInventory();
  const latestItem = inventory.lastElementChild;
  if (latestItem) latestItem.animate(
    [{ transform: "translateY(12px) scale(.8)", opacity: 0 }, { transform: "translateY(0) scale(1)", opacity: 1 }],
    { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

function selectItem(id) {
  if (game.escaped) return;
  game.selected = game.selected === id ? null : id;
  renderInventory();
  if (game.selected) {
    const item = items.find((entry) => entry.id === id);
    showMessage(item.name, "Objet sélectionné. Clique sur un élément de la pièce pour essayer de l’utiliser.");
  }
}

function renderProgress() {
  roomProgress.replaceChildren();
  progressNames.forEach((name, index) => {
    const step = document.createElement("li");
    step.className = "room-step";
    if (index === game.room && !game.escaped) step.classList.add("active");
    if (index < game.room || (index === game.room && game.escaped)) step.classList.add("complete");
    const number = document.createElement("span");
    number.className = "step-number";
    number.textContent = index < game.room ? "✓" : String(index + 1).padStart(2, "0");
    const title = document.createElement("span");
    title.className = "step-name";
    title.textContent = name;
    if (index === game.room && !game.escaped) step.setAttribute("aria-current", "step");
    step.append(number, title);
    roomProgress.appendChild(step);
  });
}

function renderHotspots() {
  hotspots.replaceChildren();
  roomHotspots[game.room].forEach((config, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `hotspot ${config.className.split(" ").map((name) => `hotspot--${name}`).join(" ")}`;
    button.dataset.action = config.id;
    button.setAttribute("aria-label", config.label);
    button.style.animationDelay = `${index * 55}ms`;
    button.innerHTML = `<span class="hotspot-icon" aria-hidden="true">${config.icon}</span><span class="hotspot-label">${config.label}</span>`;
    button.addEventListener("click", () => interact(config.id));
    if ((game.room === 0 && config.id === "key" && (!game.vinesCut || game.keyFound)) ||
        (game.room === 2 && config.id === "passage" && !game.mirrorFound) ||
        (game.room === 3 && config.id.startsWith("mirror-") && !game.lensInstalled)) {
      button.hidden = true;
    }
    hotspots.appendChild(button);
  });
}

function renderRoom() {
  scene.dataset.room = String(game.room);
  roomNumber.textContent = `PIÈCE ${String(game.room + 1).padStart(2, "0")}`;
  roomTitle.textContent = roomNames[game.room];
  renderProgress();
  renderHotspots();
  puzzleProgress.hidden = true;
  puzzleProgress.replaceChildren();
  codeForm.hidden = true;
  formFeedback.textContent = "";
  objectiveText.textContent = game.room === 3 ? "Active le mécanisme solaire" : "Trouve le passage vers la pièce suivante";
}

function enterRoom(index) {
  game.room = index;
  renderRoom();
  animateScene("is-transitioning", 650);
  if (index === 1) showMessage("La galerie des glyphes", "Des symboles couvrent les murs. Une lourde serrure commande le passage au fond.");
  if (index === 2) showMessage("La chambre des offrandes", "Trois idoles gardent cette salle. Une mosaïque semble indiquer dans quel ordre les éveiller.");
  if (index === 3) showMessage("Le sanctuaire solaire", "Le dernier mécanisme est baigné de lumière. Trouve comment guider le rayon jusqu’à la porte.");
}

function markSequenceProgress(sequence, total) {
  puzzleProgress.replaceChildren();
  for (let index = 0; index < total; index += 1) {
    const mark = document.createElement("span");
    if (index < sequence.length) mark.classList.add("complete");
    puzzleProgress.appendChild(mark);
  }
  puzzleProgress.hidden = false;
}

function openNextRoom(requiredItem, title, text) {
  if (!game.found.has(requiredItem)) {
    animateHotspot("door", "is-wrong");
    animateScene("is-shaking", 420);
    showMessage(title, text);
    return;
  }
  if (game.selected !== requiredItem) {
    const item = items.find((entry) => entry.id === requiredItem);
    showMessage(title, `Le mécanisme semble réclamer ${item.name.toLowerCase()}. Sélectionne-le dans ton sac, puis réessaie.`);
    return;
  }
  game.selected = null;
  renderInventory();
  animateScene("door-opening", 1000);
  window.setTimeout(() => enterRoom(game.room + 1), 520);
}

function interact(action) {
  if (game.escaped) return;
  animateHotspot(action);

  if (game.room === 0) {
    if (action === "backpack") {
      if (game.found.has("machete")) {
        showMessage("Le sac abandonné", "Le sac est vide. Tu as déjà récupéré la machette.");
      } else {
        addItem("machete");
        animateHotspot(action, "is-found");
        showMessage("L’équipement de l’expédition", "Une machette encore solide repose dans le sac. Elle pourrait être utile pour dégager les vieilles lianes.");
      }
    } else if (action === "vines") {
      if (game.vinesCut) {
        showMessage("Les lianes", "Les lianes ont été tranchées. Une ouverture mène derrière le mur.");
      } else if (game.selected !== "machete") {
        animateHotspot(action, "is-wrong");
        showMessage("Des lianes épaisses", "Quelque chose est dissimulé derrière cette végétation. Il te faudrait un outil tranchant.");
      } else {
        game.vinesCut = true;
        game.selected = null;
        renderInventory();
        renderHotspots();
        animateHotspot("key", "is-found");
        showMessage("La végétation cède", "La machette tranche les lianes. Une vieille clé est apparue dans une fissure.");
      }
    } else if (action === "key") {
      if (!game.vinesCut || game.keyFound) return;
      game.keyFound = true;
      addItem("key");
      renderHotspots();
      animateScene("door-opening", 750);
      showMessage("Une clé ancienne", "Le métal est usé, mais les dents sont intactes. La porte de pierre devrait maintenant pouvoir s’ouvrir.");
    } else if (action === "door") {
      openNextRoom("key", "La porte de pierre", "Une serrure est gravée dans le linteau. Il te faut retrouver la clé de cette porte.");
    }
    return;
  }

  if (game.room === 1) {
    if (action === "stele") {
      if (!game.readStele) {
        game.readStele = true;
        addClue("La stèle donne l’ordre des gardiens : le serpent ouvre le chemin, le soleil le suit, le jaguar le ferme.");
      }
      showMessage("La stèle des gardiens", "« Le serpent ouvre le chemin. Le soleil le suit. Le jaguar le ferme. » L’ordre de ces figures est important.");
    } else if (action === "mural") {
      if (!game.readGlyphs) {
        game.readGlyphs = true;
        addClue("La fresque associe un chiffre à chaque gardien : serpent 7, soleil 1, jaguar 4.");
      }
      showMessage("La fresque érodée", "Les trois glyphes sont accompagnés de chiffres : serpent 7, soleil 1, jaguar 4. La stèle révèle leur ordre.");
    } else if (action === "chest") {
      if (game.chestOpen) {
        showMessage("Le coffre ouvert", "Le médaillon solaire a déjà été récupéré. Il correspond sans doute au symbole de la porte.");
      } else if (!game.found.has("key")) {
        showMessage("Le coffre de pierre", "Le coffre est verrouillé. La clé trouvée dans la première salle pourrait l’ouvrir.");
      } else {
        codeForm.hidden = false;
        formFeedback.textContent = "";
        showMessage("La serrure à glyphes", "La clé libère le mécanisme, mais trois chiffres sont encore nécessaires. Assemble les indices de la stèle et de la fresque.");
        codeInput.focus();
      }
    } else if (action === "door") {
      openNextRoom("medallion", "Le passage intérieur", "Un disque solaire est gravé dans la porte. Trouve le médaillon qui lui correspond.");
    }
    return;
  }

  if (game.room === 2) {
    if (action === "inscription") {
      if (!game.readOffering) {
        game.readOffering = true;
        addClue("Mosaïque des offrandes : « Le soleil s’éveille, le serpent s’élance, le jaguar veille. »");
      }
      showMessage("La mosaïque des offrandes", "L’inscription indique l’ordre : éveille le soleil, puis le serpent, et termine par le jaguar.");
    } else if (action === "rubble") {
      if (game.mirrorFound) {
        showMessage("Les débris", "Tu as déjà récupéré le fragment de miroir enfoui sous les pierres.");
      } else {
        showMessage("Des pierres déplacées", "Un éclat de pierre noire est visible sous les débris. Il faudra d’abord apaiser les trois idoles.");
      }
    } else if (action === "sun-idol" || action === "serpent-idol" || action === "jaguar-idol") {
      const symbol = action.replace("-idol", "");
      const order = ["sun", "serpent", "jaguar"];
      if (!game.readOffering) {
        showMessage("Les idoles", "Les statues sont immobiles. Cherche d’abord l’inscription qui décrit l’ordre des offrandes.");
        return;
      }
      if (game.mirrorFound) {
        showMessage("Les idoles veillent", "Leurs yeux de pierre brillent doucement. La séquence est déjà résolue.");
        return;
      }
      const expected = order[game.offeringSequence.length];
      if (symbol !== expected) {
        game.offeringSequence = [];
        markSequenceProgress(game.offeringSequence, order.length);
        animateHotspot(action, "is-wrong");
        animateScene("is-shaking", 420);
        showMessage("L’idole reste muette", "L’ordre n’est pas le bon. La mosaïque peut t’aider à recommencer.");
        return;
      }
      game.offeringSequence.push(symbol);
      markSequenceProgress(game.offeringSequence, order.length);
      animateHotspot(action, "is-found");
      if (game.offeringSequence.length === order.length) {
        game.mirrorFound = true;
        addItem("mirrorShard");
        addClue("Les trois idoles se sont éveillées dans l’ordre indiqué. Un éclat de miroir noir se cachait sous les débris.");
        renderHotspots();
        animateScene("door-opening", 900);
        showMessage("Le sanctuaire s’éveille", "Les idoles s’illuminent et les pierres s’écartent. Tu as trouvé un éclat de miroir d’obsidienne.");
      } else {
        showMessage("L’idole s’éveille", `La première partie de la séquence réagit. ${order.length - game.offeringSequence.length} symbole${game.offeringSequence.length === 2 ? "" : "s"} à trouver.`);
      }
    } else if (action === "passage") {
      if (game.mirrorFound) {
        enterRoom(3);
      } else {
        showMessage("Le passage scellé", "Le mur ne bougera que lorsque les trois idoles auront été éveillées dans le bon ordre.");
      }
    }
    return;
  }

  if (game.room === 3) {
    if (action === "final-mural") {
      if (!game.readFinalMural) {
        game.readFinalMural = true;
        addClue("Dernière fresque : « Le rayon quitte l’ouest, traverse le jade et rejoint le soleil. »");
      }
      showMessage("La fresque solaire", "« Le rayon quitte l’ouest, traverse le jade et rejoint le soleil. » Il faut guider la lumière dans cet ordre.");
    } else if (action === "lens") {
      if (!game.found.has("mirrorShard")) {
        showMessage("Le socle de l’optique", "Un fragment manque au centre du mécanisme. Cherche dans la chambre des offrandes.");
      } else if (game.selected !== "mirrorShard") {
        showMessage("Le socle de l’optique", "L’éclat d’obsidienne s’ajuste à cette monture. Sélectionne-le dans ton sac pour le placer.");
      } else {
        game.lensInstalled = true;
        game.selected = null;
        renderInventory();
        scene.classList.add("lens-awake");
        renderHotspots();
        showMessage("L’optique est réparée", "L’éclat capte un mince rayon. Oriente maintenant les miroirs : ouest, jade, puis soleil.");
      }
    } else if (action.startsWith("mirror-")) {
      if (!game.lensInstalled) {
        showMessage("Les miroirs de bronze", "Le rayon ne peut pas circuler : l’optique centrale doit d’abord être réparée.");
        return;
      }
      if (!game.readFinalMural) {
        showMessage("Les miroirs de bronze", "La fresque au-dessus du socle doit indiquer l’ordre de réflexion.");
        return;
      }
      if (game.escaped) return;
      const symbol = action.replace("mirror-", "");
      const order = ["west", "jade", "sun"];
      if (game.mirrorSequence.length === order.length) {
        showMessage("Le rayon est aligné", "Le mécanisme solaire est déjà activé. La porte extérieure peut maintenant s’ouvrir.");
        return;
      }
      const expected = order[game.mirrorSequence.length];
      if (symbol !== expected) {
        game.mirrorSequence = [];
        markSequenceProgress(game.mirrorSequence, order.length);
        animateHotspot(action, "is-wrong");
        animateScene("is-shaking", 420);
        showMessage("Le rayon se disperse", "La lumière s’éteint. Relis la fresque et recommence dans l’ordre indiqué.");
        return;
      }
      game.mirrorSequence.push(symbol);
      markSequenceProgress(game.mirrorSequence, order.length);
      animateHotspot(action, "is-found");
      if (game.mirrorSequence.length === order.length) {
        scene.classList.add("door-opening");
        showMessage("Le rayon atteint le soleil", "Les miroirs s’alignent. La porte du temple s’ouvre enfin : le passage vers l’extérieur est libre.");
        objectiveText.textContent = "Le passage est ouvert";
      } else {
        showMessage("Le miroir s’aligne", "Un rayon traverse la salle. Continue à le guider selon l’ordre de la fresque.");
      }
    } else if (action === "exit") {
      if (game.mirrorSequence.length !== 3) {
        showMessage("La porte extérieure", "La porte ne s’ouvrira que lorsque le rayon aura suivi le bon chemin à travers les trois miroirs.");
      } else {
        game.escaped = true;
        scene.classList.add("escaped");
        renderProgress();
        objectiveText.textContent = "EXPÉDITION RÉUSSIE";
        hotspots.querySelectorAll("button").forEach((button) => { button.disabled = true; });
        showMessage("Tu as échappé au temple !", "Le soleil traverse l’arche. Après quatre salles et les énigmes des anciens, tu retrouves enfin la jungle.");
      }
    }
  }
}

codeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const code = codeInput.value.trim();
  if (!/^\d{3}$/.test(code)) {
    formFeedback.textContent = "Entre un code à trois chiffres.";
    codeInput.focus();
    return;
  }
  if (code !== "714") {
    formFeedback.textContent = "Le mécanisme résiste. Vérifie l’ordre des gardiens et leurs chiffres.";
    animateScene("is-shaking", 420);
    codeInput.select();
    return;
  }
  game.chestOpen = true;
  codeForm.hidden = true;
  addItem("medallion");
  addClue("Le code du coffre était 714 : serpent, soleil, jaguar. Le médaillon ouvre le passage.");
  animateScene("door-opening", 850);
  showMessage("Le coffre s’ouvre", "Le couvercle pivote dans un nuage de poussière. À l’intérieur repose un médaillon solaire, clé de la porte intérieure.");
  codeInput.value = "";
});

document.getElementById("reset-button").addEventListener("click", () => {
  game.room = 0;
  game.found.clear();
  game.selected = null;
  game.vinesCut = false;
  game.keyFound = false;
  game.readStele = false;
  game.readGlyphs = false;
  game.chestOpen = false;
  game.readOffering = false;
  game.mirrorFound = false;
  game.offeringSequence = [];
  game.lensInstalled = false;
  game.readFinalMural = false;
  game.mirrorSequence = [];
  game.escaped = false;
  scene.classList.remove("lens-awake", "door-opening", "escaped");
  codeInput.value = "";
  formFeedback.textContent = "";
  noteCount.textContent = "0";
  clueList.replaceChildren();
  const emptyNote = document.createElement("li");
  emptyNote.className = "empty-note";
  emptyNote.textContent = "Les inscriptions découvertes seront consignées ici.";
  clueList.appendChild(emptyNote);
  renderInventory();
  renderRoom();
  objectiveText.textContent = "Trouve la sortie du temple";
  showMessage(initialMessage.title, initialMessage.text);
});

renderInventory();
renderRoom();
showMessage(initialMessage.title, initialMessage.text);
