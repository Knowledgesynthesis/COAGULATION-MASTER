import { Link } from 'react-router-dom'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  Droplet,
  TestTube,
  Beaker,
  Activity,
  Heart,
  TrendingUp,
  CircleDot,
  Flame,
  Pill,
  Settings as SettingsIcon,
  FileText,
  GraduationCap
} from 'lucide-react'

const modules = [
  {
    id: 'foundations',
    title: 'Hemostasis Foundations',
    description: 'Primary vs secondary hemostasis, coagulation pathways, and physiology of thrombin generation',
    icon: Droplet,
    path: '/foundations',
    color: 'text-blue-500'
  },
  {
    id: 'testing',
    title: 'Lab Testing Basics',
    description: 'PT, PTT, thrombin time, fibrinogen assays, D-dimer, and platelet function testing',
    icon: TestTube,
    path: '/testing',
    color: 'text-purple-500'
  },
  {
    id: 'mixing',
    title: 'Mixing Studies',
    description: 'Deficiency vs inhibitor patterns, lupus anticoagulant, and factor VIII inhibitors',
    icon: Beaker,
    path: '/mixing',
    color: 'text-green-500'
  },
  {
    id: 'factors',
    title: 'Factor Assays',
    description: 'One-stage vs chromogenic assays, congenital vs acquired deficiency patterns',
    icon: Activity,
    path: '/factors',
    color: 'text-orange-500'
  },
  {
    id: 'vwd',
    title: 'von Willebrand Disease',
    description: 'vWF antigen, activity, multimer analysis, and classification of vWD types',
    icon: Heart,
    path: '/vwd',
    color: 'text-red-500'
  },
  {
    id: 'bleeding',
    title: 'Bleeding Disorders',
    description: 'Hemophilia, rare factor deficiencies, vitamin K deficiency, liver disease, and DIC',
    icon: TrendingUp,
    path: '/bleeding',
    color: 'text-pink-500'
  },
  {
    id: 'platelet',
    title: 'Platelet Function Disorders',
    description: 'Glanzmann, Bernard-Soulier, storage pool disorders, and drug-induced dysfunction',
    icon: CircleDot,
    path: '/platelet-function',
    color: 'text-cyan-500'
  },
  {
    id: 'thrombosis',
    title: 'Thrombosis & Thrombophilias',
    description: 'Factor V Leiden, prothrombin mutation, protein C/S deficiency, antiphospholipid syndrome',
    icon: Flame,
    path: '/thrombosis',
    color: 'text-yellow-500'
  },
  {
    id: 'anticoagulants',
    title: 'Anticoagulant Monitoring',
    description: 'Warfarin, heparin, LMWH, and DOAC effects on coagulation assays',
    icon: Pill,
    path: '/anticoagulants',
    color: 'text-indigo-500'
  },
  {
    id: 'operations',
    title: 'Coag Lab Operations',
    description: 'Specimen handling, pre-analytical variables, QC, calibration, and instrumentation',
    icon: SettingsIcon,
    path: '/operations',
    color: 'text-gray-500'
  },
  {
    id: 'cases',
    title: 'Integrated Case Reasoning',
    description: 'PT/PTT algorithms, mix interpretation, factor assays, and differential diagnosis',
    icon: FileText,
    path: '/cases',
    color: 'text-teal-500'
  },
  {
    id: 'assessment',
    title: 'Assessment',
    description: 'Test your knowledge with MCQs and case-based questions',
    icon: GraduationCap,
    path: '/assessment',
    color: 'text-emerald-500'
  }
]

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Coagulation Master
        </h1>
        <p className="text-lg text-muted-foreground">
          Master coagulation testing and hemostasis for pathology residency and beyond
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => {
          const Icon = module.icon
          return (
            <Link key={module.id} to={module.path} className="block group">
              <Card className="h-full transition-all hover:shadow-lg hover:scale-[1.02]">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 rounded-lg bg-accent ${module.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {module.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {module.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
      </div>

      <div className="mt-8 p-4 rounded-lg bg-muted">
        <p className="text-sm text-muted-foreground">
          <strong>Disclaimer:</strong> This application is for educational purposes only.
          All examples are synthetic and non-patient data. This tool should not be used
          for diagnosis, treatment, or clinical decision-making.
        </p>
      </div>
    </div>
  )
}
