import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function Foundations() {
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
            Hemostasis Foundations
          </h1>
          <p className="text-muted-foreground">
            Understanding the fundamentals of blood clotting
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Primary vs Secondary Hemostasis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Primary Hemostasis</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Primary hemostasis involves the formation of a platelet plug at the site of vascular
              injury. This process includes:
            </p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Vasoconstriction to reduce blood flow</li>
              <li>Platelet adhesion to exposed collagen via von Willebrand factor (vWF)</li>
              <li>Platelet activation and release of granule contents</li>
              <li>Platelet aggregation forming the platelet plug</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Secondary Hemostasis</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Secondary hemostasis involves the coagulation cascade, which stabilizes the platelet
              plug with a fibrin mesh. This process generates thrombin, which converts fibrinogen
              to fibrin.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Coagulation Cascade Pathways</CardTitle>
          <CardDescription>
            The intrinsic, extrinsic, and common pathways
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Intrinsic Pathway</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-2">
              Activated by contact with negatively charged surfaces. Measured by PTT (Partial
              Thromboplastin Time).
            </p>
            <div className="bg-accent p-4 rounded-lg text-sm">
              <p className="font-mono">XII → XIIa → XI → XIa → IX → IXa (+VIIIa) → X → Xa</p>
            </div>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Factor XII (Hageman factor)</li>
              <li>Factor XI</li>
              <li>Factor IX (Christmas factor)</li>
              <li>Factor VIII (Antihemophilic factor)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Extrinsic Pathway</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-2">
              Activated by tissue factor (TF) released from damaged tissues. Measured by PT
              (Prothrombin Time).
            </p>
            <div className="bg-accent p-4 rounded-lg text-sm">
              <p className="font-mono">TF + VII → VIIa → X → Xa</p>
            </div>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Tissue Factor (TF/Factor III)</li>
              <li>Factor VII</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Common Pathway</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-2">
              Final pathway where both intrinsic and extrinsic pathways converge. Prolongation of
              both PT and PTT suggests common pathway defect.
            </p>
            <div className="bg-accent p-4 rounded-lg text-sm">
              <p className="font-mono">Xa + Va → Prothrombin → Thrombin → Fibrinogen → Fibrin</p>
            </div>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Factor X</li>
              <li>Factor V</li>
              <li>Factor II (Prothrombin)</li>
              <li>Factor I (Fibrinogen)</li>
              <li>Factor XIII (cross-links fibrin)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Concepts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Thrombin Generation</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Thrombin is the central enzyme in coagulation. It converts fibrinogen to fibrin,
              activates platelets, and amplifies coagulation by activating factors V, VIII, and XI.
              It also activates factor XIII, which cross-links fibrin for stability.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Natural Anticoagulants</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <strong>Antithrombin:</strong> Inhibits thrombin and factors IXa, Xa, XIa, XIIa.
                Enhanced by heparin.
              </li>
              <li>
                <strong>Protein C:</strong> Activated by thrombin-thrombomodulin complex; inactivates
                factors Va and VIIIa.
              </li>
              <li>
                <strong>Protein S:</strong> Cofactor for activated protein C.
              </li>
              <li>
                <strong>Tissue Factor Pathway Inhibitor (TFPI):</strong> Inhibits factor Xa and
                TF-VIIa complex.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Fibrinolysis</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The process of breaking down fibrin clots. Plasminogen is converted to plasmin by
              tissue plasminogen activator (tPA). Plasmin degrades fibrin into fibrin degradation
              products (FDPs), including D-dimer. Regulated by plasminogen activator inhibitor-1
              (PAI-1) and alpha-2-antiplasmin.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Clinical Pearls</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              • PT measures extrinsic + common pathway (factors VII, X, V, II, I)
            </li>
            <li>
              • PTT measures intrinsic + common pathway (factors XII, XI, IX, VIII, X, V, II, I)
            </li>
            <li>
              • Factor VIII and vWF circulate as a complex; vWF protects factor VIII from degradation
            </li>
            <li>
              • Vitamin K-dependent factors: II, VII, IX, X, protein C, protein S
            </li>
            <li>
              • Factor VII has the shortest half-life (~6 hours), so PT prolongs first in vitamin K
              deficiency or warfarin therapy
            </li>
            <li>
              • Factor XII deficiency prolongs PTT but does NOT cause clinical bleeding
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
