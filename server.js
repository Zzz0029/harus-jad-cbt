const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3000;

app.use(express.static('public'));
app.use(express.json());

// Endpoint to get questions
app.get('/api/questions', (req, res) => {
    fs.readFile('questions.json', 'utf8', (err, data) => {
        if (err) {
            res.status(500).send('Error reading questions file');
            return;
        }
        const questions = JSON.parse(data);
        // Shuffle questions and options for security
        const shuffledQuestions = questions.sort(() => Math.random() - 0.5).map(q => {
            q.options = q.options.sort(() => Math.random() - 0.5);
            return q;
        });
        res.json(shuffledQuestions);
    });
});

// Endpoint to submit answers
app.post('/api/submit', (req, res) => {
    const userAnswers = req.body.answers;
    fs.readFile('questions.json', 'utf8', (err, data) => {
        if (err) {
            res.status(500).send('Error reading questions file');
            return;
        }
        const questions = JSON.parse(data);
        let score = 0;
        let correctAnswers = 0;

        questions.forEach(question => {
            const userAnswer = userAnswers[question.id];
            if (userAnswer && userAnswer === question.answer) {
                correctAnswers++;
            }
        });

        score = (correctAnswers / questions.length) * 100;

        res.json({
            score: score,
            correctAnswers: correctAnswers,
            totalQuestions: questions.length
        });
    });
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
