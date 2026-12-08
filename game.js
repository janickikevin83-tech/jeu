const messageTitle = document.getElementById("message-title");
const messageText = document.getElementById("message");
const inventory = document.getElementById("inventory");
const inventoryEmpty = document.getElementById("inventory-empty");
const inventoryTip = document.getElementById("inventory-tip");
const itemCount = document.getElementById("item-count");
const clueList = document.getElementById("clue-list");
const codeForm = document.getElementById("code-form");
const codeInput = document.getElementById("code-input");
const formFeedback = document.getElementById("form-feedback");

const initialMessage = {
  title: "Au cœur de la jungle",
  text: "La végétation a envahi ces ruines. Le temple semble verrouillé… fouille les environs."
};

const items = [
  { id: "machete", name: "Machette", icon: "🪓" },
  { id: "key", name: "Clé ancienne", icon: "🗝️" },
  { id: "medallion", name: "Médaillon solaire", icon: "☀️" }
];

const game = {
  found: new Set(),
  selected: null,
  vinesCut: false,
  readStele: false,
  readGlyphs: false,
  chestOpen: false,
  escaped: false
};

function showMessage(title, text) {
  messageTitle.textContent = title;
  messageText.textContent = text;
}

function addClue(text) {
  const emptyNote = clueList.querySelector(".empty-note");
  if (emptyNote) emptyNote.remove();
  const note = document.createElement("li");
  note.textContent = text;
  clueList.appendChild(note);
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
    button.innerHTML = `<span aria-hidden="true">${item.icon}</span><span>${item.name}</span>`;
    button.addEventListener("click", () => selectItem(item.id));
    inventory.appendChild(button);
  });
}

function addItem(id) {
  if (game.found.has(id)) return;
  game.found.add(id);
  renderInventory();
}

function selectItem(id) {
  game.selected = game.selected === id ? null : id;
  renderInventory();
  if (game.selected) {
    const item = items.find((entry) => entry.id === id);
    showMessage(item.name, "Objet sélectionné. Clique sur l’élément de la salle où tu veux l’utiliser.");
  }
}

function onBackpack() {
  if (game.found.has("machete")) {
    showMessage("Le sac à dos", "Tu as déjà fouillé le sac. La machette devrait pouvoir dégager les lianes.");
    return;
  }
  addItem("machete");
  showMessage("Une machette !", "Elle est encore bien aiguisée. Les lianes épaisses près du mur n’ont qu’à bien se tenir.");
}

function onVines() {
  if (game.vinesCut) {
    showMessage("Les lianes", "Elles sont coupées. Tu as déjà récupéré ce qu’elles dissimulaient.");
    return;
  }
  if (game.selected !== "machete") {
    showMessage("Des lianes épaisses", "Quelque chose semble caché derrière. Il te faudrait un outil tranchant.");
    return;
  }
  game.vinesCut = true;
  document.getElementById("hotspot-key").hidden = false;
  game.selected = null;
  renderInventory();
  showMessage("Quelque chose brille !", "La machette ouvre un passage dans les lianes. Une clé ancienne est coincée derrière.");
}

function onKey() {
  if (game.found.has("key")) {
    showMessage("La cachette", "Il n’y a plus rien derrière les lianes.");
    return;
  }
  addItem("key");
  document.getElementById("hotspot-key").hidden = true;
  showMessage("Clé ancienne récupérée", "La clé est lourde et couverte de motifs solaires. Elle pourrait ouvrir le coffre.");
}

function onStele() {
  if (!game.readStele) {
    game.readStele = true;
    addClue("La stèle décrit l’ordre des trois gardiens : le serpent ouvre le chemin, le soleil le suit, le jaguar le ferme.");
  }
  showMessage("La stèle des gardiens", "« Le serpent ouvre le chemin. Le soleil le suit. Le jaguar le ferme. » L’ordre des symboles semble important.");
}

