import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export default function Testing() {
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
            Lab Testing Basics
          </h1>
          <p className="text-muted-foreground">
            Understanding coagulation laboratory tests
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Prothrombin Time (PT)</CardTitle>
          <CardDescription>Extrinsic + common pathway</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Principle</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tissue factor and calcium are added to citrated plasma, bypassing the intrinsic
              pathway. Time to clot formation is measured.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">What It Measures</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-2">
              Factors VII, X, V, II (prothrombin), and I (fibrinogen)
            </p>
            <div className="bg-accent p-3 rounded-lg text-sm">
              <p className="font-mono">TF + VII → X → Prothrombin → Fibrinogen → Fibrin</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">INR (International Normalized Ratio)</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Standardized PT used for warfarin monitoring. Accounts for differences in
              thromboplastin reagents. Formula: INR = (Patient PT / Mean Normal PT)^ISI
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Causes of Prolonged PT</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Warfarin therapy (factor VII affected first)</li>
              <li>Vitamin K deficiency</li>
              <li>Liver disease (decreased synthesis)</li>
              <li>Factor VII deficiency</li>
              <li>Common pathway defects (X, V, II, I)</li>
              <li>DIC (consumption of factors)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activated Partial Thromboplastin Time (PTT/aPTT)</CardTitle>
          <CardDescription>Intrinsic + common pathway</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Principle</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A contact activator (e.g., kaolin, silica), phospholipid, and calcium are added to
              citrated plasma. Time to clot formation is measured.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">What It Measures</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-2">
              Factors XII, XI, IX, VIII, X, V, II, and I
            </p>
            <div className="bg-accent p-3 rounded-lg text-sm">
              <p className="font-mono">XII → XI → IX + VIII → X → II → I → Fibrin</p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Causes of Prolonged PTT</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Heparin therapy</li>
              <li>Hemophilia A (factor VIII deficiency)</li>
              <li>Hemophilia B (factor IX deficiency)</li>
              <li>Factor XI deficiency</li>
              <li>von Willebrand disease (low factor VIII)</li>
              <li>Lupus anticoagulant (inhibitor)</li>
              <li>Common pathway defects (X, V, II, I)</li>
              <li>Factor XII deficiency (no bleeding risk!)</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thrombin Time (TT)</CardTitle>
          <CardDescription>Final step: fibrinogen → fibrin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Principle</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Thrombin is added directly to plasma, bypassing all coagulation factors except
              fibrinogen. Measures conversion of fibrinogen to fibrin.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Causes of Prolonged TT</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Hypofibrinogenemia or dysfibrinogenemia</li>
              <li>Heparin (directly inhibits thrombin)</li>
              <li>Direct thrombin inhibitors (dabigatran)</li>
              <li>Fibrin degradation products (FDPs)</li>
              <li>Paraproteins</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fibrinogen Assays</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Clauss Method</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Most common functional assay. High concentration of thrombin is added to diluted
              plasma. Time to clot is inversely proportional to fibrinogen concentration.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Reference Range</h3>
            <p className="text-sm text-muted-foreground">200-400 mg/dL</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Clinical Significance</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Low in DIC, liver disease, congenital afibrinogenemia</li>
              <li>Elevated as acute phase reactant (inflammation, pregnancy)</li>
              <li>Critical for interpreting PT/PTT</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>D-Dimer</CardTitle>
          <CardDescription>Marker of fibrin degradation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Principle</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Detects cross-linked fibrin degradation products. Indicates both clot formation
              (thrombin activity) and fibrinolysis.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Clinical Uses</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>High negative predictive value for VTE (venous thromboembolism)</li>
              <li>Elevated in DIC</li>
              <li>Elevated in many conditions: pregnancy, infection, malignancy, post-op</li>
              <li>NOT specific for thrombosis</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Interpretation Pearl</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A negative D-dimer effectively rules out acute VTE in low-probability patients.
              A positive D-dimer requires further imaging as it lacks specificity.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Platelet Function Analyzer (PFA-100/200)</CardTitle>
          <CardDescription>Screening for platelet dysfunction and vWD</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Principle</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Whole blood is aspirated through a microscopic aperture in a membrane coated with
              collagen and either epinephrine or ADP. Platelets adhere and aggregate, occluding
              the aperture. Closure time is measured.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Cartridges</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Collagen/Epinephrine (Col/Epi)</li>
              <li>Collagen/ADP (Col/ADP)</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Prolonged Closure Times</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>von Willebrand disease</li>
              <li>Platelet function defects (Glanzmann, Bernard-Soulier)</li>
              <li>Aspirin (Col/Epi affected)</li>
              <li>P2Y12 inhibitors (clopidogrel)</li>
              <li>Severe thrombocytopenia or anemia</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Anti-Xa Assay</CardTitle>
          <CardDescription>Monitoring heparin and LMWH</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Principle</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Chromogenic substrate-based assay. Heparin in patient plasma binds antithrombin,
              which then inhibits added factor Xa. Residual Xa activity is measured; lower activity
              = higher heparin level.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Clinical Use</h3>
            <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside ml-4">
              <li>Monitoring LMWH (enoxaparin, dalteparin)</li>
              <li>Monitoring unfractionated heparin when PTT unreliable</li>
              <li>More specific than PTT for heparin effect</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle>Key Testing Concepts</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• PT prolonged + PTT normal → Think extrinsic pathway (factor VII) or early common pathway</li>
            <li>• PTT prolonged + PT normal → Think intrinsic pathway (VIII, IX, XI, XII)</li>
            <li>• Both prolonged → Think common pathway (X, V, II, I) or multiple deficiencies</li>
            <li>• TT prolonged but PT/PTT normal → Suspect heparin or fibrinogen problem</li>
            <li>• Always correlate with platelet count and clinical context</li>
            <li>• Pre-analytical variables can cause spurious results (hemolysis, underfilled tube, delay)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
