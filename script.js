const questionBanks = {
    html: [
        { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"], correctAnswer: "Hyper Text Markup Language" },
        { question: "Which tag is used for the largest heading?", options: ["<h1>", "<h6>", "<head>", "<header>"], correctAnswer: "<h1>" },
        { question: "What is the correct HTML element for inserting a line break?", options: ["<br>", "<break>", "<lb>", "<newline>"], correctAnswer: "<br>" },
        { question: "Which attribute is used to specify a unique ID for an element?", options: ["id", "class", "name", "type"], correctAnswer: "id" },
        { question: "Which tag creates a hyperlink?", options: ["<a>", "<link>", "<href>", "<url>"], correctAnswer: "<a>" }
    ],
    css: [
        { question: "What does CSS stand for?", options: ["Cascading Style Sheets", "Creative Style Sheets", "Computer Style Sheets", "Colorful Style Sheets"], correctAnswer: "Cascading Style Sheets" },
        { question: "Which CSS property changes text color?", options: ["color", "font-color", "text-color", "background-color"], correctAnswer: "color" },
        { question: "How do you select an element with id 'demo'?", options: ["#demo", ".demo", "*demo", "demo"], correctAnswer: "#demo" },
        { question: "Which property controls the spacing between elements?", options: ["margin", "padding", "border", "spacing"], correctAnswer: "margin" },
        { question: "What is the default display value of a div?", options: ["block", "inline", "flex", "grid"], correctAnswer: "block" }
    ],
    javascript: [
        { question: "Which symbol is used for comments in JavaScript?", options: ["//", "/* */", "#", "<!-- -->"], correctAnswer: "//" },
        { question: "How do you declare a variable in JavaScript?", options: ["var", "let", "const", "All of the above"], correctAnswer: "All of the above" },
        { question: "What is the output of typeof null?", options: ["object", "null", "undefined", "string"], correctAnswer: "object" },
        { question: "Which method converts JSON to a JavaScript object?", options: ["JSON.parse()", "JSON.stringify()", "JSON.convert()", "JSON.objectify()"], correctAnswer: "JSON.parse()" },
        { question: "What is the correct way to write an array?", options: ["[1,2,3]", "{1,2,3}", "(1,2,3)", "<1,2,3>"], correctAnswer: "[1,2,3]" }
    ]
};

let quizState = {
    subject: 'html',
    numQuestions: 3,
    timeLimit: 30,
    questions: [],
    currentIndex: 0,
    answers: [],
    timer: null,
    secondsLeft: 30,
    submitted: false,
    score: 0,
    total: 0
};

document.addEventListener('DOMContentLoaded', function() {
    // Load dark mode preference
    const darkMode = localStorage.getItem('techQuizDarkMode') === 'true';
    if (darkMode) {
        document.body.classList.add('dark');
    }

    const darkToggle = document.getElementById('darkToggle');
    if (darkToggle) {
        const icon = darkToggle.querySelector('i');
        if (icon) {
            if (darkMode) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        }

        darkToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark');
            const isDark = document.body.classList.contains('dark');
            localStorage.setItem('techQuizDarkMode', isDark);
            
            const icon = this.querySelector('i');
            if (icon) {
                if (isDark) {
                    icon.classList.remove('fa-moon');
                    icon.classList.add('fa-sun');
                } else {
                    icon.classList.remove('fa-sun');
                    icon.classList.add('fa-moon');
                }
            }
        });
    }

    const path = window.location.pathname;
    if (path.includes('quiz.html')) {
        initQuizPage();
    } else if (path.includes('results.html')) {
        renderResultsPage();
    } else if (path.includes('support.html')) {
        initSupportPage();
    }
});

function initQuizPage() {
    const startBtn = document.getElementById('startQuizBtn');
    if (startBtn) {
        startBtn.addEventListener('click', startQuiz);
    }
}

function initSupportPage() {
    const submitBtn = document.getElementById('supportSubmit');
    if (submitBtn) {
        submitBtn.addEventListener('click', function() {
            const name = document.getElementById('supportName').value.trim();
            const email = document.getElementById('supportEmail').value.trim();
            const message = document.getElementById('supportMsg').value.trim();

            if (!name) {
                alert('⚠️ Please enter your name.');
                document.getElementById('supportName').style.borderColor = '#e74c3c';
                return;
            }
            if (!email) {
                alert('⚠️ Please enter your email address.');
                document.getElementById('supportEmail').style.borderColor = '#e74c3c';
                return;
            }
            if (!email.includes('@') || !email.includes('.')) {
                alert('⚠️ Please enter a valid email address.');
                document.getElementById('supportEmail').style.borderColor = '#e74c3c';
                return;
            }
            if (!message) {
                alert('⚠️ Please enter your message.');
                document.getElementById('supportMsg').style.borderColor = '#e74c3c';
                return;
            }

            alert('✅ Thank you for your message! We\'ll get back to you soon.');
            document.getElementById('supportName').value = '';
            document.getElementById('supportEmail').value = '';
            document.getElementById('supportMsg').value = '';
            
            // Reset border colors
            document.querySelectorAll('.contact-form input, .contact-form textarea').forEach(el => {
                el.style.borderColor = '';
            });
        });

        // Remove red border on focus
        document.querySelectorAll('.contact-form input, .contact-form textarea').forEach(el => {
            el.addEventListener('focus', function() {
                this.style.borderColor = '';
            });
        });
    }
}

