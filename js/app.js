// Geometry - Modeliseur Géométrique
// Logique principale de l'application

// État de l'application
const state = {
    elements: [],
    canvas: null,
    ctx: null,
    scale: 50, // pixels par unité
    originX: 400, // centre horizontal du canevas
    originY: 300 // centre vertical du canevas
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
        const element = parseFormula(formula);
        if (element) {
            state.elements.push(element);
            updateElementsList();
            drawCanvas();
            formulaInput.value = '';
        } else {
            alert('Format de formule non reconnu. Examples:\n- Point: (3, 4)\n- Ligne: y = 2x + 1\n- Cercle: cercle(0, 0, 5)');
        }
    }
}

// Parser une formule géométrique
function parseFormula(formula) {
    const id = Date.now() + Math.random();
    
    // Format: (x, y) pour un point
    const pointMatch = formula.match(/^\(\s*(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)\s*\)$/);
    if (pointMatch) {
        return {
            id,
            type: 'point',
            formula,
            x: parseFloat(pointMatch[1]),
            y: parseFloat(pointMatch[2]),
            color: '#e74c3c'
        };
    }
    
    // Format: cercle(cx, cy, r)
    const circleMatch = formula.match(/^cercle\(\s*(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)\s*\)$/i);
    if (circleMatch) {
        return {
            id,
            type: 'circle',
            formula,
            cx: parseFloat(circleMatch[1]),
            cy: parseFloat(circleMatch[2]),
            r: parseFloat(circleMatch[3]),
            color: '#3498db'
        };
    }
    
    // Format: y = ax + b (ligne)
    const lineMatch = formula.match(/^y\s*=\s*(-?\d+\.?\d*)\s*\*?\s*x\s*([+-]\s*\d+\.?\d*)?$/);
    if (lineMatch) {
        const a = parseFloat(lineMatch[1]);
        const b = lineMatch[2] ? parseFloat(lineMatch[2].replace(/\s/g, '')) : 0;
        return {
            id,
            type: 'line',
            formula,
            a,
            b,
            color: '#2ecc71'
        };
    }
    
    // Format: x = a (ligne verticale)
    const verticalLineMatch = formula.match(/^x\s*=\s*(-?\d+\.?\d*)$/);
    if (verticalLineMatch) {
        return {
            id,
            type: 'vline',
            formula,
            x: parseFloat(verticalLineMatch[1]),
            color: '#2ecc71'
        };
    }
    
    // Format: x² + y² = r² (cercle centré à l'origine)
    const originCircleMatch = formula.match(/^x\^?2?\s*\+\s*y\^?2?\s*=\s*(-?\d+\.?\d*)$/i);
    if (originCircleMatch) {
        const rSquared = parseFloat(originCircleMatch[1]);
        return {
            id,
            type: 'circle',
            formula,
            cx: 0,
            cy: 0,
            r: Math.sqrt(rSquared),
            color: '#3498db'
        };
    }
    
    return null;
}

function updateElementsList() {
    const elementsList = document.getElementById('elements');
    elementsList.innerHTML = '';
    
    state.elements.forEach(element => {
        const li = document.createElement('li');
        li.textContent = element.formula;
        li.style.color = element.color;
        
        // Bouton supprimer
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '×';
        deleteBtn.style.cssText = 'float:right;background:none;border:none;color:#e74c3c;cursor:pointer;font-size:1.2rem;';
        deleteBtn.onclick = () => removeElement(element.id);
        li.appendChild(deleteBtn);
        
        elementsList.appendChild(li);
    });
}

function removeElement(id) {
    state.elements = state.elements.filter(e => e.id !== id);
    updateElementsList();
    drawCanvas();
}

function drawCanvas() {
    const ctx = state.ctx;
    const canvas = state.canvas;
    
    // Effacer le canevas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dessiner la grille
    drawGrid(ctx, canvas.width, canvas.height);
    
    // Dessiner les axes
    drawAxes(ctx, canvas.width, canvas.height);
    
    // Dessiner les éléments
    state.elements.forEach(element => {
        drawElement(ctx, element);
    });
}

