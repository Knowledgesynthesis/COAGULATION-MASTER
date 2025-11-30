import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useState } from 'react'

export default function Mixing() {
  const [selectedCase, setSelectedCase] = useState<number | null>(null)

  const mixingCases = [
    {
      id: 1,
      name: "Case 1: Factor VIII Deficiency",
      patientPTT: 68,
      immediateMix: 34,
      incubatedMix: 35,
      interpretation: "Correction pattern (deficiency)",
      explanation: "Both immediate and incubated mix correct to normal, indicating a factor deficiency rather than an inhibitor. This pattern is consistent with hemophilia A (factor VIII deficiency)."
    },
    {
      id: 2,
      name: "Case 2: Lupus Anticoagulant",
      patientPTT: 55,
      immediateMix: 48,
      incubatedMix: 52,
      interpretation: "Non-correction pattern (inhibitor)",
      explanation: "Neither immediate nor incubated mix corrects to normal, indicating presence of an inhibitor. This is classic for lupus anticoagulant, which is paradoxically pro-thrombotic despite prolonging PTT."
    },
    {
      id: 3,
      name: "Case 3: Acquired Hemophilia (Factor VIII Inhibitor)",
      patientPTT: 72,
      immediateMix: 38,
      incubatedMix: 65,
      interpretation: "Time-dependent inhibitor",
      explanation: "Immediate mix shows correction, but incubated mix becomes prolonged. This pattern indicates a time-dependent inhibitor, typically an acquired factor VIII inhibitor (acquired hemophilia)."
    },
    {
      id: 4,
      name: "Case 4: Factor IX Deficiency",
      patientPTT: 62,
      immediateMix: 32,
      incubatedMix: 33,
      interpretation: "Correction pattern (deficiency)",
      explanation: "Complete correction in both immediate and incubated mixes indicates factor deficiency. This pattern is consistent with hemophilia B (factor IX deficiency)."
    }
  ]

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
            Mixing Studies
          </h1>
          <p className="text-muted-foreground">
            Distinguishing factor deficiencies from inhibitors
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purpose of Mixing Studies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            When PT or PTT is prolonged, a mixing study helps differentiate between:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Factor Deficiency</h3>
              <p className="text-sm text-muted-foreground">
                Insufficient level of one or more clotting factors. Adding normal plasma provides
                the missing factors → correction.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Inhibitor</h3>
              <p className="text-sm text-muted-foreground">
                Presence of antibodies or anticoagulants that interfere with clotting. Adding
                normal plasma doesn't correct → non-correction.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mixing Study Procedure</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Standard Protocol</h3>
            <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside ml-4">
              <li>Mix patient plasma 1:1 with normal pooled plasma</li>
              <li>Test PT/PTT immediately (immediate mix)</li>
              <li>Incubate mixture at 37°C for 1-2 hours</li>
              <li>Test PT/PTT again (incubated mix)</li>
            </ol>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Interpretation Criteria</h3>
            <div className="bg-accent p-4 rounded-lg space-y-2 text-sm">
              <p><strong>Correction:</strong> Mix result within normal range or corrects by ≥50% toward normal</p>
              <p><strong>Non-correction:</strong> Mix result remains prolonged (correction &lt;50%)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interpretation Patterns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border-l-4 border-green-500 pl-4 py-2">
              <h3 className="font-semibold mb-1">Immediate Corrects + Incubated Corrects</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Interpretation:</strong> Factor deficiency
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Examples:</strong> Hemophilia A/B, factor XI deficiency, vitamin K deficiency
              </p>
            </div>

            <div className="border-l-4 border-red-500 pl-4 py-2">
              <h3 className="font-semibold mb-1">Immediate No Correction + Incubated No Correction</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Interpretation:</strong> Immediate-acting inhibitor
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Examples:</strong> Lupus anticoagulant, heparin contamination
              </p>
            </div>

            <div className="border-l-4 border-orange-500 pl-4 py-2">
              <h3 className="font-semibold mb-1">Immediate Corrects + Incubated No Correction</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Interpretation:</strong> Time-dependent inhibitor
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Examples:</strong> Acquired factor VIII inhibitor (acquired hemophilia)
              </p>
            </div>

            <div className="border-l-4 border-yellow-500 pl-4 py-2">
              <h3 className="font-semibold mb-1">Partial Correction</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Interpretation:</strong> Combination of deficiency and inhibitor, or weak inhibitor
              </p>
              <p className="text-sm text-muted-foreground">
                Requires clinical correlation and additional testing
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interactive Mixing Study Simulator</CardTitle>
          <CardDescription>Practice interpreting mixing study results</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-3">
            {mixingCases.map((mixCase) => (
              <Button
                key={mixCase.id}
                variant={selectedCase === mixCase.id ? "default" : "outline"}
                className="h-auto py-3 px-4 justify-start text-left"
                onClick={() => setSelectedCase(mixCase.id)}
              >
                <div className="w-full">
                  <div className="font-semibold text-sm">{mixCase.name}</div>
                  <div className="text-xs opacity-80 mt-1">PTT: {mixCase.patientPTT}s (Normal: 25-35s)</div>
                </div>
              </Button>
            ))}
          </div>

          {selectedCase !== null && (
            <div className="mt-6 p-6 border-2 border-primary rounded-lg space-y-4">
              <h3 className="font-bold text-lg">
                {mixingCases.find(c => c.id === selectedCase)?.name}
              </h3>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-accent rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Patient PTT</div>
                  <div className="text-2xl font-bold">
                    {mixingCases.find(c => c.id === selectedCase)?.patientPTT}s
                  </div>
                </div>
                <div className="p-3 bg-accent rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Immediate Mix</div>
                  <div className="text-2xl font-bold">
                    {mixingCases.find(c => c.id === selectedCase)?.immediateMix}s
                  </div>
                </div>
                <div className="p-3 bg-accent rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Incubated Mix</div>
                  <div className="text-2xl font-bold">
                    {mixingCases.find(c => c.id === selectedCase)?.incubatedMix}s
                  </div>
                </div>
              </div>

              <div className="p-4 bg-primary/10 rounded-lg">
                <h4 className="font-semibold mb-2">Interpretation:</h4>
                <p className="text-sm font-medium mb-2">
                  {mixingCases.find(c => c.id === selectedCase)?.interpretation}
                </p>
                <p className="text-sm text-muted-foreground">
                  {mixingCases.find(c => c.id === selectedCase)?.explanation}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Common Inhibitors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Lupus Anticoagulant (LA)</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Paradoxically PRO-thrombotic despite prolonging PTT</li>
              <li>Associated with antiphospholipid syndrome</li>
              <li>Does NOT correct in mixing study</li>
              <li>Confirmed with phospholipid-dependent tests (dRVVT, SCT)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Factor VIII Inhibitors</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Can be congenital (in hemophilia A patients) or acquired</li>
              <li>Time-dependent: may show correction immediately but not after incubation</li>
              <li>Quantified in Bethesda units</li>
              <li>Acquired form associated with autoimmune conditions, malignancy, pregnancy</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle>Clinical Pearls</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Always check for heparin contamination if PTT doesn't correct</li>
            <li>• Lupus anticoagulant is a misnomer—it causes thrombosis, not bleeding</li>
            <li>• Partial correction patterns require careful clinical correlation</li>
            <li>• Factor XII deficiency prolongs PTT but corrects in mixing—no clinical bleeding</li>
            <li>• Time-dependent inhibitors may correct immediately but fail after incubation</li>
            <li>• Follow-up with specific factor assays after mixing study interpretation</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
