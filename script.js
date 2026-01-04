const ITEMS_PER_PAGE = 107;
let currentPage = 1;
let totalPages = Math.ceil(questions.length / ITEMS_PER_PAGE);

// State to track user answers: { questionId: 'a' | 'b' ... }
let userAnswers = {};

// Load answers from localStorage if available? 
// For this request, user asked for "reset per page", implying session state is fine or simple state.
// We will keep it in memory for simplicity as requested "simple is fine".

function init() {
    renderPagination();
    renderPage(1);
    
    document.getElementById('prev-btn').addEventListener('click', () => changePage(currentPage - 1));
    document.getElementById('next-btn').addEventListener('click', () => changePage(currentPage + 1));
    document.getElementById('reset-page-btn').addEventListener('click', resetCurrentPage);
}

function changePage(page) {
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderPage(currentPage);
    renderPagination();
    window.scrollTo(0, 0);
}

function renderPagination() {
    const container = document.getElementById('pagination-numbers');
    container.innerHTML = '';
    
    // Simple 1 2 3 4 5
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('div');
        btn.className = `page-num ${i === currentPage ? 'active' : ''}`;
        btn.textContent = i;
        btn.onclick = () => changePage(i);
        container.appendChild(btn);
    }

    document.getElementById('prev-btn').disabled = currentPage === 1;
    document.getElementById('next-btn').disabled = currentPage === totalPages;
    document.getElementById('page-indicator').textContent = `Trang ${currentPage}/${totalPages}`;
}

function renderPage(page) {
    const container = document.getElementById('quiz-list');
    container.innerHTML = '';

    const startIdx = (page - 1) * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, questions.length);
    const pageQuestions = questions.slice(startIdx, endIdx);

    // Update progress text for this page? Or total? "Mỗi trang 107 câu"
    // Let's show filtered progress for current page maybe? Or simple count.
    updateStats();

    pageQuestions.forEach(q => {
        const card = document.createElement('div');
        card.className = 'question-card';
        // Check if already answered
        const currentAnswer = userAnswers[q.id];
        
        // Correct answer from the AI-generated key
        const correctAnswer = (typeof answers !== 'undefined' && answers[q.id]) ? answers[q.id] : null;

        card.innerHTML = `
            <div class="q-header">
                <span class="q-id">Câu ${q.id}</span>
                <div class="q-text">${q.text}</div>
            </div>
            <div class="q-options" id="options-${q.id}">
                ${q.options.map(opt => {
                    let className = 'option';
                    if (currentAnswer === opt.let) {
                        // User selected this
                        if (correctAnswer) {
                            className += (currentAnswer === correctAnswer) ? ' correct' : ' incorrect';
                        } else {
                            className += ' selected';
                        }
                    } else if (currentAnswer && correctAnswer && opt.let === correctAnswer) {
                        // Show correct answer if user answered wrong
                         className += ' correct';
                    }
                    
                    return `
                        <div class="${className}" onclick="handleSelect(${q.id}, '${opt.let}')">
                            <span class="opt-char">${opt.let.toUpperCase()}.</span>
                            <span class="opt-text">${opt.text}</span>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        container.appendChild(card);
    });
}

function handleSelect(qId, selectedLetter) {
    // If already answered, do nothing? Or allow change?
    // "Báo ngay lập tức" -> usually implies lock-in or just immediate feedback.
    // Let's allow changing but visual feedback updates instantly.
    
    // Actually typically for instant feedback quiz, once you know the answer (Green/Red), 
    // changing it is trivial. So we just update state.
    
    userAnswers[qId] = selectedLetter;
    
    // Re-render ONLY this question card to avoid full page flicker
    // Or just simple re-render page, fast enough for 100 items?
    // Optimization: find the specific card.
    
    // For simplicity ensuring correct classes:
    renderPage(currentPage);
}

function resetCurrentPage() {
    if (!confirm('Bạn có chắc muốn làm lại trang này?')) return;
    
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, questions.length);
    
    for (let i = startIdx; i < endIdx; i++) {
        const qId = questions[i].id;
        delete userAnswers[qId];
    }
    renderPage(currentPage);
}

function updateStats() {
    const answeredCount = Object.keys(userAnswers).length;
    document.getElementById('progress-text').textContent = `Đã làm: ${answeredCount}/${questions.length}`;
}

// Start
init();
