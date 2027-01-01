// Geometry - Modeliseur Géométrique
// Logique principale de l'application

// État de l'application
const state = {
    elements: [],
    canvas: null,
    ctx: null
};

// Initialisation quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Récupérer le canvas
    state.canvas = document.getElementById('geometry-canvas');
    state.ctx = state.canvas.getContext('2d');

    // Configurer les event listeners
    setupEventListeners();

    // Dessiner le canevas initial
    drawCanvas();
}

function setupEventListeners() {
    const addBtn = document.getElementById('add-btn');
    const formulaInput = document.getElementById('formula');

    addBtn.addEventListener('click', addFormula);
    formulaInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addFormula();
        }
    });
}

function addFormula() {
    const formulaInput = document.getElementById('formula');
    const formula = formulaInput.value.trim();

    if (formula) {
        // Ajouter l'élément à l'état
        const element = {
            id: Date.now(),
            formula: formula,
            type: 'equation' // À étendre pour différents types
        };
        state.elements.push(element);

        // Mettre à jour l'affichage
        updateElementsList();
        drawCanvas();

        // Vider l'input
        formulaInput.value = '';
    }
}

function updateElementsList() {
    const elementsList = document.getElementById('elements');
    elementsList.innerHTML = '';

    state.elements.forEach(element => {
        const li = document.createElement('li');
        li.textContent = element.formula;
        elementsList.appendChild(li);
    });
}

function drawCanvas() {
    const ctx = state.ctx;
    const canvas = state.canvas;

    // Effacer le canevas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dessiner les axes
    drawAxes(ctx, canvas.width, canvas.height);

    // Dessiner les éléments
    state.elements.forEach(element => {
        drawElement(ctx, element, canvas.width, canvas.height);
    });
}

function drawAxes(ctx, width, height) {
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;

    // Axe horizontal
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    // Axe vertical
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
}

function drawElement(ctx, element, width, height) {
    // Placeholder pour le dessin des éléments
    // À implémenter selon le type d'équation
    ctx.fillStyle = '#3498db';
    ctx.font = '14px Arial';
    ctx.fillText(element.formula, 10, 30 + state.elements.indexOf(element) * 20);
}

// Exporter des fonctions pour une utilisation externe si nécessaire
window.GeometryApp = {
    state,
    addFormula,
    drawCanvas
};
