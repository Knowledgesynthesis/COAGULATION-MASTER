import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function Anticoagulants() {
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
            Anticoagulant Monitoring
          </h1>
          <p className="text-muted-foreground">
            Laboratory monitoring of anticoagulation therapy
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Warfarin (Coumadin)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Vitamin K antagonist. Inhibits vitamin K epoxide reductase, preventing reduction of
              vitamin K. This impairs gamma-carboxylation of factors II, VII, IX, X, protein C,
              and protein S.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Monitoring</h3>
            <div className="space-y-2">
              <div className="p-3 bg-accent rounded-lg">
                <h4 className="font-semibold text-sm mb-1">PT/INR</h4>
                <p className="text-sm text-muted-foreground">
                  International Normalized Ratio (INR) standardizes PT results across different
                  thromboplastin reagents. Target INR typically 2-3 for most indications, 2.5-3.5
                  for mechanical heart valves.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Effects on Coagulation Tests</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>PT prolonged (factor VII affected first—shortest half-life)</li>
              <li>PTT prolonged at higher doses</li>
              <li>Decreases protein C and S (vitamin K-dependent)</li>
              <li>Does NOT affect factor V, VIII, fibrinogen</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Timing Consideration</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Factor VII decreases first (6 hour half-life), but full anticoagulant effect requires
              depletion of factor II (60-72 hour half-life). Initial PT elevation doesn't guarantee
              therapeutic anticoagulation—protein C may decrease before factor II, causing transient
              hypercoagulability.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Unfractionated Heparin (UFH)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Binds to antithrombin, enhancing its activity 1000-fold. Antithrombin-heparin complex
              inhibits thrombin (IIa) and factor Xa, as well as IXa, XIa, XIIa.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Monitoring</h3>
            <div className="space-y-2">
              <div className="p-3 bg-accent rounded-lg">
                <h4 className="font-semibold text-sm mb-1">PTT (aPTT)</h4>
                <p className="text-sm text-muted-foreground">
                  Target: 1.5-2.5 times control value. Reflects intrinsic and common pathway
                  inhibition. Most common monitoring method for IV heparin.
                </p>
              </div>

              <div className="p-3 bg-accent rounded-lg">
                <h4 className="font-semibold text-sm mb-1">Anti-Xa Assay</h4>
                <p className="text-sm text-muted-foreground">
                  Chromogenic assay directly measuring heparin level. Therapeutic range: 0.3-0.7
                  IU/mL for UFH. More specific than PTT, useful when PTT is unreliable.
                </p>
              </div>

              <div className="p-3 bg-accent rounded-lg">
                <h4 className="font-semibold text-sm mb-1">ACT (Activated Clotting Time)</h4>
                <p className="text-sm text-muted-foreground">
                  Point-of-care test used during cardiac surgery and interventional procedures
                  requiring high-dose heparin.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Effects on Coagulation Tests</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>PTT prolonged (dose-dependent)</li>
              <li>TT prolonged (heparin directly inhibits thrombin)</li>
              <li>PT minimally affected at therapeutic doses</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Low Molecular Weight Heparin (LMWH)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Shorter heparin chains preferentially inhibit factor Xa over thrombin (higher Xa:IIa
              ratio ~3:1 vs 1:1 for UFH). Requires antithrombin as cofactor.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Examples</h3>
            <p className="text-sm text-muted-foreground">
              Enoxaparin (Lovenox), dalteparin (Fragmin), tinzaparin (Innohep)
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Monitoring</h3>
            <div className="p-3 bg-accent rounded-lg">
              <h4 className="font-semibold text-sm mb-1">Anti-Xa Assay</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Therapeutic range: 0.6-1.0 IU/mL (peak, 4 hours post-dose) for treatment dosing;
                0.2-0.5 IU/mL for prophylactic dosing.
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>When to monitor:</strong> Renal insufficiency, obesity, pregnancy, extremes
                of weight. Most patients don't require monitoring.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Effects on Coagulation Tests</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>PTT: Minimally prolonged or normal at therapeutic doses</li>
              <li>PT: Not affected</li>
              <li>TT: May be prolonged</li>
              <li>Anti-Xa: Most specific test</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Direct Oral Anticoagulants (DOACs)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Types</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Direct Thrombin Inhibitors</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  <strong>Dabigatran (Pradaxa)</strong>
                </p>
                <p className="text-sm text-muted-foreground">
                  Directly inhibits thrombin (factor IIa). Does NOT require antithrombin.
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-2">Direct Xa Inhibitors</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  <strong>Rivaroxaban (Xarelto), Apixaban (Eliquis), Edoxaban (Savaysa)</strong>
                </p>
                <p className="text-sm text-muted-foreground">
                  Directly inhibit factor Xa. Do NOT require antithrombin.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Effects (Variable and Unpredictable)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border">
                <thead className="bg-accent">
                  <tr>
                    <th className="p-2 text-left">DOAC</th>
                    <th className="p-2 text-left">PT Effect</th>
                    <th className="p-2 text-left">PTT Effect</th>
                    <th className="p-2 text-left">TT Effect</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="p-2">Dabigatran</td>
                    <td className="p-2 text-muted-foreground">Minimal/variable</td>
                    <td className="p-2 text-muted-foreground">Usually prolonged</td>
                    <td className="p-2 text-muted-foreground">Prolonged</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2">Rivaroxaban</td>
                    <td className="p-2 text-muted-foreground">May prolong</td>
                    <td className="p-2 text-muted-foreground">Minimal</td>
                    <td className="p-2 text-muted-foreground">Normal</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2">Apixaban</td>
                    <td className="p-2 text-muted-foreground">Minimal</td>
                    <td className="p-2 text-muted-foreground">Minimal</td>
                    <td className="p-2 text-muted-foreground">Normal</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2">Edoxaban</td>
                    <td className="p-2 text-muted-foreground">May prolong</td>
                    <td className="p-2 text-muted-foreground">Minimal</td>
                    <td className="p-2 text-muted-foreground">Normal</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Specific Assays (When Needed)</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li><strong>Dabigatran:</strong> Dilute thrombin time (dTT), ecarin clotting time</li>
              <li><strong>Xa inhibitors:</strong> Chromogenic anti-Xa assay calibrated for specific drug</li>
              <li>Routine monitoring NOT recommended for most patients</li>
              <li>May be needed in: bleeding, pre-op assessment, renal failure, drug interactions</li>
            </ul>
          </div>

          <div className="p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-lg">
            <h3 className="font-semibold mb-2">Important Testing Consideration</h3>
            <p className="text-sm">
              DOACs can interfere with coagulation testing (PT, PTT, mixing studies, lupus
              anticoagulant assays). If thrombophilia or factor testing is needed, patient should
              ideally be off DOAC, or results interpreted with caution.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Anticoagulant Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-accent">
                <tr>
                  <th className="p-2 text-left">Drug</th>
                  <th className="p-2 text-left">Target</th>
                  <th className="p-2 text-left">Monitoring Test</th>
                  <th className="p-2 text-left">Requires AT?</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-2">Warfarin</td>
                  <td className="p-2 text-muted-foreground">Vit K epoxide reductase</td>
                  <td className="p-2 text-muted-foreground">PT/INR</td>
                  <td className="p-2 text-muted-foreground">No</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">UFH</td>
                  <td className="p-2 text-muted-foreground">IIa, Xa (via AT)</td>
                  <td className="p-2 text-muted-foreground">PTT or Anti-Xa</td>
                  <td className="p-2 text-muted-foreground">Yes</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">LMWH</td>
                  <td className="p-2 text-muted-foreground">Xa &gt; IIa (via AT)</td>
                  <td className="p-2 text-muted-foreground">Anti-Xa (if needed)</td>
                  <td className="p-2 text-muted-foreground">Yes</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Dabigatran</td>
                  <td className="p-2 text-muted-foreground">Direct IIa inhibitor</td>
                  <td className="p-2 text-muted-foreground">dTT (if needed)</td>
                  <td className="p-2 text-muted-foreground">No</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Xa inhibitors</td>
                  <td className="p-2 text-muted-foreground">Direct Xa inhibitor</td>
                  <td className="p-2 text-muted-foreground">Anti-Xa (if needed)</td>
                  <td className="p-2 text-muted-foreground">No</td>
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
            <li>• Warfarin affects PT first (factor VII shortest half-life), but therapeutic effect requires factor II depletion</li>
            <li>• UFH monitored by PTT; LMWH usually doesn't require monitoring</li>
            <li>• Anti-Xa assay is drug-specific—must calibrate for UFH vs LMWH vs Xa inhibitors</li>
            <li>• DOACs cause unpredictable PT/PTT prolongation—not suitable for monitoring</li>
            <li>• Normal PT/PTT doesn't exclude DOAC presence—use specific assays if needed</li>
            <li>• Heparin contamination of sample prolongs PTT and TT (check line draws)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
