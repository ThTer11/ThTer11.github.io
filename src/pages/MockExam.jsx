import { useLayoutEffect, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { useLang } from "../App";
import NavBar from "../components/NavBar";
import ExerciseEngine from "../components/exercises/ExerciseEngine";
import { localize } from "../exercises/core/localize";
import { mockExamRepetitionChoices, mockExamTool, mockExamTopics } from "../exercises/definitions/mockExam";
import { courseHintsById } from "../exercises/registry";
import { practiceHref } from "../practice/catalog";
import "../showcase.css";
import "../exercise.css";
import "../practice.css";

const copy = {
  fr: {
    description: "Huit exercices pour s'entraîner sur les objectifs pédagogiques du cours",
    questionsPerTopic: "Questions par objectif",
    start: "Générer le sujet",
    back: "Retour à",
    backToExam: "Retour à l’examen blanc",
  },
  en: {
    description: "Eight exercises to practise the course’s learning objectives",
    questionsPerTopic: "Questions per objective",
    start: "Generate a mock exam",
    back: "Back to",
    backToExam: "Back to the mock exam",
  },
};

export default function MockExam() {
  const { lang, t } = useLang();
  const labels = copy[lang] ?? copy.fr;
  const title = localize(mockExamTool.title, lang);
  const [phase, setPhase] = useState("setup");
  const [setupRequest, setSetupRequest] = useState(0);
  const sessionVisible = phase !== "setup";

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [sessionVisible]);

  return (
    <div className={`showcase-page showcase-page-teaching exercise-page practice-page${sessionVisible ? " exercise-page-session" : ""}`}>
      {!sessionVisible && <NavBar />}
      <main className={`showcase-shell ${sessionVisible ? "exercise-tool-shell" : "practice-shell"}`}>
        {sessionVisible && phase !== "complete" && (
          <button type="button" className="exercise-back-link" onClick={() => setSetupRequest((value) => value + 1)}>
            <ArrowLeftIcon className="exercise-small-icon" aria-hidden="true" />
            {labels.backToExam}
          </button>
        )}
        <ExerciseEngine
          tool={mockExamTool}
          lang={lang}
          courseHints={courseHintsById}
          onPhaseChange={setPhase}
          setupRequest={setupRequest}
          renderSetup={({ onStart, questionCount, setQuestionCount }) => (
            <>
              <Link to={practiceHref(lang)} className="exercise-back-link">
                <ArrowLeftIcon className="exercise-small-icon" aria-hidden="true" />
                {labels.back} {t.practice.title}
              </Link>
              <section className="showcase-panel practice-exam-setup" aria-labelledby="mock-exam-title">
                <header className="practice-heading">
                  <h1 id="mock-exam-title">{title}</h1>
                  <p>{labels.description}</p>
                </header>
                <ol className="practice-exam-topics" role="list">
                  {mockExamTopics.map((topic, index) => (
                    <li key={topic.id}>
                      <span className="practice-exam-topic-number" aria-hidden="true">{index + 1}</span>
                      <span>{localize(topic.title, lang)}</span>
                    </li>
                  ))}
                </ol>
                <fieldset className="exercise-count-control practice-exam-count">
                  <legend>{labels.questionsPerTopic}</legend>
                  <div className="exercise-count-choices">
                    {mockExamRepetitionChoices.map((choice) => {
                      const count = choice * mockExamTopics.length;
                      return (
                        <button key={choice} type="button" className="exercise-count-choice"
                          aria-pressed={count === questionCount} onClick={() => setQuestionCount(count)}>
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <button type="button" className="showcase-action showcase-action-primary" onClick={onStart}>
                  {labels.start}
                  <ArrowRightIcon className="exercise-small-icon" aria-hidden="true" />
                </button>
              </section>
            </>
          )}
        />
      </main>
    </div>
  );
}
