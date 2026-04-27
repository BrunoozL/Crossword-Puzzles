const animalsData = [
    { name: 'GIRAFA', emoji: '🦒' },
    { name: 'JACARE', emoji: '🐊' },
    { name: 'GORILA', emoji: '🦍' },
    { name: 'LEAO', emoji: '🦁' },
    { name: 'TIGRE', emoji: '🐅' },
    { name: 'MACACO', emoji: '🐒' },
    { name: 'ELEFANTE', emoji: '🐘' },
    { name: 'ZEBRA', emoji: '🦓' }
];

const GRID_COLS = 14;
const GRID_ROWS = 10;
let grid = [];
let isSelecting = false;
let startCell = null;
let selectedCells = [];
let foundAnimals = new Set();

const gridElement = document.getElementById('word-grid');
const animalsListElement = document.getElementById('animals-list');
const winModal = document.getElementById('win-modal');
const restartBtn = document.getElementById('restart-btn');

const animalModal = document.getElementById('animal-modal');
const animalModalName = document.getElementById('animal-modal-name');
const animalModalBtn = document.getElementById('continue-btn');

function initGame() {
    foundAnimals.clear();
    winModal.classList.add('hidden');
    generateGrid();
    renderAnimalsList();
    renderGrid();
    setupEventListeners();
}

function generateGrid() {
    // Inicializar grade vazia
    grid = Array(GRID_ROWS).fill(null).map(() => Array(GRID_COLS).fill(''));

    // Posicionar palavras
    animalsData.forEach(animal => {
        let placed = false;
        let attempts = 0;
        while (!placed && attempts < 200) {
            attempts++;
            // 0: horizontal(->), 1: vertical(v), 2: diagonal(\)
            // Também vamos permitir o inverso, mas para manter mais simples e divertido 
            // no modo fácil, vamos deixar apenas leitura da esquerda para direita, cima para baixo.
            const dir = Math.floor(Math.random() * 3); 
            const word = animal.name;
            const len = word.length;
            let row = Math.floor(Math.random() * GRID_ROWS);
            let col = Math.floor(Math.random() * GRID_COLS);
            
            // Check bounds
            if (dir === 0 && col + len > GRID_COLS) continue;
            if (dir === 1 && row + len > GRID_ROWS) continue;
            if (dir === 2 && (row + len > GRID_ROWS || col + len > GRID_COLS)) continue;

            // Check overlap
            let canPlace = true;
            for (let i = 0; i < len; i++) {
                let r = row + (dir === 1 || dir === 2 ? i : 0);
                let c = col + (dir === 0 || dir === 2 ? i : 0);
                if (grid[r][c] !== '' && grid[r][c] !== word[i]) {
                    canPlace = false;
                    break;
                }
            }

            if (canPlace) {
                for (let i = 0; i < len; i++) {
                    let r = row + (dir === 1 || dir === 2 ? i : 0);
                    let c = col + (dir === 0 || dir === 2 ? i : 0);
                    grid[r][c] = word[i];
                }
                placed = true;
            }
        }
        if(!placed) {
            console.warn(`Não foi possível colocar a palavra ${animal.name}. Tentando aumentar grid ou rever lógica.`);
        }
    });

    // Preencher o resto com letras aleatórias
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
            if (grid[r][c] === '') {
                grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
            }
        }
    }
}

function renderGrid() {
    gridElement.innerHTML = '';
    gridElement.style.gridTemplateColumns = `repeat(${GRID_COLS}, 1fr)`;
    
    for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            cell.textContent = grid[r][c];
            
            // Eventos de mouse/touch
            cell.addEventListener('mousedown', startSelection);
            cell.addEventListener('mouseenter', continueSelection);
            cell.addEventListener('touchstart', handleTouchStart, {passive: false});
            cell.addEventListener('touchmove', handleTouchMove, {passive: false});
            
            gridElement.appendChild(cell);
        }
    }
}