function drawGrid(ctx, width, height) {
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    
    const step = state.scale;
    
    // Lignes verticales
    for (let x = state.originX % step; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }
    
    // Lignes horizontales
    for (let y = state.originY % step; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
}

function drawAxes(ctx, width, height) {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    
    // Axe horizontal (x)
    ctx.beginPath();
    ctx.moveTo(0, state.originY);
    ctx.lineTo(width, state.originY);
    ctx.stroke();
    
    // Axe vertical (y)
    ctx.beginPath();
    ctx.moveTo(state.originX, 0);
    ctx.lineTo(state.originX, height);
    ctx.stroke();
    
    // Flèches
    ctx.fillStyle = '#333';
    
    // Flèche axe x
    ctx.beginPath();
    ctx.moveTo(width - 10, state.originY - 5);
    ctx.lineTo(width, state.originY);
    ctx.lineTo(width - 10, state.originY + 5);
    ctx.fill();
    
    // Flèche axe y
    ctx.beginPath();
    ctx.moveTo(state.originX - 5, 10);
    ctx.lineTo(state.originX, 0);
    ctx.lineTo(state.originX + 5, 10);
    ctx.fill();
    
    // Labels des axes
    ctx.font = '14px Arial';
    ctx.fillText('x', width - 20, state.originY - 10);
    ctx.fillText('y', state.originX + 10, 20);
    
    // Graduations
    ctx.font = '10px Arial';
    ctx.fillStyle = '#666';
    
    for (let i = -8; i <= 8; i++) {
        if (i === 0) continue;
        
        // Graduations axe x
        const x = state.originX + i * state.scale;
        if (x > 0 && x < width) {
            ctx.beginPath();
            ctx.moveTo(x, state.originY - 3);
            ctx.lineTo(x, state.originY + 3);
            ctx.stroke();
            ctx.fillText(i.toString(), x - 5, state.originY + 15);
        }
        
        // Graduations axe y
        const y = state.originY - i * state.scale;
        if (y > 0 && y < height) {
            ctx.beginPath();
            ctx.moveTo(state.originX - 3, y);
            ctx.lineTo(state.originX + 3, y);
            ctx.stroke();
            ctx.fillText(i.toString(), state.originX + 8, y + 3);
        }
    }
}

// Conversion coordonnées canvas -> coordonnées mathématiques
function toMathX(canvasX) {
    return (canvasX - state.originX) / state.scale;
}

function toMathY(canvasY) {
    return (state.originY - canvasY) / state.scale;
}

// Conversion coordonnées mathématiques -> coordonnées canvas
function toCanvasX(mathX) {
    return state.originX + mathX * state.scale;
}

function toCanvasY(mathY) {
    return state.originY - mathY * state.scale;
}

function drawElement(ctx, element) {
    ctx.strokeStyle = element.color;
    ctx.fillStyle = element.color;
    ctx.lineWidth = 2;
    
    switch (element.type) {
        case 'point':
            drawPoint(ctx, element);
            break;
        case 'circle':
            drawCircle(ctx, element);
            break;
        case 'line':
            drawLine(ctx, element);
            break;
        case 'vline':
            drawVerticalLine(ctx, element);
            break;
    }
}

function drawPoint(ctx, point) {
    const x = toCanvasX(point.x);
    const y = toCanvasY(point.y);
    
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fill();
    
    // Label
    ctx.font = '12px Arial';
    ctx.fillText(`(${point.x}, ${point.y})`, x + 10, y - 10);
}

function drawCircle(ctx, circle) {
    const x = toCanvasX(circle.cx);
    const y = toCanvasY(circle.cy);
    const r = circle.r * state.scale;
    
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.stroke();
    
    // Centre
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 2 * Math.PI);
    ctx.fill();
}

function drawLine(ctx, line) {
    // y = ax + b
    // Dessiner sur toute la largeur du canevas
    const x1 = toMathX(0);
    const x2 = toMathX(state.canvas.width);
    const y1 = line.a * x1 + line.b;
    const y2 = line.a * x2 + line.b;
    
    ctx.beginPath();
    ctx.moveTo(0, toCanvasY(y1));
    ctx.lineTo(state.canvas.width, toCanvasY(y2));
    ctx.stroke();
}

function drawVerticalLine(ctx, vline) {
    const x = toCanvasX(vline.x);
    
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, state.canvas.height);
    ctx.stroke();
}

// Exporter des fonctions pour une utilisation externe si nécessaire
window.GeometryApp = {
    state,
    addFormula,
    drawCanvas,
    parseFormula
};
