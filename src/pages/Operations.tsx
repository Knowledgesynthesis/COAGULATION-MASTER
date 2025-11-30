import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function Operations() {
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
            Coag Lab Operations
          </h1>
          <p className="text-muted-foreground">
            Specimen handling, QC, and laboratory practices
          </p>
        </div>
      </div>

      <Card className="border-yellow-500/50">
        <CardHeader>
          <CardTitle>Pre-Analytical Variables</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Pre-analytical errors account for majority of coagulation testing problems. Proper
            specimen collection and handling is critical.
          </p>

          <div className="space-y-3">
            <div className="p-4 border-l-4 border-red-500 bg-red-500/5">
              <h3 className="font-semibold mb-2">Hemolysis</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Effect:</strong> Releases tissue factor and phospholipids from RBCs,
                activating coagulation. Causes falsely shortened PT/PTT.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Solution:</strong> Reject specimen and recollect.
              </p>
            </div>

            <div className="p-4 border-l-4 border-orange-500 bg-orange-500/5">
              <h3 className="font-semibold mb-2">Underfilled Tubes</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Effect:</strong> Excess citrate relative to blood volume. Dilutes factors
                and causes falsely prolonged PT/PTT.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Solution:</strong> Fill tubes to marked line (9:1 blood:citrate ratio).
              </p>
            </div>

            <div className="p-4 border-l-4 border-yellow-500 bg-yellow-500/5">
              <h3 className="font-semibold mb-2">Overfilled Tubes</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Effect:</strong> Insufficient citrate. May cause shortened clotting times
                or micro-clots.
              </p>
            </div>

            <div className="p-4 border-l-4 border-blue-500 bg-blue-500/5">
              <h3 className="font-semibold mb-2">Delayed Processing</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Effect:</strong> Factors V and VIII degrade over time. Factor VIII can
                decrease by 50% after 24 hours at room temperature.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Solution:</strong> Process within 4 hours. Spin and separate plasma if
                testing delayed.
              </p>
            </div>

            <div className="p-4 border-l-4 border-purple-500 bg-purple-500/5">
              <h3 className="font-semibold mb-2">Heparin Contamination</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Effect:</strong> Prolonged PTT and TT from heparin in specimen (line draws,
                heparin locks).
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Solution:</strong> Draw from different site. Discard first 5mL if drawing
                from line.
              </p>
            </div>

            <div className="p-4 border-l-4 border-green-500 bg-green-500/5">
              <h3 className="font-semibold mb-2">Clotted Specimen</h3>
              <p className="text-sm text-muted-foreground">
                <strong>Effect:</strong> Consumes coagulation factors. Causes spurious
                prolongation. May clog analyzer.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                <strong>Solution:</strong> Reject and recollect. Mix tube immediately after draw.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Citrate Tube Specifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Standard Collection</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Light blue top tube</li>
              <li>3.2% (0.109 M) sodium citrate</li>
              <li>9:1 blood to citrate ratio</li>
              <li>Mix gently by inversion (3-4 times)</li>
              <li>Do NOT shake vigorously</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Hematocrit Correction</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-2">
              Extremely high hematocrit (&gt;55%) reduces plasma volume, leading to excess citrate
              and falsely prolonged times. Citrate volume should be adjusted:
            </p>
            <div className="p-3 bg-accent rounded-lg">
              <p className="text-sm font-mono">
                Citrate (mL) = [0.00185 × Blood volume (mL) × (100 - Hct)] / (100 - Hct adjustment factor)
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Order of Draw</h3>
            <p className="text-sm text-muted-foreground mb-2">
              When collecting multiple tubes, citrate tube should be drawn:
            </p>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>After blood culture tubes</li>
              <li>Before other additive tubes (EDTA, heparin)</li>
              <li>Use discard tube if citrate is first draw (5mL plain tube)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quality Control in Coagulation Testing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Control Materials</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Normal Control</h4>
                <p className="text-sm text-muted-foreground">
                  Pooled normal plasma. Verifies reagent and instrument performance in normal range.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Abnormal Control</h4>
                <p className="text-sm text-muted-foreground">
                  Plasma with prolonged values. Ensures system detects abnormalities.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Westgard Rules (Common in Coag QC)</h3>
            <div className="space-y-2 text-sm">
              <div className="p-2 bg-accent rounded">
                <strong>1-2s:</strong> Single control exceeds ±2 SD → Warning (may be random)
              </div>
              <div className="p-2 bg-accent rounded">
                <strong>1-3s:</strong> Single control exceeds ±3 SD → Reject run (systematic error likely)
              </div>
              <div className="p-2 bg-accent rounded">
                <strong>2-2s:</strong> Two consecutive controls exceed same ±2 SD → Reject (systematic error)
              </div>
              <div className="p-2 bg-accent rounded">
                <strong>R-4s:</strong> One control +2 SD and another -2 SD (range 4 SD) → Reject (random error)
              </div>
              <div className="p-2 bg-accent rounded">
                <strong>4-1s:</strong> Four consecutive controls exceed same ±1 SD → Reject (systematic shift)
              </div>
              <div className="p-2 bg-accent rounded">
                <strong>10x:</strong> Ten consecutive controls on same side of mean → Reject (systematic shift)
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">QC Frequency</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>At least once per shift or every 8 hours</li>
              <li>With each new reagent lot</li>
              <li>After instrument maintenance</li>
              <li>When patient results seem discrepant</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Calibration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Calibration establishes relationship between instrument measurement and known values.
          </p>

          <div>
            <h3 className="font-semibold mb-2">PT/INR Calibration</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>ISI (International Sensitivity Index) assigned to each thromboplastin lot</li>
              <li>Verifies INR calculation accuracy</li>
              <li>Required with new reagent lots</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Factor Assay Calibration</h3>
            <p className="text-sm text-muted-foreground">
              Standard curves created using reference plasma with known factor concentrations.
              Patient results interpolated from curve.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Instrumentation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Clot Detection Methods</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Optical (Photo-optical)</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Detects decrease in light transmission as fibrin forms.
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Advantage:</strong> High throughput, precise
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Disadvantage:</strong> Affected by lipemia, icterus, hemolysis
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Mechanical (Electromechanical)</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Detects change in viscosity or impedance as fibrin forms.
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Advantage:</strong> Not affected by sample appearance
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Disadvantage:</strong> Lower throughput
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Chromogenic Methods</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Synthetic substrates release colored products when cleaved by specific factors.
              Absorbance measured spectrophotometrically. Used for anti-Xa, factor assays, AT,
              protein C.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reference Intervals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Each laboratory must establish its own reference ranges based on local population,
            reagents, and instrumentation. General guidelines:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-accent">
                <tr>
                  <th className="p-2 text-left">Test</th>
                  <th className="p-2 text-left">Typical Reference Range</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-2">PT</td>
                  <td className="p-2 text-muted-foreground">11-13.5 seconds (varies by reagent)</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">INR</td>
                  <td className="p-2 text-muted-foreground">0.8-1.2</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">PTT</td>
                  <td className="p-2 text-muted-foreground">25-35 seconds (reagent-dependent)</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Thrombin Time</td>
                  <td className="p-2 text-muted-foreground">14-21 seconds</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Fibrinogen</td>
                  <td className="p-2 text-muted-foreground">200-400 mg/dL</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">D-dimer</td>
                  <td className="p-2 text-muted-foreground">&lt;0.5 μg/mL FEU (assay-dependent)</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Factor Assays</td>
                  <td className="p-2 text-muted-foreground">50-150%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle>Clinical Pearls</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Most coag errors are pre-analytical (specimen collection/handling)</li>
            <li>• Hemolysis falsely shortens PT/PTT → reject specimen</li>
            <li>• Underfilled tube falsely prolongs PT/PTT → recollect</li>
            <li>• Heparin contamination prolongs PTT and TT → check line draws</li>
            <li>• Factor VIII unstable → process specimens promptly</li>
            <li>• High hematocrit (&gt;55%) may require citrate adjustment</li>
            <li>• Lipemia interferes with optical but not mechanical clot detection</li>
            <li>• QC failures require investigation before reporting patient results</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
