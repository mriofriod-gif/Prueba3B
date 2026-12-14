const startScreen = document.getElementById("start-screen");
const introScreen = document.getElementById("intro-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const studentForm = document.getElementById("student-form");
const attemptWarning = document.getElementById("attempt-warning");

const STORAGE_KEY = "evaluacion_python_saw_completada_v1";
const ATTEMPT_KEY = "evaluacion_python_saw_iniciada_v1";

let estudiante = { nombre: "", curso: "" };
let indice = 0;
let puntaje = 0;
let tiempoRestante = 15;
let temporizador = null;
let respondida = false;

function intentoRegistrado() {
  return localStorage.getItem(STORAGE_KEY) !== null ||
         localStorage.getItem(ATTEMPT_KEY) !== null;
}

function bloquearFormulario() {
  attemptWarning.textContent = "Este navegador ya registra un intento de esta evaluación. No se puede iniciar otra vez.";
  attemptWarning.classList.remove("hidden");
  studentForm.querySelectorAll("input, button").forEach(el => el.disabled = true);
}

if (intentoRegistrado()) bloquearFormulario();

studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (intentoRegistrado()) { bloquearFormulario(); return; }

  const nombre = document.getElementById("student-name").value.trim();
  const curso = document.getElementById("student-course").value.trim();
  if (!nombre || !curso) return;

  estudiante = { nombre, curso };
  // Se bloquea el intento desde el registro inicial, incluso si se recarga la página.
  localStorage.setItem(ATTEMPT_KEY, JSON.stringify({
    nombre: estudiante.nombre, curso: estudiante.curso, fecha: new Date().toISOString()
  }));

  startScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
});

document.getElementById("begin-quiz").addEventListener("click", () => {
  introScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  mostrarPregunta();
});

function mostrarPregunta() {
  respondida = false;
  tiempoRestante = 15;
  const actual = preguntas[indice];

  document.getElementById("question-counter").textContent =
    `PREGUNTA ${String(indice + 1).padStart(2, "0")} / ${preguntas.length}`;
  document.getElementById("time-left").textContent = tiempoRestante;
  document.getElementById("progress-bar").style.width =
    `${((indice + 1) / preguntas.length) * 100}%`;
  document.getElementById("question-text").textContent = actual.pregunta;

  const answers = document.getElementById("answers");
  answers.innerHTML = "";

  actual.opciones.forEach((opcion, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer";
    const letter = document.createElement("span");
    letter.className = "answer-letter";
    letter.textContent = String.fromCharCode(65 + i);
    const text = document.createElement("span");
    text.textContent = opcion;
    button.append(letter, text);
    button.addEventListener("click", () => seleccionarRespuesta(i, button));
    answers.appendChild(button);
  });

  clearInterval(temporizador);
  temporizador = setInterval(() => {
    tiempoRestante--;
    document.getElementById("time-left").textContent = tiempoRestante;
    if (tiempoRestante <= 0) {
      clearInterval(temporizador);
      avanzarPregunta();
    }
  }, 1000);
}

function seleccionarRespuesta(opcionElegida, boton) {
  if (respondida) return;
  respondida = true;
  clearInterval(temporizador);
  if (opcionElegida === preguntas[indice].correcta) puntaje++;

  document.querySelectorAll(".answer").forEach(btn => btn.disabled = true);
  boton.classList.add("selected");
  setTimeout(avanzarPregunta, 450);
}

function avanzarPregunta() {
  if (indice < preguntas.length - 1) {
    indice++;
    mostrarPregunta();
  } else {
    finalizarEvaluacion();
  }
}

function finalizarEvaluacion() {
  clearInterval(temporizador);
  const resultado = {
    nombre: estudiante.nombre, curso: estudiante.curso, puntaje,
    total: preguntas.length, fecha: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resultado));
  localStorage.removeItem(ATTEMPT_KEY);

  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
  document.getElementById("final-score").textContent = puntaje;
  document.getElementById("result-name").textContent = estudiante.nombre;
  document.getElementById("result-course").textContent = estudiante.curso;
  document.getElementById("correct-count").textContent = `${puntaje} de ${preguntas.length}`;
  document.getElementById("incorrect-count").textContent = `${preguntas.length - puntaje} de ${preguntas.length}`;

  let mensaje = "Debes seguir practicando. Repasa los fundamentos y vuelve a intentarlo en tus ejercicios.";
  if (puntaje >= 9) mensaje = "Excelente trabajo. Has superado la prueba con un gran resultado.";
  else if (puntaje >= 7) mensaje = "Buen trabajo. Tienes una buena base de los conceptos iniciales.";
  else if (puntaje >= 5) mensaje = "Has avanzado, pero necesitas reforzar algunos conceptos.";
  document.getElementById("result-message").textContent = mensaje;
}
