import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useState } from 'react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'

interface Question {
  id: number
  question: string
  options: string[]
  correct: number
  explanation: string
  category: string
}

export default function Assessment() {
  const [started, setStarted] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([])
  const [showResults, setShowResults] = useState(false)

  const questions: Question[] = [
    {
      id: 1,
      category: "Pathways",
      question: "Which of the following factors is measured by BOTH PT and PTT?",
      options: ["Factor VII", "Factor VIII", "Factor IX", "Factor X"],
      correct: 3,
      explanation: "Factor X is part of the common pathway and is measured by both PT (extrinsic + common) and PTT (intrinsic + common). Factors VII is extrinsic only, VIII and IX are intrinsic only."
    },
    {
      id: 2,
      category: "Mixing Studies",
      question: "A mixing study shows correction immediately but prolongation after incubation. This pattern suggests:",
      options: [
        "Factor deficiency",
        "Lupus anticoagulant",
        "Time-dependent inhibitor (e.g., factor VIII inhibitor)",
        "Heparin contamination"
      ],
      correct: 2,
      explanation: "Time-dependent inhibitors (typically acquired factor VIII inhibitors) show initial correction but become prolonged after incubation at 37°C. Lupus anticoagulant doesn't correct. Factor deficiency corrects and stays corrected."
    },
    {
      id: 3,
      category: "vWD",
      question: "A patient has normal vWF antigen but low vWF activity and low factor VIII. Which vWD type is most likely?",
      options: ["Type 1", "Type 2A", "Type 2N", "Type 3"],
      correct: 2,
      explanation: "Type 2N vWD has a defect in factor VIII binding. vWF levels and activity are normal, but factor VIII is disproportionately low because vWF cannot protect it from degradation. Can mimic mild hemophilia A."
    },
    {
      id: 4,
      category: "Hemophilia",
      question: "Which statement about hemophilia is TRUE?",
      options: [
        "Hemophilia A is more common than hemophilia B",
        "Both are autosomal recessive disorders",
        "PT is prolonged in both types",
        "Hemophilia B has lower factor VIII levels"
      ],
      correct: 0,
      explanation: "Hemophilia A (factor VIII deficiency) is about 5x more common than hemophilia B (factor IX deficiency). Both are X-linked recessive, not autosomal. PT is normal in both (only PTT is prolonged). Hemophilia B has normal factor VIII but low factor IX."
    },
    {
      id: 5,
      category: "DIC vs Liver",
      question: "Which finding best distinguishes DIC from liver disease?",
      options: [
        "Prolonged PT and PTT",
        "Low fibrinogen",
        "Markedly elevated D-dimer",
        "Thrombocytopenia"
      ],
      correct: 2,
      explanation: "Markedly elevated D-dimer (>20 μg/mL) is characteristic of DIC due to active fibrinolysis. Liver disease may have mildly elevated D-dimer. Both can have prolonged PT/PTT, low fibrinogen, and thrombocytopenia. Factor VIII is typically low in DIC but normal/high in liver disease."
    },
    {
      id: 6,
      category: "Platelet Function",
      question: "Glanzmann thrombasthenia is caused by deficiency of which platelet receptor?",
      options: ["GPIb-V-IX", "GPIIb/IIIa", "GPVI", "P2Y12"],
      correct: 1,
      explanation: "Glanzmann thrombasthenia is caused by deficiency of GPIIb/IIIa (integrin αIIbβ3), which binds fibrinogen and is required for platelet aggregation. Bernard-Soulier is GPIb deficiency."
    },
    {
      id: 7,
      category: "Thrombophilias",
      question: "Which thrombophilia test can be performed while a patient is on warfarin?",
      options: [
        "Protein C activity",
        "Protein S activity",
        "Factor V Leiden mutation",
        "Antithrombin activity"
      ],
      correct: 2,
      explanation: "Factor V Leiden is a genetic test (PCR) and is not affected by anticoagulation. Protein C and S are vitamin K-dependent and decrease on warfarin. Antithrombin is not affected by warfarin but decreases on heparin."
    },
    {
      id: 8,
      category: "Lupus Anticoagulant",
      question: "Despite its name, lupus anticoagulant causes:",
      options: [
        "Increased bleeding risk",
        "Prolonged bleeding time",
        "Thrombosis",
        "Thrombocytosis"
      ],
      correct: 2,
      explanation: "Lupus anticoagulant is paradoxically PRO-thrombotic despite prolonging PTT in vitro. It is associated with venous and arterial thrombosis and pregnancy morbidity (antiphospholipid syndrome)."
    },
    {
      id: 9,
      category: "Anticoagulants",
      question: "Which vitamin K-dependent factor has the SHORTEST half-life?",
      options: ["Factor II", "Factor VII", "Factor IX", "Factor X"],
      correct: 1,
      explanation: "Factor VII has the shortest half-life (~6 hours) of the vitamin K-dependent factors, which is why PT prolongs first during warfarin therapy. Factor II has the longest half-life (60-72 hours)."
    },
    {
      id: 10,
      category: "Lab Operations",
      question: "Hemolysis in a coagulation specimen typically causes:",
      options: [
        "Falsely prolonged PT/PTT",
        "Falsely shortened PT/PTT",
        "No effect on PT/PTT",
        "Only affects fibrinogen"
      ],
      correct: 1,
      explanation: "Hemolysis releases tissue factor and phospholipids from red blood cells, activating coagulation and causing falsely SHORTENED clotting times. Hemolyzed specimens should be rejected and recollected."
    },
    {
      id: 11,
      category: "Factor Assays",
      question: "Factor XIII deficiency is unique because:",
      options: [
        "It prolongs both PT and PTT",
        "It is NOT detected by PT or PTT",
        "It only affects arterial thrombosis",
        "It requires vitamin K"
      ],
      correct: 1,
      explanation: "Factor XIII cross-links fibrin AFTER clot formation, so it does not affect PT or PTT (which measure time to initial clot). Requires specific testing (urea clot lysis or quantitative assay). Causes delayed bleeding and poor wound healing."
    },
    {
      id: 12,
      category: "Pre-analytical",
      question: "An underfilled citrate tube causes:",
      options: [
        "Falsely shortened PT/PTT",
        "Falsely prolonged PT/PTT",
        "Hemolysis",
        "No effect on results"
      ],
      correct: 1,
      explanation: "Underfilled tubes have excess citrate relative to blood volume, which dilutes coagulation factors and causes falsely PROLONGED clotting times. Tubes must be filled to the marked line (9:1 blood:citrate ratio)."
    },
    {
      id: 13,
      category: "Monitoring",
      question: "LMWH (low molecular weight heparin) is best monitored using:",
      options: ["PT", "PTT", "Anti-Xa assay", "TT (thrombin time)"],
      correct: 2,
      explanation: "LMWH has preferential anti-Xa activity and minimally affects PTT at therapeutic doses. Anti-Xa assay (calibrated for LMWH) is the specific test. Most patients don't require monitoring unless in special populations (renal failure, obesity, pregnancy)."
    },
    {
      id: 14,
      category: "vWD",
      question: "Type 2B vWD is characterized by:",
      options: [
        "Absent high molecular weight multimers",
        "Low vWF antigen with normal activity",
        "Isolated low factor VIII",
        "Normal PFA-100"
      ],
      correct: 0,
      explanation: "Type 2B vWD has gain-of-function mutation causing spontaneous binding to platelets. This leads to loss of high molecular weight multimers, often with mild thrombocytopenia. Shows increased RIPA (ristocetin-induced platelet aggregation)."
    },
    {
      id: 15,
      category: "Integration",
      question: "PT prolonged + PTT normal suggests a defect in:",
      options: [
        "Intrinsic pathway only",
        "Extrinsic pathway or early common pathway",
        "Common pathway (factor X, V, II, I)",
        "Factor VIII"
      ],
      correct: 1,
      explanation: "Isolated PT prolongation suggests extrinsic pathway (factor VII) or early common pathway before it affects PTT. Most commonly: factor VII deficiency, early warfarin effect, or mild vitamin K deficiency. If common pathway factors (X, V, II, I) are affected, both PT and PTT would be prolonged."
    }
  ]

  const handleStart = () => {
    setStarted(true)
    setCurrentQuestion(0)
    setSelectedAnswers(new Array(questions.length).fill(null))
    setShowResults(false)
  }

  const handleReset = () => {
    setStarted(false)
    setCurrentQuestion(0)
    setSelectedAnswers([])
    setShowResults(false)
  }

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers]
    newAnswers[currentQuestion] = answerIndex
    setSelectedAnswers(newAnswers)
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = () => {
    setShowResults(true)
  }

  const calculateScore = () => {
    let correct = 0
    selectedAnswers.forEach((answer, index) => {
      if (answer === questions[index].correct) {
        correct++
      }
    })
    return correct
  }

  const currentQ = questions[currentQuestion]

  if (!started) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Assessment
            </h1>
            <p className="text-muted-foreground">
              Test your coagulation knowledge
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Coagulation Mastery Assessment</CardTitle>
            <CardDescription>
              Challenge yourself with {questions.length} comprehensive questions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-accent rounded-lg">
              <h3 className="font-semibold mb-2">Assessment Details:</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
                <li>{questions.length} multiple choice questions</li>
                <li>Covers all major coagulation topics</li>
                <li>Immediate feedback on each question</li>
                <li>Session-only results (not saved or tracked)</li>
                <li>Educational purposes only</li>
              </ul>
            </div>

            <div className="p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-lg">
              <p className="text-sm">
                <strong>Note:</strong> This assessment uses synthetic scenarios for educational
                purposes. Results are not saved and are for learning only.
              </p>
            </div>

            <Button onClick={handleStart} className="w-full" size="lg">
              Start Assessment
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showResults) {
    const score = calculateScore()
    const percentage = Math.round((score / questions.length) * 100)

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Assessment Results
            </h1>
          </div>
        </div>

        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle>Your Score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-6">
              <div className="text-6xl font-bold text-primary mb-2">
                {percentage}%
              </div>
              <p className="text-lg text-muted-foreground">
                You answered {score} out of {questions.length} questions correctly
              </p>
            </div>

            <div className="p-4 bg-accent rounded-lg">
              <p className="text-sm text-center">
                {percentage >= 90 && "Excellent! You have mastered coagulation concepts."}
                {percentage >= 75 && percentage < 90 && "Great job! You have a strong understanding of coagulation."}
                {percentage >= 60 && percentage < 75 && "Good effort! Review the topics you missed for improvement."}
                {percentage < 60 && "Keep studying! Review the modules and try again."}
              </p>
            </div>

            <Button onClick={handleReset} className="w-full" size="lg">
              <RotateCcw className="mr-2 h-4 w-4" />
              Take Assessment Again
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Question Review</CardTitle>
            <CardDescription>Review your answers and explanations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((q, index) => {
              const userAnswer = selectedAnswers[index]
              const isCorrect = userAnswer === q.correct

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-lg border-2 ${
                    isCorrect
                      ? 'border-green-500 bg-green-500/5'
                      : 'border-red-500 bg-red-500/5'
                  }`}
                >
                  <div className="flex items-start gap-2 mb-2">
                    <span className="font-bold">{index + 1}.</span>
                    <div className="flex-1">
                      <p className="font-medium mb-2">{q.question}</p>
                      <p className="text-sm mb-1">
                        <strong className={isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                          Your answer:
                        </strong>{' '}
                        {userAnswer !== null ? q.options[userAnswer] : 'Not answered'}
                      </p>
                      {!isCorrect && (
                        <p className="text-sm mb-2">
                          <strong className="text-green-600 dark:text-green-400">Correct answer:</strong> {q.options[q.correct]}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Assessment
          </h1>
          <p className="text-muted-foreground">
            Question {currentQuestion + 1} of {questions.length}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">{currentQ.category}</span>
            <span className="text-sm font-medium">
              {currentQuestion + 1}/{questions.length}
            </span>
          </div>
          <CardTitle className="text-xl">{currentQ.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  selectedAnswers[currentQuestion] === index
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <span className="font-medium">{String.fromCharCode(65 + index)}.</span> {option}
              </button>
            ))}
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              variant="outline"
              className="flex-1"
            >
              Previous
            </Button>

            {currentQuestion < questions.length - 1 ? (
              <Button
                onClick={handleNext}
                disabled={selectedAnswers[currentQuestion] === null}
                className="flex-1"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={selectedAnswers.some(a => a === null)}
                className="flex-1"
              >
                Submit Assessment
              </Button>
            )}
          </div>

          <div className="pt-4">
            <div className="flex gap-1 flex-wrap">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-8 h-8 rounded text-xs font-medium ${
                    selectedAnswers[index] !== null
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-accent text-muted-foreground'
                  } ${
                    currentQuestion === index ? 'ring-2 ring-primary ring-offset-2' : ''
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-yellow-500/50">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> Your responses are not saved or tracked. This assessment is for
            educational purposes only and results are session-only.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
