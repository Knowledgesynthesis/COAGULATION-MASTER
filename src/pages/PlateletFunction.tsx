import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function PlateletFunction() {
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
            Platelet Function Disorders
          </h1>
          <p className="text-muted-foreground">
            Qualitative platelet defects
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overview of Platelet Function</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Normal platelet function requires:
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg text-center">
              <h3 className="font-semibold mb-2">Adhesion</h3>
              <p className="text-sm text-muted-foreground">
                Binding to subendothelial collagen via vWF and GPIb receptor
              </p>
            </div>
            <div className="p-4 border rounded-lg text-center">
              <h3 className="font-semibold mb-2">Activation</h3>
              <p className="text-sm text-muted-foreground">
                Release of granule contents (ADP, serotonin, Ca2+)
              </p>
            </div>
            <div className="p-4 border rounded-lg text-center">
              <h3 className="font-semibold mb-2">Aggregation</h3>
              <p className="text-sm text-muted-foreground">
                Platelet-platelet binding via fibrinogen and GPIIb/IIIa
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Glanzmann Thrombasthenia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Defect</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Deficiency or dysfunction of GPIIb/IIIa receptor (integrin αIIbβ3), which is required
              for fibrinogen binding and platelet aggregation.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Features</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Normal platelet count</li>
              <li>Normal PT/PTT</li>
              <li>Prolonged bleeding time (if performed)</li>
              <li>Prolonged PFA-100 closure times</li>
              <li>Absent aggregation to ALL agonists (ADP, collagen, epinephrine) EXCEPT ristocetin</li>
              <li>Normal vWF</li>
            </ul>
          </div>

          <div className="p-4 bg-primary/10 rounded-lg">
            <p className="text-sm">
              <strong>Key Feature:</strong> Ristocetin-induced aggregation is NORMAL (tests vWF-GPIb
              interaction), but all other agonists fail (GPIIb/IIIa defect).
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bernard-Soulier Syndrome</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Defect</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Deficiency or dysfunction of GPIb-V-IX complex, which is the receptor for von
              Willebrand factor. This impairs platelet adhesion to vessel walls.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Laboratory Features</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Mild thrombocytopenia</li>
              <li>Giant platelets on blood smear</li>
              <li>Normal PT/PTT</li>
              <li>Prolonged bleeding time</li>
              <li>Prolonged PFA-100 closure times</li>
              <li>ABSENT ristocetin-induced aggregation</li>
              <li>Normal aggregation to other agonists (ADP, collagen, epinephrine)</li>
              <li>Normal vWF levels</li>
            </ul>
          </div>

          <div className="p-4 bg-primary/10 rounded-lg">
            <p className="text-sm">
              <strong>Key Feature:</strong> Opposite of Glanzmann—ristocetin aggregation is ABSENT
              (GPIb defect), but other agonists work normally.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Storage Pool Disorders</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Defect</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Deficiency of platelet granule contents or release mechanisms.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Delta (δ) Storage Pool Deficiency</h3>
              <p className="text-sm text-muted-foreground">
                Deficiency of dense granules containing ADP, ATP, calcium, serotonin.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                <strong>Lab:</strong> Decreased aggregation with ADP, epinephrine. Normal with
                arachidonic acid.
              </p>
            </div>

            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Alpha (α) Storage Pool Deficiency</h3>
              <p className="text-sm text-muted-foreground">
                Deficiency of alpha granules containing vWF, factor V, fibrinogen, PF4.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                <strong>Lab:</strong> Gray platelets on smear. Variable aggregation defects.
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Associated Conditions</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Hermansky-Pudlak syndrome (δ-SPD + albinism)</li>
              <li>Chediak-Higashi syndrome (δ-SPD + immune deficiency)</li>
              <li>Gray platelet syndrome (α-SPD)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Drug-Induced Platelet Dysfunction</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Aspirin (ASA)</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Irreversibly inhibits COX-1, blocking thromboxane A2 synthesis</li>
              <li>Effect lasts platelet lifespan (7-10 days)</li>
              <li>PFA-100: Prolonged Col/Epi closure time, normal Col/ADP</li>
              <li>Aggregation: Decreased response to arachidonic acid and low-dose collagen</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">P2Y12 Inhibitors (Clopidogrel, Prasugrel, Ticagrelor)</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Block ADP receptor (P2Y12) on platelets</li>
              <li>Prevent ADP-mediated platelet activation</li>
              <li>PFA-100: Prolonged Col/ADP closure time</li>
              <li>Aggregation: Decreased response to ADP</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">NSAIDs</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Reversibly inhibit COX-1. Effect duration depends on drug half-life (unlike aspirin).
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>PFA-100/200 Patterns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-accent">
                <tr>
                  <th className="p-2 text-left">Condition</th>
                  <th className="p-2 text-left">Col/Epi</th>
                  <th className="p-2 text-left">Col/ADP</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-2">von Willebrand Disease</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Aspirin</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
                  <td className="p-2 text-muted-foreground">Normal</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">P2Y12 inhibitors</td>
                  <td className="p-2 text-muted-foreground">Normal</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Glanzmann</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
                </tr>
                <tr className="border-t">
                  <td className="p-2">Bernard-Soulier</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
                  <td className="p-2 text-muted-foreground">Prolonged</td>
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
            <li>• Glanzmann: No aggregation EXCEPT ristocetin (GPIIb/IIIa defect)</li>
            <li>• Bernard-Soulier: No aggregation to ristocetin + giant platelets (GPIb defect)</li>
            <li>• PFA-100 prolonged in vWD, aspirin, P2Y12 inhibitors, and platelet disorders</li>
            <li>• Aspirin effect: Col/Epi prolonged, Col/ADP normal</li>
            <li>• Storage pool defects often have mild/variable bleeding</li>
            <li>• Always check medication history before platelet function testing</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
