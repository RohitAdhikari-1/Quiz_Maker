// script.js

let quizzes = JSON.parse(localStorage.getItem("quizzes")) || [];

let currentQuiz = null;
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = [];

function showSection(sectionId){

  document.querySelectorAll(".section").forEach(section=>{
    section.classList.remove("active");
  });

  document.getElementById(sectionId).classList.add("active");

  if(sectionId === "quizList"){
    renderQuizList();
  }
}

/* ---------------- AUTH ---------------- */

function showTab(tabId, btn){

  document.querySelectorAll(".tab-content").forEach(tab=>{
    tab.classList.remove("active-tab-content");
  });

  document.getElementById(tabId)
    .classList.add("active-tab-content");

  document.querySelectorAll(".tab-btn").forEach(b=>{
    b.classList.remove("active-tab");
  });

  btn.classList.add("active-tab");
}

function registerUser(){

  let name = document.getElementById("registerName").value;
  let email = document.getElementById("registerEmail").value;
  let password = document.getElementById("registerPassword").value;

  if(!name || !email || !password){
    alert("Please fill all fields");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  users.push({
    name,
    email,
    password
  });

  localStorage.setItem("users", JSON.stringify(users));

  alert("Registration Successful!");
}

function loginUser(){

  let email = document.getElementById("loginEmail").value;
  let password = document.getElementById("loginPassword").value;

  let users = JSON.parse(localStorage.getItem("users")) || [];

  let user = users.find(
    u => u.email === email && u.password === password
  );

  if(user){
    localStorage.setItem("loggedInUser", JSON.stringify(user));
    alert("Login Successful");
    showSection("home");
  }else{
    alert("Invalid Credentials");
  }
}

/* ---------------- CREATE QUIZ ---------------- */

function addQuestion(){

  let container = document.getElementById("questionsContainer");

  let questionDiv = document.createElement("div");
  questionDiv.classList.add("question-box");

  questionDiv.innerHTML = `
    <input type="text" class="question-input"
      placeholder="Enter Question">

    <input type="text" class="option-input"
      placeholder="Option 1">

    <input type="text" class="option-input"
      placeholder="Option 2">

    <input type="text" class="option-input"
      placeholder="Option 3">

    <input type="text" class="option-input"
      placeholder="Option 4">

    <input type="number" class="correct-answer"
      min="1" max="4"
      placeholder="Correct Answer (1-4)">
  `;

  container.appendChild(questionDiv);
}

addQuestion();

function saveQuiz(){

  let title = document.getElementById("quizTitle").value;

  if(!title){
    alert("Please enter quiz title");
    return;
  }

  let questionBoxes =
    document.querySelectorAll(".question-box");

  let questions = [];

  questionBoxes.forEach(box=>{

    let question =
      box.querySelector(".question-input").value;

    let options =
      [...box.querySelectorAll(".option-input")]
      .map(opt=>opt.value);

    let correct =
      parseInt(
        box.querySelector(".correct-answer").value
      ) - 1;

    questions.push({
      question,
      options,
      correct
    });
  });

  quizzes.push({
    title,
    questions
  });

  localStorage.setItem("quizzes", JSON.stringify(quizzes));

  alert("Quiz Saved!");

  document.getElementById("quizTitle").value = "";
  document.getElementById("questionsContainer").innerHTML = "";

  addQuestion();
}

/* ---------------- QUIZ LIST ---------------- */

function renderQuizList(){

  let container =
    document.getElementById("quizListContainer");

  container.innerHTML = "";

  if(quizzes.length === 0){
    container.innerHTML = "<p>No quizzes available.</p>";
    return;
  }

  quizzes.forEach((quiz,index)=>{

    let div = document.createElement("div");
    div.classList.add("quiz-item");

    div.innerHTML = `
      <h3>${quiz.title}</h3>

      <button onclick="startQuiz(${index})">
        Start Quiz
      </button>
    `;

    container.appendChild(div);
  });
}

/* ---------------- TAKE QUIZ ---------------- */

function startQuiz(index){

  currentQuiz = quizzes[index];
  currentQuestionIndex = 0;
  score = 0;
  userAnswers = [];

  document.getElementById("takeQuizTitle")
    .innerText = currentQuiz.title;

  showSection("takeQuiz");

  loadQuestion();
}

function loadQuestion(){

  let questionData =
    currentQuiz.questions[currentQuestionIndex];

  let container =
    document.getElementById("quizQuestionContainer");

  container.innerHTML = `
    <h3>
      Question ${currentQuestionIndex + 1}
    </h3>

    <p>${questionData.question}</p>

    ${questionData.options.map((opt,i)=>`
      <label>
        <input type="radio"
          name="answer"
          value="${i}">
        ${opt}
      </label>
      <br><br>
    `).join("")}
  `;
}

function nextQuestion(){

  let selected =
    document.querySelector('input[name="answer"]:checked');

  if(!selected){
    alert("Please select an answer");
    return;
  }

  let answer = parseInt(selected.value);

  userAnswers.push(answer);

  if(answer ===
    currentQuiz.questions[currentQuestionIndex].correct){
      score++;
  }

  currentQuestionIndex++;

  if(currentQuestionIndex <
    currentQuiz.questions.length){

      loadQuestion();

  }else{
      showResults();
  }
}

/* ---------------- RESULTS ---------------- */

function showResults(){

  showSection("resultSection");

  document.getElementById("scoreText")
    .innerText =
      `You scored ${score} out of ${currentQuiz.questions.length}`;

  let answerDiv =
    document.getElementById("correctAnswers");

  answerDiv.innerHTML = "";

  currentQuiz.questions.forEach((q,index)=>{

    answerDiv.innerHTML += `
      <div style="margin-bottom:20px;">
        <strong>Q${index + 1}:</strong>
        ${q.question}
        <br>

        <span>
          Correct Answer:
          ${q.options[q.correct]}
        </span>
      </div>
    `;
  });
}