function renderAnimalsList() {
    animalsListElement.innerHTML = '';
    animalsData.forEach(animal => {
        const li = document.createElement('li');
        li.classList.add('animal-item');
        li.id = `animal-${animal.name}`;
        
        li.innerHTML = `
            <span class="animal-emoji">${animal.emoji}</span>
        `;
        animalsListElement.appendChild(li);
    });
}

// Lógica de Seleção
function startSelection(e) {
    isSelecting = true;
    startCell = e.target;
    clearSelection();
    selectCell(e.target);
}

function continueSelection(e) {
    if (!isSelecting || !startCell) return;
    const currentCell = e.target;
    
    calculateSelectionLine(startCell, currentCell);
}

function endSelection() {
    if (!isSelecting) return;
    isSelecting = false;
    
    // Verificar palavra
    const word = selectedCells.map(c => c.textContent).join('');
    const wordReversed = selectedCells.map(c => c.textContent).reverse().join('');
    
    const matchedAnimal = animalsData.find(a => a.name === word || a.name === wordReversed);
    
    if (matchedAnimal && !foundAnimals.has(matchedAnimal.name)) {
        foundAnimals.add(matchedAnimal.name);
        
        // Marcar cells como found
        selectedCells.forEach(c => {
            c.classList.remove('selected');
            c.classList.add('found');
        });
        
        // Riscar o animal na lista
        const animalLi = document.getElementById(`animal-${matchedAnimal.name}`);
        if(animalLi) animalLi.classList.add('found');
        
        // Show modal instead of checking win immediately
        showAnimalModal(matchedAnimal.name);
    } else {
        clearSelection();
    }
    
    startCell = null;
    selectedCells = [];
}

function showAnimalModal(name) {
    animalModalName.textContent = name;
    animalModal.classList.remove('hidden');
}

animalModalBtn.addEventListener('click', () => {
    animalModal.classList.add('hidden');
    // Checar vitória aqui, quando continuar
    if (foundAnimals.size === animalsData.length) {
        setTimeout(() => {
            winModal.classList.remove('hidden');
        }, 400);
    }
});

function selectCell(cell) {
    if (!selectedCells.includes(cell)) {
        selectedCells.push(cell);
        cell.classList.add('selected');
    }
}

function clearSelection() {
    selectedCells.forEach(c => c.classList.remove('selected'));
    selectedCells = [];
}

function calculateSelectionLine(start, end) {
    clearSelection();
    
    const r1 = parseInt(start.dataset.row);
    const c1 = parseInt(start.dataset.col);
    const r2 = parseInt(end.dataset.row);
    const c2 = parseInt(end.dataset.col);
    
    const rowDiff = r2 - r1;
    const colDiff = c2 - c1;
    
    const steps = Math.max(Math.abs(rowDiff), Math.abs(colDiff));
    
    // So permite seleções ortogonais ou diagonais exatas
    if (steps === 0) {
        selectCell(start);
        return;
    }
    
    if (rowDiff !== 0 && colDiff !== 0 && Math.abs(rowDiff) !== Math.abs(colDiff)) {
       // Seleção inválida (L-shape etc), mas a gente seleciona apenas a primeira
       selectCell(start);
       return;
    }

    const rStep = rowDiff === 0 ? 0 : rowDiff / steps;
    const cStep = colDiff === 0 ? 0 : colDiff / steps;
    
    for (let i = 0; i <= steps; i++) {
        const r = r1 + rStep * i;
        const c = c1 + cStep * i;
        const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
        if (cell) selectCell(cell);
    }
}

// Touch Support
function handleTouchStart(e) {
    e.preventDefault(); // prevent scroll
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    if (target && target.classList.contains('cell')) {
        startSelection({ target });
    }
}

function handleTouchMove(e) {
    e.preventDefault();
    if (!isSelecting) return;
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    if (target && target.classList.contains('cell')) {
        continueSelection({ target });
    }
}

function handleTouchEnd(e) {
    endSelection();
}

function setupEventListeners() {
    // Para remover a seleção se o mouse soltar fora da grade
    document.addEventListener('mouseup', endSelection);
    document.addEventListener('touchend', handleTouchEnd);
    restartBtn.addEventListener('click', initGame);
}

// Iniciar o jogo
initGame();