function startQuiz() {
    const subject = document.getElementById('subjectSelect').value;
    const num = parseInt(document.getElementById('numSelect').value);
    const time = parseInt(document.getElementById('timeSelect').value);

    const pool = questionBanks[subject] || [];
    if (pool.length === 0) {
        alert('No questions available for this subject.');
        return;
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(num, shuffled.length));

    quizState.subject = subject;
    quizState.numQuestions = selected.length;
    quizState.timeLimit = time;
    quizState.questions = selected;
    quizState.currentIndex = 0;
    quizState.answers = new Array(selected.length).fill(null);
    quizState.submitted = false;
    quizState.secondsLeft = time;
    quizState.score = 0;
    quizState.total = selected.length;

    document.getElementById('quizSetup').classList.add('hidden');
    document.getElementById('quizArea').classList.remove('hidden');

    renderQuestion();
}

function renderQuestion() {
    const qs = quizState.questions;
    if (!qs.length || quizState.submitted) return;

    const idx = quizState.currentIndex;
    const q = qs[idx];
    const total = qs.length;
    const selectedOption = quizState.answers[idx];

    document.getElementById('questionCounter').textContent = `Question ${idx+1}/${total}`;
    document.getElementById('progressText').textContent = `${idx+1} / ${total}`;
    document.getElementById('questionText').textContent = q.question;

    const grid = document.getElementById('optionsGrid');
    grid.innerHTML = '';
    q.options.forEach((opt, i) => {
        const div = document.createElement('div');
        div.className = `option-item ${selectedOption === opt ? 'selected' : ''}`;
        div.textContent = opt;
        div.dataset.optindex = i;
        div.addEventListener('click', function() {
            // Remove required class if user selects an option
            this.parentElement.querySelectorAll('.option-item').forEach(el => {
                el.classList.remove('required');
            });
            quizState.answers[idx] = this.textContent;
            renderQuestion();
        });
        grid.appendChild(div);
    });

    updateTimerDisplay();

    const prevBtn = document.getElementById('prevBtn');
    prevBtn.disabled = idx === 0;
    prevBtn.onclick = function() {
        if (quizState.currentIndex > 0) {
            quizState.currentIndex--;
            renderQuestion();
        }
    };

    const nextBtn = document.getElementById('nextBtn');
    if (idx === total - 1) {
        nextBtn.textContent = 'Submit';
        nextBtn.onclick = function() {
            // Check if current question is answered
            if (quizState.answers[idx] === null) {
                // Highlight the options with red
                const options = document.querySelectorAll('.option-item');
                options.forEach(opt => {
                    opt.classList.add('required');
                });
                alert('⚠️ Please select an answer before submitting!');
                return;
            }
            submitQuiz();
        };
    } else {
        nextBtn.textContent = 'Next';
        nextBtn.onclick = function() {
            // Check if current question is answered before moving to next
            if (quizState.answers[idx] === null) {
                // Highlight the options with red
                const options = document.querySelectorAll('.option-item');
                options.forEach(opt => {
                    opt.classList.add('required');
                });
                alert('⚠️ Please select an answer before proceeding!');
                return;
            }
            quizState.currentIndex++;
            renderQuestion();
        };
    }

    clearInterval(quizState.timer);
    quizState.secondsLeft = quizState.timeLimit;
    updateTimerDisplay();
    quizState.timer = setInterval(() => {
        quizState.secondsLeft--;
        updateTimerDisplay();
        if (quizState.secondsLeft <= 0) {
            clearInterval(quizState.timer);
            alert('⏰ Time is up! Auto-submitting...');
            submitQuiz();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const el = document.getElementById('timerDisplay');
    if (el) {
        el.textContent = quizState.secondsLeft + 's';
    }
}

function submitQuiz() {
    if (quizState.submitted) return;
    clearInterval(quizState.timer);
    quizState.submitted = true;

    let score = 0;
    const qs = quizState.questions;
    qs.forEach((q, i) => {
        const userAns = quizState.answers[i];
        if (userAns && userAns === q.correctAnswer) {
            score++;
        }
    });
    quizState.score = score;
    quizState.total = qs.length;

    const result = {
        subject: quizState.subject,
        score: score,
        total: qs.length,
        percentage: Math.round((score / qs.length) * 100),
        date: new Date().toLocaleString()
    };
    localStorage.setItem('techQuizResult', JSON.stringify(result));

    window.location.href = 'results.html';
}

function renderResultsPage() {
    const container = document.getElementById('resultsContainer');
    const raw = localStorage.getItem('techQuizResult');
    
    if (!raw) {
        container.innerHTML = `
            <div class="result-card">
                <h2>No Results Found</h2>
                <p style="margin: 1rem 0;">Take a quiz first to see your results here.</p>
                <a href="quiz.html" class="btn">Take a Quiz</a>
            </div>
        `;
        return;
    }

    const data = JSON.parse(raw);
    const pass = data.percentage >= 60;
    let message = '';
    if (data.percentage >= 80) message = '🌟 Excellent work! You\'re a tech genius!';
    else if (data.percentage >= 60) message = '👍 Good job! Keep learning and improving!';
    else message = '📚 Keep learning! Practice makes perfect!';

    container.innerHTML = `
        <div class="result-card">
            <h2>📊 Your Results</h2>
            <div class="score-circle">${data.score}/${data.total}</div>
            <p style="font-size:1.2rem; margin:0.5rem 0;">${data.percentage}%</p>
            <div class="status-badge ${pass ? 'status-pass' : 'status-fail'}">
                ${pass ? '✅ PASS' : '❌ FAIL'}
            </div>
            <p><strong>Subject:</strong> ${data.subject.toUpperCase()}</p>
            <p style="margin: 0.8rem 0;">${message}</p>
            <a href="index.html" class="btn">Go Home</a>
        </div>
    `;
}