function onGlyphs() {
  if (!game.readGlyphs) {
    game.readGlyphs = true;
    addClue("Sur la fresque : serpent = 7, soleil = 1, jaguar = 4.");
  }
  showMessage("Les glyphes", "La fresque associe un chiffre à chaque gardien : serpent 7, soleil 1, jaguar 4. La stèle donne leur ordre.");
}

function onChest() {
  if (game.chestOpen) {
    showMessage("Le coffre ouvert", "Le médaillon solaire est à toi. Il ne reste qu’à essayer la grande porte du temple.");
    return;
  }
  if (!game.found.has("key")) {
    showMessage("Un coffre verrouillé", "Une serrure ancienne bloque le coffre. Il te faut trouver une clé.");
    return;
  }
  game.selected = null;
  renderInventory();
  codeForm.hidden = false;
  formFeedback.textContent = "";
  showMessage("La serrure du coffre", "La clé tourne, mais un mécanisme à trois chiffres bloque encore le couvercle. Assemble les indices des glyphes.");
  codeInput.focus();
}

function onExit() {
  if (game.escaped) return;
  if (!game.found.has("medallion")) {
    showMessage("La porte du temple", "Le passage est fermé par un disque creux. Il manque quelque chose pour activer le mécanisme.");
    return;
  }
  if (game.selected !== "medallion") {
    showMessage("Le disque solaire", "Le médaillon semble correspondre à l’emplacement au centre de la porte. Sélectionne-le dans ton sac, puis réessaie.");
    return;
  }
  game.escaped = true;
  game.selected = null;
  renderInventory();
  document.querySelectorAll(".hotspot").forEach((hotspot) => { hotspot.disabled = true; });
  showMessage("Expédition réussie !", "Le médaillon s’emboîte dans la porte. Les pierres tremblent, le passage s’ouvre… Tu as échappé au temple oublié !");
  document.querySelector(".objective").innerHTML = '<span class="objective-dot"></span> EXPÉDITION RÉUSSIE';
}

document.getElementById("hotspot-backpack").addEventListener("click", onBackpack);
document.getElementById("hotspot-vines").addEventListener("click", onVines);
document.getElementById("hotspot-key").addEventListener("click", onKey);
document.getElementById("hotspot-stele").addEventListener("click", onStele);
document.getElementById("hotspot-glyphs").addEventListener("click", onGlyphs);
document.getElementById("hotspot-chest").addEventListener("click", onChest);
document.getElementById("hotspot-exit").addEventListener("click", onExit);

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
    codeInput.select();
    return;
  }
  game.chestOpen = true;
  codeForm.hidden = true;
  addItem("medallion");
  addClue("Le code du coffre était 714 : serpent, soleil, jaguar.");
  showMessage("Le coffre s’ouvre !", "À l’intérieur, tu découvres un médaillon solaire. Il doit correspondre au disque de la grande porte.");
  codeInput.value = "";
});

document.getElementById("reset-button").addEventListener("click", () => {
  game.found.clear();
  game.selected = null;
  game.vinesCut = false;
  game.readStele = false;
  game.readGlyphs = false;
  game.chestOpen = false;
  game.escaped = false;

  document.getElementById("hotspot-key").hidden = true;
  document.querySelectorAll(".hotspot").forEach((hotspot) => { hotspot.disabled = false; });
  document.querySelector(".objective").innerHTML = '<span class="objective-dot"></span> Retrouve la sortie du temple';
  clueList.replaceChildren();
  const emptyNote = document.createElement("li");
  emptyNote.className = "empty-note";
  emptyNote.textContent = "Les inscriptions découvertes apparaîtront ici.";
  clueList.appendChild(emptyNote);
  codeForm.hidden = true;
  codeInput.value = "";
  formFeedback.textContent = "";
  renderInventory();
  showMessage(initialMessage.title, initialMessage.text);
});

renderInventory();
