import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useState } from 'react'

export default function Factors() {
  const [selectedFactor, setSelectedFactor] = useState<string | null>(null)

  const factors = {
    'VIII': {
      name: 'Factor VIII (Antihemophilic Factor)',
      pathway: 'Intrinsic',
      halfLife: '8-12 hours',
      deficiency: 'Hemophilia A',
      assayType: 'One-stage or chromogenic',
      notes: 'Circulates bound to vWF. Most common severe inherited bleeding disorder.',
      ptPattern: 'Normal',
      pttPattern: 'Prolonged'
    },
    'IX': {
      name: 'Factor IX (Christmas Factor)',
      pathway: 'Intrinsic',
      halfLife: '18-24 hours',
      deficiency: 'Hemophilia B',
      assayType: 'One-stage or chromogenic',
      notes: 'Vitamin K-dependent. Hemophilia B clinically identical to Hemophilia A.',
      ptPattern: 'Normal',
      pttPattern: 'Prolonged'
    },
    'XI': {
      name: 'Factor XI',
      pathway: 'Intrinsic',
      halfLife: '40-80 hours',
      deficiency: 'Factor XI deficiency (Hemophilia C)',
      assayType: 'One-stage',
      notes: 'More common in Ashkenazi Jewish population. Variable bleeding tendency.',
      ptPattern: 'Normal',
      pttPattern: 'Prolonged'
    },
    'VII': {
      name: 'Factor VII',
      pathway: 'Extrinsic',
      halfLife: '4-6 hours (shortest)',
      deficiency: 'Factor VII deficiency',
      assayType: 'One-stage',
      notes: 'Vitamin K-dependent. First to decrease in warfarin therapy or vitamin K deficiency.',
      ptPattern: 'Prolonged',
      pttPattern: 'Normal'
    },
    'X': {
      name: 'Factor X (Stuart-Prower)',
      pathway: 'Common',
      halfLife: '40-60 hours',
      deficiency: 'Factor X deficiency',
      assayType: 'One-stage or chromogenic',
      notes: 'Vitamin K-dependent. Rare deficiency.',
      ptPattern: 'Prolonged',
      pttPattern: 'Prolonged'
    },
    'V': {
      name: 'Factor V (Proaccelerin)',
      pathway: 'Common',
      halfLife: '12-36 hours',
      deficiency: 'Factor V deficiency',
      assayType: 'One-stage',
      notes: 'NOT vitamin K-dependent. Combined FV/FVIII deficiency exists.',
      ptPattern: 'Prolonged',
      pttPattern: 'Prolonged'
    },
    'II': {
      name: 'Factor II (Prothrombin)',
      pathway: 'Common',
      halfLife: '60-72 hours',
      deficiency: 'Prothrombin deficiency',
      assayType: 'One-stage or chromogenic',
      notes: 'Vitamin K-dependent. Prothrombin G20210A mutation increases thrombosis risk.',
      ptPattern: 'Prolonged',
      pttPattern: 'Prolonged'
    },
    'I': {
      name: 'Factor I (Fibrinogen)',
      pathway: 'Common',
      halfLife: '100-150 hours',
      deficiency: 'Afibrinogenemia, Hypofibrinogenemia, Dysfibrinogenemia',
      assayType: 'Clauss method (functional)',
      notes: 'Acute phase reactant. Low in DIC, liver disease. Measured directly.',
      ptPattern: 'Prolonged',
      pttPattern: 'Prolonged'
    },
    'XIII': {
      name: 'Factor XIII (Fibrin Stabilizing Factor)',
      pathway: 'Fibrin Cross-linking',
      halfLife: '9-12 days',
      deficiency: 'Factor XIII deficiency',
      assayType: 'Urea clot lysis or quantitative assay',
      notes: 'NOT detected by PT/PTT! Causes delayed bleeding, poor wound healing.',
      ptPattern: 'Normal',
      pttPattern: 'Normal'
    }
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
            Factor Assays
          </h1>
          <p className="text-muted-foreground">
            Understanding coagulation factor testing
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assay Methodologies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">One-Stage Assay (Clot-Based)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Patient plasma is mixed with plasma deficient in the specific factor being tested.
              PT or PTT reagent is added, and clotting time is compared to a standard curve.
              Shorter clotting time = higher factor level.
            </p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Used for most factor assays</li>
              <li>Can be affected by lupus anticoagulant or other inhibitors</li>
              <li>Results expressed as % of normal (50-150% typically normal)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Chromogenic Assay (Substrate-Based)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Uses synthetic substrates that release colored products when cleaved by activated
              factors. Color intensity is proportional to factor activity.
            </p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Less affected by lupus anticoagulant</li>
              <li>Available for factors VIII, IX, X, II</li>
              <li>More specific, less interference</li>
              <li>Preferred for patients on DOACs</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interactive Factor Mapper</CardTitle>
          <CardDescription>Explore coagulation factor properties</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
            {Object.keys(factors).map((factorKey) => (
              <Button
                key={factorKey}
                variant={selectedFactor === factorKey ? "default" : "outline"}
                onClick={() => setSelectedFactor(factorKey)}
                className="h-16"
              >
                Factor {factorKey}
              </Button>
            ))}
          </div>

          {selectedFactor && (
            <div className="mt-6 p-6 border-2 border-primary rounded-lg space-y-3">
              <h3 className="font-bold text-lg">
                {factors[selectedFactor as keyof typeof factors].name}
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold">Pathway:</p>
                  <p className="text-sm text-muted-foreground">
                    {factors[selectedFactor as keyof typeof factors].pathway}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold">Half-Life:</p>
                  <p className="text-sm text-muted-foreground">
                    {factors[selectedFactor as keyof typeof factors].halfLife}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold">PT Pattern:</p>
                  <p className="text-sm text-muted-foreground">
                    {factors[selectedFactor as keyof typeof factors].ptPattern}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold">PTT Pattern:</p>
                  <p className="text-sm text-muted-foreground">
                    {factors[selectedFactor as keyof typeof factors].pttPattern}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold">Deficiency Disorder:</p>
                <p className="text-sm text-muted-foreground">
                  {factors[selectedFactor as keyof typeof factors].deficiency}
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold">Assay Type:</p>
                <p className="text-sm text-muted-foreground">
                  {factors[selectedFactor as keyof typeof factors].assayType}
                </p>
              </div>

              <div className="p-3 bg-primary/10 rounded-lg">
                <p className="text-sm">
                  {factors[selectedFactor as keyof typeof factors].notes}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interpretation Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Factor Levels and Clinical Significance</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between p-2 bg-accent rounded">
                <span>&gt;40%</span>
                <span className="text-muted-foreground">Usually no spontaneous bleeding</span>
              </div>
              <div className="flex justify-between p-2 bg-accent rounded">
                <span>5-40%</span>
                <span className="text-muted-foreground">Bleeding with trauma/surgery (mild)</span>
              </div>
              <div className="flex justify-between p-2 bg-accent rounded">
                <span>1-5%</span>
                <span className="text-muted-foreground">Occasional spontaneous bleeding (moderate)</span>
              </div>
              <div className="flex justify-between p-2 bg-accent rounded">
                <span>&lt;1%</span>
                <span className="text-muted-foreground">Spontaneous bleeding (severe)</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Vitamin K-Dependent Factors</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Factors II, VII, IX, X, Protein C, Protein S
            </p>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Require vitamin K for gamma-carboxylation (activation)</li>
              <li>Affected by warfarin therapy</li>
              <li>Factor VII has shortest half-life, decreases first</li>
              <li>Newborns have physiologically low levels</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Congenital vs Acquired Deficiencies</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Congenital</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                <li>Usually single factor deficiency</li>
                <li>Family history often present</li>
                <li>Lifelong bleeding tendency</li>
                <li>Examples: Hemophilia A/B, vWD</li>
              </ul>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Acquired</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                <li>Often multiple factor deficiencies</li>
                <li>Associated with underlying disease</li>
                <li>Recent onset</li>
                <li>Examples: Liver disease, DIC, vitamin K deficiency</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle>Clinical Pearls</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Factor VIII levels are acute phase reactants and can be elevated in inflammation</li>
            <li>• Factor XIII deficiency is NOT detected by PT/PTT—requires specific testing</li>
            <li>• Chromogenic assays are preferred when lupus anticoagulant is present</li>
            <li>• Factor levels &lt;1% indicate severe deficiency with spontaneous bleeding risk</li>
            <li>• Combined factor deficiencies suggest acquired disorders (liver, DIC, dilution)</li>
            <li>• Factor VIII and vWF should be measured together in vWD workup</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
