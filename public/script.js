const startContainer = document.getElementById('start-container');
const quizContainer = document.getElementById('quiz-container');
const resultContainer = document.getElementById('result-container');
const startBtn = document.getElementById('start-btn');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitBtn = document.getElementById('submit-btn');
const scoreEl = document.getElementById('score');
const correctAnswersEl = document.getElementById('correct-answers');
const totalQuestionsEl = document.getElementById('total-questions');

let questions = [];
let currentQuestionIndex = 0;
let userAnswers = {};

// --- Security Features ---
function requestFullScreen() {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
        elem.requestFullscreen();
    } else if (elem.mozRequestFullScreen) { /* Firefox */
        elem.mozRequestFullScreen();
    } else if (elem.webkitRequestFullscreen) { /* Chrome, Safari & Opera */
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { /* IE/Edge */
        elem.msRequestFullscreen();
    }
}

function exitHandler() {
    if (!document.fullscreenElement && !document.webkitIsFullScreen && !document.mozFullScreen && !document.msFullscreenElement) {
        // Only show alert if the quiz has started and not finished
        if (!quizContainer.classList.contains('hidden') && resultContainer.classList.contains('hidden')) {
            alert('Peringatan: Anda telah keluar dari mode layar penuh. Ini dapat dianggap sebagai pelanggaran.');
            // Optionally, auto-submit or penalize the user here
        }
    }
}

document.addEventListener('fullscreenchange', exitHandler, false);
document.addEventListener('mozfullscreenchange', exitHandler, false);
document.addEventListener('MSFullscreenChange', exitHandler, false);
document.addEventListener('webkitfullscreenchange', exitHandler, false);


// --- Quiz Logic ---
async function fetchQuestions() {
    try {
        const response = await fetch('/api/questions');
        questions = await response.json();
    } catch (error) {
        console.error('Failed to fetch questions:', error);
        questionText.textContent = 'Gagal memuat soal. Silakan coba lagi nanti.';
    }
}

function showQuestion(index) {
    const question = questions[index];
    questionText.textContent = `${index + 1}. ${question.question}`;
    optionsContainer.innerHTML = '';

    question.options.forEach(option => {
        const optionDiv = document.createElement('div');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `question-${question.id}`;
        input.value = option;
        input.id = `q${question.id}-${option}`;

        // Restore previous answer if exists
        if (userAnswers[question.id] === option) {
            input.checked = true;
        }

        input.addEventListener('change', () => {
            userAnswers[question.id] = option;
        });

        const label = document.createElement('label');
        label.htmlFor = `q${question.id}-${option}`;
        label.textContent = option;

        optionDiv.appendChild(input);
        optionDiv.appendChild(label);
        optionsContainer.appendChild(optionDiv);
    });

    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === questions.length - 1;
}

async function submitExam() {
    try {
        const response = await fetch('/api/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: userAnswers })
        });
        const result = await response.json();
        showResult(result);
    } catch (error) {
        console.error('Failed to submit answers:', error);
    }
}

function showResult(result) {
    quizContainer.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    scoreEl.textContent = result.score.toFixed(2);
    correctAnswersEl.textContent = result.correctAnswers;
    totalQuestionsEl.textContent = result.totalQuestions;

    // Exit fullscreen when exam is done
    if (document.exitFullscreen) {
        document.exitFullscreen();
    }
}

startBtn.addEventListener('click', async () => {
    startContainer.classList.add('hidden');
    quizContainer.classList.remove('hidden');
    requestFullScreen();
    await fetchQuestions();
    if (questions.length > 0) {
        showQuestion(currentQuestionIndex);
    }
});

prevBtn.addEventListener('click', () => {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion(currentQuestionIndex);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        showQuestion(currentQuestionIndex);
    }
});

submitBtn.addEventListener('click', () => {
    const confirmation = confirm('Apakah Anda yakin ingin mengirimkan jawaban Anda?');
    if (confirmation) {
        submitExam();
    }
});
