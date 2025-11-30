import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function Bleeding() {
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
            Bleeding Disorders
          </h1>
          <p className="text-muted-foreground">
            Non-platelet coagulation disorders
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hemophilia A & B</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Hemophilia A (Factor VIII Deficiency)</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                <li>Most common severe inherited bleeding disorder</li>
                <li>X-linked recessive (affects males)</li>
                <li>Prevalence: 1 in 5,000-10,000 males</li>
                <li>PTT prolonged, PT normal</li>
                <li>Factor VIII &lt;40%</li>
              </ul>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Hemophilia B (Factor IX Deficiency)</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                <li>Clinically identical to hemophilia A</li>
                <li>X-linked recessive</li>
                <li>Less common (1 in 30,000 males)</li>
                <li>PTT prolonged, PT normal</li>
                <li>Factor IX &lt;40%</li>
              </ul>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Severity Classification</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center p-2 bg-accent rounded">
                <span className="font-semibold">Severe</span>
                <span className="text-muted-foreground">&lt;1% factor activity</span>
                <span className="text-muted-foreground">Spontaneous bleeding</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-accent rounded">
                <span className="font-semibold">Moderate</span>
                <span className="text-muted-foreground">1-5% factor activity</span>
                <span className="text-muted-foreground">Bleeding with minor trauma</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-accent rounded">
                <span className="font-semibold">Mild</span>
                <span className="text-muted-foreground">5-40% factor activity</span>
                <span className="text-muted-foreground">Bleeding with surgery/major trauma</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vitamin K Deficiency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Vitamin K is required for post-translational gamma-carboxylation of factors II, VII, IX,
            X, protein C, and protein S.
          </p>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Pattern</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>PT prolonged early (factor VII has shortest half-life ~6 hours)</li>
              <li>PTT prolonged later (factors IX, II)</li>
              <li>Normal fibrinogen, platelet count</li>
              <li>Corrects with vitamin K administration (24-48 hours)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Causes</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Malabsorption (celiac, IBD, short bowel)</li>
              <li>Biliary obstruction (requires bile for absorption)</li>
              <li>Prolonged antibiotic use (gut bacteria produce vitamin K2)</li>
              <li>Dietary deficiency (rare in adults)</li>
              <li>Newborns (physiologically low stores)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Liver Disease</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            The liver synthesizes most coagulation factors. Severe liver disease causes complex
            coagulopathy.
          </p>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Pattern</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Both PT and PTT prolonged</li>
              <li>Low fibrinogen (synthesized in liver)</li>
              <li>Normal or mildly elevated D-dimer</li>
              <li>Factor VIII often normal/elevated (acute phase reactant, not liver-synthesized)</li>
              <li>Does NOT correct with vitamin K</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Distinguishing from DIC</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border">
                <thead className="bg-accent">
                  <tr>
                    <th className="p-2 text-left">Parameter</th>
                    <th className="p-2 text-left">Liver Disease</th>
                    <th className="p-2 text-left">DIC</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="p-2">PT/PTT</td>
                    <td className="p-2 text-muted-foreground">Prolonged</td>
                    <td className="p-2 text-muted-foreground">Prolonged</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2">Fibrinogen</td>
                    <td className="p-2 text-muted-foreground">Low/Normal</td>
                    <td className="p-2 text-muted-foreground">Low</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2">D-dimer</td>
                    <td className="p-2 text-muted-foreground">Normal/Mildly ↑</td>
                    <td className="p-2 text-muted-foreground">Markedly ↑↑</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2">Factor VIII</td>
                    <td className="p-2 text-muted-foreground">Normal/High</td>
                    <td className="p-2 text-muted-foreground">Low</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2">Platelets</td>
                    <td className="p-2 text-muted-foreground">↓ (splenomegaly)</td>
                    <td className="p-2 text-muted-foreground">↓↓ (consumption)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Disseminated Intravascular Coagulation (DIC)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Systemic activation of coagulation leading to consumption of clotting factors and
            platelets, with simultaneous microvascular thrombosis and bleeding.
          </p>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Pattern</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>PT and PTT prolonged (factor consumption)</li>
              <li>Low fibrinogen (&lt;100 mg/dL)</li>
              <li>Elevated D-dimer (markedly elevated)</li>
              <li>Thrombocytopenia (platelet consumption)</li>
              <li>Low factor VIII (consumed)</li>
              <li>Schistocytes on blood smear</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Common Triggers</h3>
            <div className="grid md:grid-cols-2 gap-2 text-sm">
              <div className="p-2 bg-accent rounded">Sepsis</div>
              <div className="p-2 bg-accent rounded">Trauma</div>
              <div className="p-2 bg-accent rounded">Malignancy (esp. APL)</div>
              <div className="p-2 bg-accent rounded">Obstetric complications</div>
              <div className="p-2 bg-accent rounded">Transfusion reaction</div>
              <div className="p-2 bg-accent rounded">Snake venom</div>
            </div>
          </div>

          <div className="p-4 bg-destructive/10 border border-destructive/50 rounded-lg">
            <h3 className="font-semibold mb-2">Key Concept</h3>
            <p className="text-sm">
              DIC is always secondary to an underlying condition. The combination of low fibrinogen
              + high D-dimer + thrombocytopenia + prolonged PT/PTT is highly suggestive of DIC.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Acquired Hemophilia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Development of autoantibodies against coagulation factors, most commonly factor VIII.
          </p>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Features</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Isolated prolonged PTT with normal PT</li>
              <li>Mixing study shows time-dependent inhibitor pattern</li>
              <li>Low factor VIII activity</li>
              <li>Positive Bethesda assay (quantifies inhibitor)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Associations</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Autoimmune disorders</li>
              <li>Malignancy</li>
              <li>Pregnancy/postpartum</li>
              <li>Idiopathic (50%)</li>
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
            <li>• Both PT and PTT prolonged → Think common pathway or multiple deficiencies</li>
            <li>• Isolated prolonged PT → Factor VII or early common pathway</li>
            <li>• Isolated prolonged PTT → Intrinsic pathway (VIII, IX, XI) or lupus anticoagulant</li>
            <li>• Low fibrinogen + high D-dimer = DIC until proven otherwise</li>
            <li>• Factor VIII normal/high in liver disease (helps distinguish from DIC)</li>
            <li>• Vitamin K deficiency: PT prolongs before PTT (factor VII shortest half-life)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
