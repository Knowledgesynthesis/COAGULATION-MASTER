import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useThemeStore } from '@/store/themeStore'
import { Sun, Moon } from 'lucide-react'

export default function Settings() {
  const { theme, toggleTheme } = useThemeStore()

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Customize your learning experience
        </p>
      </div>

      {/* Theme Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose your preferred color theme
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">Theme</p>
              <p className="text-sm text-muted-foreground">
                Current: {theme === 'dark' ? 'Dark' : 'Light'} mode
              </p>
            </div>
            <Button
              onClick={toggleTheme}
              variant="outline"
              size="default"
              className="gap-2"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  Switch to Light
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  Switch to Dark
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About Coagulation Master</CardTitle>
          <CardDescription>
            Educational platform information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Purpose</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Coagulation Master is a comprehensive educational platform designed for pathology
              residents, hematology-pathology fellows, and clinical pathology trainees. This
              application covers essential topics in hemostasis and coagulation testing at a
              professional level suitable for medical education and board preparation.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Features</h3>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside leading-relaxed">
              <li>11 comprehensive modules covering coagulation pathways, testing, and interpretation</li>
              <li>Interactive tools and simulators for hands-on learning</li>
              <li>Case-based reasoning exercises</li>
              <li>Session-based assessments to test your knowledge</li>
              <li>Mobile-first design for learning on the go</li>
              <li>Offline capability for uninterrupted access</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Target Audience</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This application is designed for pathology residents (PGY1-PGY4), hematology-pathology
              fellows, clinical pathology trainees, and medical professionals seeking to enhance
              their understanding of coagulation testing and hemostasis.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Version</h3>
            <p className="text-sm text-muted-foreground">
              Version 1.0.0
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Disclaimers */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Important Disclaimers</CardTitle>
          <CardDescription>
            Please read carefully before using this application
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Educational Use Only</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This application is intended solely for educational purposes. It is designed to
              supplement medical education and should not replace formal training, textbooks,
              or clinical instruction.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Not for Clinical Use</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This tool must NOT be used for patient diagnosis, treatment decisions, or clinical
              decision-making of any kind. All clinical decisions should be made by qualified
              healthcare professionals using validated diagnostic tools and established clinical
              protocols.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Synthetic Data Only</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              All examples, cases, and data presented in this application are entirely synthetic
              and do not represent real patient information. Any resemblance to actual patient
              data is purely coincidental.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">No Data Collection</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This application does not track, store, or transmit user data. All assessments and
              interactions are session-only and are not saved beyond the current browsing session.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Accuracy and Updates</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              While every effort has been made to ensure the accuracy of the educational content,
              medical knowledge evolves continuously. Users should verify information with current
              medical literature and established guidelines. This application does not replace
              professional medical references or consultation with experts.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Liability</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The creators and distributors of this application assume no liability for any
              decisions made based on the information provided herein. Users assume full
              responsibility for their educational activities and clinical practices.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
