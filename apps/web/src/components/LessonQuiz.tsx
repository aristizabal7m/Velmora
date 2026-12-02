import { useState, type FormEvent } from 'react'
import type { QuizQuestion } from '../types/api'

interface Props {
  quiz: QuizQuestion[]
  onPassed: () => void
}

/** Quiz de repaso: hay que acertar todas las preguntas para aprobarlo. */
export function LessonQuiz({ quiz, onPassed }: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.map(() => null))
  const [checked, setChecked] = useState(false)

  const allAnswered = answers.every((answer) => answer !== null)
  const allCorrect = quiz.every((question, index) => answers[index] === question.answer)

  function choose(questionIndex: number, optionIndex: number) {
    setAnswers((previous) =>
      previous.map((value, index) => (index === questionIndex ? optionIndex : value)),
    )
    setChecked(false)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setChecked(true)
    if (allCorrect) onPassed()
  }

  return (
    <form className="quiz" onSubmit={submit} aria-labelledby="quiz-title">
      <h2 id="quiz-title">Pon a prueba lo que aprendiste</h2>
      {quiz.map((question, questionIndex) => {
        const correct = answers[questionIndex] === question.answer
        return (
          <fieldset key={question.question} className="quiz-question">
            <legend>
              {questionIndex + 1}. {question.question}
            </legend>
            {question.options.map((option, optionIndex) => (
              <label key={option} className="quiz-option">
                <input
                  type="radio"
                  name={`q-${questionIndex}`}
                  checked={answers[questionIndex] === optionIndex}
                  onChange={() => choose(questionIndex, optionIndex)}
                />
                <span>{option}</span>
              </label>
            ))}
            {checked && (
              <p className={correct ? 'quiz-feedback ok' : 'quiz-feedback bad'}>
                {correct ? 'Correcto. ' : 'Incorrecto. '}
                {correct && question.explanation}
                {!correct && 'Repasa la lección e inténtalo de nuevo.'}
              </p>
            )}
          </fieldset>
        )
      })}
      <button type="submit" disabled={!allAnswered}>
        Comprobar respuestas
      </button>
      {checked && allCorrect && (
        <p className="quiz-result" role="status">
          ¡Muy bien! Ya puedes marcar la lección como completada.
        </p>
      )}
    </form>
  )
}
