import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function Thrombosis() {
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
            Thrombosis & Thrombophilias
          </h1>
          <p className="text-muted-foreground">
            Hypercoagulable states and thrombosis risk
          </p>
        </div>
      </div>

      <Card className="border-yellow-500/50">
        <CardHeader>
          <CardTitle>Thrombophilia Testing Principles</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-lg">
            <h3 className="font-semibold mb-2">Important Testing Guidelines</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Test AFTER acute thrombosis resolved (avoid false positives)</li>
              <li>Patient should be OFF anticoagulation (warfarin affects protein C/S levels)</li>
              <li>Acute illness, pregnancy, hormones affect results</li>
              <li>Results must be interpreted in clinical context</li>
              <li>Not all patients with VTE need thrombophilia testing</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Factor V Leiden (FVL)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Point mutation (R506Q) in factor V gene makes factor Va resistant to inactivation by
              activated protein C (APC resistance).
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Epidemiology</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                <li>Most common inherited thrombophilia</li>
                <li>~5% of Caucasians are heterozygous</li>
                <li>0.1% are homozygous</li>
                <li>Rare in African and Asian populations</li>
              </ul>
            </div>

            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Thrombosis Risk</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                <li>Heterozygous: 3-8x increased risk VTE</li>
                <li>Homozygous: 50-100x increased risk</li>
                <li>Primarily venous thrombosis</li>
                <li>Risk increased with OCP, pregnancy</li>
              </ul>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Testing</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li><strong>Functional:</strong> APC resistance assay (screening)</li>
              <li><strong>Genetic:</strong> PCR for Factor V Leiden mutation (confirmatory)</li>
              <li>Not affected by anticoagulation</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Prothrombin G20210A Mutation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Mutation in 3' untranslated region of prothrombin gene leads to elevated prothrombin
              levels (110-150% of normal).
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Epidemiology & Risk</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Present in ~2-3% of Caucasians</li>
              <li>2-3x increased risk of VTE</li>
              <li>Primarily venous thrombosis</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Testing</h3>
            <p className="text-sm text-muted-foreground">
              Genetic testing (PCR). Not affected by anticoagulation.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Protein C Deficiency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Protein C is a natural anticoagulant that, when activated, inactivates factors Va and
              VIIIa. Deficiency leads to unopposed coagulation.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Types</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li><strong>Type I:</strong> Quantitative deficiency (low antigen and activity)</li>
              <li><strong>Type II:</strong> Qualitative defect (normal antigen, low activity)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Important Considerations</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Vitamin K-dependent protein</li>
              <li>Decreased by warfarin (test OFF warfarin)</li>
              <li>Decreased in acute thrombosis, DIC, liver disease</li>
              <li>Risk of warfarin-induced skin necrosis in severe deficiency</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Protein S Deficiency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Protein S is a cofactor for activated protein C. Deficiency impairs APC function.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Forms</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li><strong>Free protein S:</strong> Active form (~40% of total)</li>
              <li><strong>Bound protein S:</strong> Bound to C4b-binding protein (inactive)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Testing Challenges</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Vitamin K-dependent (affected by warfarin)</li>
              <li>Decreased in pregnancy, estrogen therapy</li>
              <li>Acute phase reactant (C4BP increases → free PS decreases)</li>
              <li>Must measure free protein S (functional)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Antithrombin Deficiency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Mechanism</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Antithrombin inhibits thrombin and factors IXa, Xa, XIa, XIIa. Heparin enhances its
              activity. Deficiency causes high thrombosis risk.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Clinical Features</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Highest thrombosis risk among inherited thrombophilias</li>
              <li>Recurrent VTE common</li>
              <li>Resistance to heparin therapy (heparin requires AT to work)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Testing</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Functional (chromogenic) or immunologic assay</li>
              <li>Decreased by heparin (test OFF heparin)</li>
              <li>Decreased in acute thrombosis, DIC, liver disease</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Antiphospholipid Syndrome (APS)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Definition</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Acquired thrombophilia characterized by venous/arterial thrombosis and/or pregnancy
              morbidity in the presence of persistent antiphospholipid antibodies.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Criteria (Require 2+ positive tests, 12 weeks apart)</h3>
            <div className="space-y-2">
              <div className="p-3 bg-accent rounded-lg">
                <h4 className="font-semibold text-sm mb-1">Lupus Anticoagulant (LA)</h4>
                <p className="text-sm text-muted-foreground">
                  Functional assay: prolonged phospholipid-dependent clotting (dRVVT, SCT) that
                  doesn't correct with mixing but corrects with excess phospholipid
                </p>
              </div>

              <div className="p-3 bg-accent rounded-lg">
                <h4 className="font-semibold text-sm mb-1">Anticardiolipin Antibodies (aCL)</h4>
                <p className="text-sm text-muted-foreground">
                  ELISA for IgG or IgM antibodies. Medium-high titers (&gt;40 units) more specific
                </p>
              </div>

              <div className="p-3 bg-accent rounded-lg">
                <h4 className="font-semibold text-sm mb-1">Anti-β2-glycoprotein-I Antibodies</h4>
                <p className="text-sm text-muted-foreground">
                  ELISA for IgG or IgM antibodies to β2GP1
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-primary/10 rounded-lg">
            <h3 className="font-semibold mb-2">Key Concept: Lupus Anticoagulant Paradox</h3>
            <p className="text-sm">
              Despite prolonging PTT in vitro (hence "anticoagulant"), lupus anticoagulant causes
              THROMBOSIS in vivo. It interferes with phospholipid-dependent coagulation tests but
              promotes clotting in patients.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thrombophilia Testing Strategy</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-accent">
                <tr>
                  <th className="p-2 text-left">Test</th>
                  <th className="p-2 text-left">Affected by Warfarin?</th>
                  <th className="p-2 text-left">Affected by Heparin?</th>
                  <th className="p-2 text-left">When to Test</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-2">Factor V Leiden (genetic)</td>
                  <td className="p-2 text-muted-foreground">No</td>
                  <td className="p-2 text-muted-foreground">No</td>
                  <td className="p-2 text-muted-foreground">Anytime</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Prothrombin G20210A</td>
                  <td className="p-2 text-muted-foreground">No</td>
                  <td className="p-2 text-muted-foreground">No</td>
                  <td className="p-2 text-muted-foreground">Anytime</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Protein C</td>
                  <td className="p-2 text-muted-foreground">Yes (↓)</td>
                  <td className="p-2 text-muted-foreground">No</td>
                  <td className="p-2 text-muted-foreground">OFF warfarin</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Protein S</td>
                  <td className="p-2 text-muted-foreground">Yes (↓)</td>
                  <td className="p-2 text-muted-foreground">No</td>
                  <td className="p-2 text-muted-foreground">OFF warfarin</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Antithrombin</td>
                  <td className="p-2 text-muted-foreground">No</td>
                  <td className="p-2 text-muted-foreground">Yes (↓)</td>
                  <td className="p-2 text-muted-foreground">OFF heparin</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Lupus anticoagulant</td>
                  <td className="p-2 text-muted-foreground">Yes (interference)</td>
                  <td className="p-2 text-muted-foreground">Yes (interference)</td>
                  <td className="p-2 text-muted-foreground">OFF anticoag if possible</td>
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
            <li>• Factor V Leiden and Prothrombin G20210A can be tested anytime (genetic)</li>
            <li>• Protein C and S levels decrease on warfarin → test OFF warfarin</li>
            <li>• Antithrombin decreases on heparin → test OFF heparin</li>
            <li>• Lupus anticoagulant CAUSES thrombosis despite prolonging PTT</li>
            <li>• APS diagnosis requires persistent antibodies (12 weeks apart)</li>
            <li>• Not all VTE patients need thrombophilia testing—consider clinical context</li>
            <li>• Acute illness affects protein C, S, and antithrombin → test after recovery</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
