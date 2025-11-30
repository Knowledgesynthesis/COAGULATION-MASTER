import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useState } from 'react'

interface CaseData {
  id: number
  title: string
  presentation: string
  labs: {
    pt?: string
    ptt?: string
    fibrinogen?: string
    dDimer?: string
    platelets?: string
    factorVIII?: string
    mixing?: string
    other?: string
  }
  question: string
  options: string[]
  correct: number
  explanation: string
}

export default function Cases() {
  const [selectedCase, setSelectedCase] = useState<number | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)

  const cases: CaseData[] = [
    {
      id: 1,
      title: "Case 1: Prolonged PT and PTT",
      presentation: "A 55-year-old patient with history of alcohol abuse presents with easy bruising.",
      labs: {
        pt: "22 seconds (normal 11-13)",
        ptt: "58 seconds (normal 25-35)",
        fibrinogen: "120 mg/dL (normal 200-400)",
        dDimer: "1.2 μg/mL (normal <0.5)",
        platelets: "180,000/μL",
        factorVIII: "85%"
      },
      question: "Most likely diagnosis?",
      options: [
        "DIC",
        "Liver disease",
        "Vitamin K deficiency",
        "Hemophilia A"
      ],
      correct: 1,
      explanation: "Liver disease: Both PT and PTT prolonged, low fibrinogen, normal factor VIII (not synthesized in liver), mild D-dimer elevation. Factor VIII would be low in DIC. Vitamin K deficiency would correct with vitamin K. Hemophilia A would have normal PT and isolated PTT prolongation."
    },
    {
      id: 2,
      title: "Case 2: Isolated PTT Prolongation",
      presentation: "A 28-year-old male with recurrent hemarthrosis since childhood.",
      labs: {
        pt: "12 seconds",
        ptt: "68 seconds",
        mixing: "Immediate mix: 32 sec, Incubated mix: 34 sec (corrects)",
        factorVIII: "2%",
        platelets: "250,000/μL"
      },
      question: "Most likely diagnosis?",
      options: [
        "Hemophilia A",
        "Hemophilia B",
        "von Willebrand disease Type 3",
        "Acquired hemophilia"
      ],
      correct: 0,
      explanation: "Hemophilia A: Severe factor VIII deficiency (<1% is severe, this is 2%), isolated PTT prolongation, lifelong bleeding history, mixing study corrects (deficiency not inhibitor). Hemophilia B would have low factor IX. Acquired hemophilia would show time-dependent inhibitor pattern. vWD Type 3 would have even lower factor VIII and other vWF abnormalities."
    },
    {
      id: 3,
      title: "Case 3: DIC Pattern",
      presentation: "A 45-year-old septic patient in ICU with oozing from IV sites.",
      labs: {
        pt: "24 seconds",
        ptt: "72 seconds",
        fibrinogen: "75 mg/dL",
        dDimer: ">20 μg/mL (markedly elevated)",
        platelets: "45,000/μL",
        other: "Schistocytes present on blood smear"
      },
      question: "Most likely diagnosis?",
      options: [
        "Liver disease",
        "Vitamin K deficiency",
        "DIC",
        "Massive transfusion"
      ],
      correct: 2,
      explanation: "DIC: Classic pattern with prolonged PT/PTT, low fibrinogen, markedly elevated D-dimer, thrombocytopenia, and schistocytes. Triggered by sepsis. Liver disease would not have this degree of D-dimer elevation or schistocytes. Factor VIII would be normal in liver disease."
    },
    {
      id: 4,
      title: "Case 4: Lupus Anticoagulant",
      presentation: "A 32-year-old woman with history of DVT and two miscarriages.",
      labs: {
        pt: "12 seconds",
        ptt: "58 seconds",
        mixing: "Immediate: 52 sec, Incubated: 54 sec (does not correct)",
        other: "dRVVT prolonged, corrects with excess phospholipid"
      },
      question: "Most likely diagnosis?",
      options: [
        "Factor VIII deficiency",
        "Lupus anticoagulant (APS)",
        "Heparin contamination",
        "Factor XI deficiency"
      ],
      correct: 1,
      explanation: "Lupus anticoagulant: Isolated PTT prolongation with non-correcting mixing study, history of thrombosis (DVT) and pregnancy morbidity (miscarriages), dRVVT confirms phospholipid-dependent inhibitor. Despite prolonging PTT, LA causes THROMBOSIS. Factor deficiencies would correct in mixing study. Heparin would prolong TT and be clinically obvious."
    },
    {
      id: 5,
      title: "Case 5: Warfarin Effect",
      presentation: "A 70-year-old on warfarin for atrial fibrillation, routine monitoring.",
      labs: {
        pt: "28 seconds",
        ptt: "38 seconds",
        other: "INR 3.5 (target 2-3)"
      },
      question: "Which factor is affected FIRST by warfarin?",
      options: [
        "Factor II (prothrombin)",
        "Factor VII",
        "Factor IX",
        "Factor X"
      ],
      correct: 1,
      explanation: "Factor VII has the shortest half-life (~6 hours) of the vitamin K-dependent factors, so it decreases first during warfarin therapy. However, therapeutic anticoagulation requires depletion of factor II (half-life 60-72 hours). This is why bridging with heparin is sometimes needed when starting warfarin."
    },
    {
      id: 6,
      title: "Case 6: vWD Type 1",
      presentation: "A 25-year-old woman with lifelong history of heavy menstrual bleeding and easy bruising.",
      labs: {
        pt: "12 seconds",
        ptt: "42 seconds",
        other: "vWF:Ag 35%, vWF activity 30%, Factor VIII 38%, PFA-100 prolonged"
      },
      question: "Most likely diagnosis?",
      options: [
        "vWD Type 1",
        "vWD Type 2A",
        "Hemophilia A carrier",
        "Platelet function disorder"
      ],
      correct: 0,
      explanation: "vWD Type 1: Proportional decrease in vWF antigen, activity, and factor VIII. Most common type of vWD. Prolonged PTT due to low factor VIII. PFA-100 prolonged due to impaired platelet adhesion. Type 2 would show disproportionate decrease in activity vs antigen. Hemophilia A carrier might have low VIII but normal vWF."
    }
  ]

  const handleSelectCase = (caseId: number) => {
    setSelectedCase(caseId)
    setSelectedAnswer(null)
    setShowExplanation(false)
  }

  const handleAnswerSelect = (optionIndex: number) => {
    setSelectedAnswer(optionIndex)
    setShowExplanation(false)
  }

  const handleSubmit = () => {
    setShowExplanation(true)
  }

  const currentCase = cases.find(c => c.id === selectedCase)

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
            Integrated Case Reasoning
          </h1>
          <p className="text-muted-foreground">
            Apply your coagulation knowledge to clinical scenarios
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Case Selection</CardTitle>
          <CardDescription>Choose a case to analyze</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-3">
            {cases.map((caseItem) => (
              <Button
                key={caseItem.id}
                variant={selectedCase === caseItem.id ? "default" : "outline"}
                className="h-auto py-3 px-4 justify-start text-left"
                onClick={() => handleSelectCase(caseItem.id)}
              >
                {caseItem.title}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {currentCase && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle>{currentCase.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Clinical Presentation */}
            <div>
              <h3 className="font-semibold mb-2">Clinical Presentation</h3>
              <p className="text-sm text-muted-foreground">{currentCase.presentation}</p>
            </div>

            {/* Laboratory Results */}
            <div>
              <h3 className="font-semibold mb-3">Laboratory Results</h3>
              <div className="grid md:grid-cols-2 gap-3">
                {Object.entries(currentCase.labs).map(([key, value]) => (
                  <div key={key} className="p-3 bg-accent rounded-lg">
                    <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </div>
                    <div className="text-sm">{value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Question */}
            <div>
              <h3 className="font-semibold mb-3">{currentCase.question}</h3>
              <div className="space-y-2">
                {currentCase.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    className={`w-full p-3 text-left rounded-lg border-2 transition-all ${
                      selectedAnswer === index
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    } ${
                      showExplanation && index === currentCase.correct
                        ? 'border-green-500 bg-green-500/10'
                        : ''
                    } ${
                      showExplanation && selectedAnswer === index && index !== currentCase.correct
                        ? 'border-red-500 bg-red-500/10'
                        : ''
                    }`}
                    disabled={showExplanation}
                  >
                    <span className="text-sm font-medium">{String.fromCharCode(65 + index)}. {option}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            {!showExplanation && selectedAnswer !== null && (
              <Button onClick={handleSubmit} className="w-full">
                Submit Answer
              </Button>
            )}

            {/* Explanation */}
            {showExplanation && (
              <div className={`p-4 rounded-lg border-2 ${
                selectedAnswer === currentCase.correct
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-red-500 bg-red-500/10'
              }`}>
                <h3 className="font-semibold mb-2">
                  {selectedAnswer === currentCase.correct ? '✓ Correct!' : '✗ Incorrect'}
                </h3>
                <p className="text-sm mb-2">
                  <strong>Correct Answer:</strong> {currentCase.options[currentCase.correct]}
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Explanation:</strong> {currentCase.explanation}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!selectedCase && (
        <Card>
          <CardHeader>
            <CardTitle>How to Use This Tool</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
              <li>Select a case from the options above</li>
              <li>Review the clinical presentation and laboratory results</li>
              <li>Analyze the data using your knowledge of coagulation</li>
              <li>Choose the most likely diagnosis</li>
              <li>Submit your answer to see the explanation</li>
              <li>All cases use synthetic data for educational purposes only</li>
            </ul>
          </CardContent>
        </Card>
      )}

      <Card className="border-yellow-500/50">
        <CardHeader>
          <CardTitle>Diagnostic Approach</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
            <li>Check specimen quality first (hemolysis, clots, fill volume)</li>
            <li>Evaluate PT and PTT pattern (both, one, or neither prolonged)</li>
            <li>Consider intrinsic vs extrinsic vs common pathway</li>
            <li>Perform mixing study if PT or PTT prolonged (deficiency vs inhibitor)</li>
            <li>Add factor assays based on pathway involved</li>
            <li>Evaluate fibrinogen and D-dimer if DIC suspected</li>
            <li>Consider vWD if mucocutaneous bleeding with PTT prolongation</li>
            <li>Integrate clinical context (liver disease, anticoagulants, bleeding history)</li>
            <li>Remember: No test is perfect—correlate with clinical picture</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  )
}
