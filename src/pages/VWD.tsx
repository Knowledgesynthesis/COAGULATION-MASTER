import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useState } from 'react'

export default function VWD() {
  const [testResults, setTestResults] = useState<{
    vwfAg: string
    vwfActivity: string
    factorVIII: string
  }>({
    vwfAg: '',
    vwfActivity: '',
    factorVIII: ''
  })

  const [interpretation, setInterpretation] = useState<string | null>(null)

  const analyzeResults = () => {
    const ag = testResults.vwfAg.toLowerCase()
    const activity = testResults.vwfActivity.toLowerCase()
    const f8 = testResults.factorVIII.toLowerCase()

    if (!ag || !activity || !f8) {
      setInterpretation('Please select all test results')
      return
    }

    if (ag === 'low' && activity === 'low' && f8 === 'low') {
      setInterpretation('Type 1 vWD: Quantitative deficiency of vWF. Most common type (~75%). All parameters proportionally decreased.')
    } else if (ag === 'normal' && activity === 'low' && f8 === 'normal') {
      setInterpretation('Type 2 vWD variants (2A, 2M, 2N possible): Qualitative defect in vWF. Normal antigen but decreased function. Requires further subtyping with multimer analysis and additional testing.')
    } else if (ag === 'low' && activity === 'very-low' && f8 === 'low') {
      setInterpretation('Type 2A or 2B vWD: Disproportionate decrease in activity vs antigen suggests qualitative defect with some quantitative component. Type 2B shows increased ristocetin-induced platelet aggregation (RIPA).')
    } else if (ag === 'absent' && activity === 'absent' && f8 === 'very-low') {
      setInterpretation('Type 3 vWD: Complete absence of vWF. Rare, severe autosomal recessive disorder. Markedly decreased factor VIII due to lack of vWF protection.')
    } else if (ag === 'normal' && activity === 'normal' && f8 === 'low') {
      setInterpretation('Type 2N vWD: Normal vWF levels and activity, but decreased factor VIII binding. Can mimic mild hemophilia A. Requires vWF-FVIII binding assay for confirmation.')
    } else {
      setInterpretation('Pattern not typical for vWD. Consider: mild Type 1, other bleeding disorders, or pre-analytical variables. Repeat testing recommended.')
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
            von Willebrand Disease
          </h1>
          <p className="text-muted-foreground">
            Most common inherited bleeding disorder
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overview of von Willebrand Factor (vWF)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            von Willebrand factor is a large multimeric glycoprotein that plays two critical roles:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">1. Platelet Adhesion</h3>
              <p className="text-sm text-muted-foreground">
                Bridges platelets to exposed subendothelial collagen at sites of vascular injury,
                facilitating primary hemostasis.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">2. Factor VIII Carrier</h3>
              <p className="text-sm text-muted-foreground">
                Binds and protects factor VIII from premature degradation, prolonging its half-life
                in circulation.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Laboratory Testing for vWD</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">vWF Antigen (vWF:Ag)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Immunoassay measuring the quantity of vWF protein. Does not assess function.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">vWF Activity (vWF:RCo or vWF:GPIbM)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Functional assay measuring vWF's ability to bind platelets. Historically measured by
              ristocetin cofactor activity (vWF:RCo), now often replaced by vWF:GPIbM (binding to
              GPIb receptor).
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Factor VIII Activity</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Clot-based or chromogenic assay. Low in vWD due to decreased vWF carrier function.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Ristocetin-Induced Platelet Aggregation (RIPA)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Measures platelet response to ristocetin. Increased in Type 2B vWD, decreased in other
              types.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">vWF Multimer Analysis</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Gel electrophoresis showing distribution of vWF multimer sizes. Essential for Type 2
              subclassification.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>vWD Analyzer Tool</CardTitle>
          <CardDescription>Interpret vWF laboratory patterns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">vWF Antigen</label>
              <select
                className="w-full p-2 border rounded bg-background"
                value={testResults.vwfAg}
                onChange={(e) => setTestResults({...testResults, vwfAg: e.target.value})}
              >
                <option value="">Select...</option>
                <option value="normal">Normal (50-150%)</option>
                <option value="low">Low (30-50%)</option>
                <option value="very-low">Very Low (5-30%)</option>
                <option value="absent">Absent (&lt;5%)</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">vWF Activity</label>
              <select
                className="w-full p-2 border rounded bg-background"
                value={testResults.vwfActivity}
                onChange={(e) => setTestResults({...testResults, vwfActivity: e.target.value})}
              >
                <option value="">Select...</option>
                <option value="normal">Normal (50-150%)</option>
                <option value="low">Low (30-50%)</option>
                <option value="very-low">Very Low (5-30%)</option>
                <option value="absent">Absent (&lt;5%)</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold mb-2 block">Factor VIII</label>
              <select
                className="w-full p-2 border rounded bg-background"
                value={testResults.factorVIII}
                onChange={(e) => setTestResults({...testResults, factorVIII: e.target.value})}
              >
                <option value="">Select...</option>
                <option value="normal">Normal (50-150%)</option>
                <option value="low">Low (30-50%)</option>
                <option value="very-low">Very Low (5-30%)</option>
                <option value="absent">Absent (&lt;5%)</option>
              </select>
            </div>
          </div>

          <Button onClick={analyzeResults} className="w-full">
            Analyze Pattern
          </Button>

          {interpretation && (
            <div className="p-4 bg-primary/10 border-2 border-primary rounded-lg">
              <h4 className="font-semibold mb-2">Interpretation:</h4>
              <p className="text-sm">{interpretation}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>vWD Classification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="border-l-4 border-blue-500 pl-4 py-2">
              <h3 className="font-semibold">Type 1 (~75% of cases)</h3>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Defect:</strong> Partial quantitative deficiency of vWF
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Lab:</strong> Proportional decrease in vWF:Ag, vWF activity, and factor VIII
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Inheritance:</strong> Autosomal dominant
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Severity:</strong> Mild to moderate bleeding
              </p>
            </div>

            <div className="border-l-4 border-purple-500 pl-4 py-2">
              <h3 className="font-semibold">Type 2A</h3>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Defect:</strong> Decreased vWF-dependent platelet adhesion with selective
                deficiency of high molecular weight (HMW) multimers
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Lab:</strong> Normal/mildly low vWF:Ag, disproportionately low activity, absent
                HMW multimers
              </p>
            </div>

            <div className="border-l-4 border-orange-500 pl-4 py-2">
              <h3 className="font-semibold">Type 2B</h3>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Defect:</strong> Gain-of-function mutation causing increased affinity for
                platelet GPIb, spontaneous binding, and thrombocytopenia
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Lab:</strong> Low vWF:Ag and activity, absent HMW multimers, increased RIPA,
                often mild thrombocytopenia
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Key:</strong> Must distinguish from platelet-type vWD (platelet disorder, not vWF)
              </p>
            </div>

            <div className="border-l-4 border-green-500 pl-4 py-2">
              <h3 className="font-semibold">Type 2M</h3>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Defect:</strong> Decreased vWF-dependent platelet adhesion WITHOUT loss of HMW
                multimers
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Lab:</strong> Normal/mildly low vWF:Ag, disproportionately low activity, normal
                multimer pattern
              </p>
            </div>

            <div className="border-l-4 border-yellow-500 pl-4 py-2">
              <h3 className="font-semibold">Type 2N</h3>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Defect:</strong> Decreased binding of vWF to factor VIII (Normandy variant)
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Lab:</strong> Normal vWF:Ag and activity, disproportionately low factor VIII
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Key:</strong> Can mimic hemophilia A! Requires vWF-FVIII binding assay
              </p>
            </div>

            <div className="border-l-4 border-red-500 pl-4 py-2">
              <h3 className="font-semibold">Type 3 (&lt;5% of cases)</h3>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Defect:</strong> Virtually complete absence of vWF
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Lab:</strong> Undetectable vWF:Ag and activity, markedly decreased factor VIII
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Inheritance:</strong> Autosomal recessive
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Severity:</strong> Severe mucocutaneous and joint bleeding
              </p>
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
            <li>• vWF is an acute phase reactant—levels increase with stress, pregnancy, inflammation</li>
            <li>• Blood type O individuals have ~25-30% lower vWF levels than non-O</li>
            <li>• Type 2N can be misdiagnosed as mild hemophilia A (check vWF if factor VIII isolated low)</li>
            <li>• Type 2B vWD causes thrombocytopenia; distinguish from platelet-type vWD</li>
            <li>• Multiple samples may be needed due to biological variability</li>
            <li>• PTT may be normal or prolonged depending on factor VIII level</li>
            <li>• PFA-100 closure times prolonged in most vWD types (screening test)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
