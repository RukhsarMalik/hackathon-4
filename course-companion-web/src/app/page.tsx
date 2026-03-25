import Link from 'next/link'
import { BookOpen, Brain, BarChart2, Search, Shield, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Structured Chapters',
    description: 'Learn Python step by step with expertly crafted content and code examples.',
  },
  {
    icon: Brain,
    title: 'AI Learning Path',
    description: 'Get a personalised learning roadmap based on your progress and goals.',
    pro: true,
  },
  {
    icon: BarChart2,
    title: 'Progress Tracking',
    description: 'Visualise your learning journey with completion charts and quiz scores.',
  },
  {
    icon: Zap,
    title: 'Quizzes',
    description: 'Test your knowledge with adaptive quizzes after every chapter.',
  },
  {
    icon: Search,
    title: 'Smart Search',
    description: 'Find exactly what you need across all course content instantly.',
  },
  {
    icon: Shield,
    title: 'AI Assessments',
    description: 'Get detailed AI-graded feedback on your written answers.',
    pro: true,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 pt-20 pb-24 text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <BookOpen className="h-8 w-8 text-amber-400" />
          <span className="text-2xl font-bold">Course Companion</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
          Master Python with
          <br />
          <span className="text-amber-400">AI-powered guidance</span>
        </h1>
        <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10">
          Structured chapters, adaptive quizzes, personalised learning paths, and AI-graded
          assessments — all in one place.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-8">
            <Link href="/register">Get started free</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-slate-400 bg-transparent text-white hover:bg-slate-700 hover:text-white">
            <Link href="/pricing">See pricing</Link>
          </Button>
        </div>
      </div>

      {/* Features grid */}
      <div className="max-w-6xl mx-auto px-4 pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need to learn faster</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <Card key={f.title} className="bg-slate-800 border-slate-700 text-white">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-amber-400" />
                    </div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{f.title}</CardTitle>
                      {f.pro && <Badge variant="default" className="text-xs bg-amber-500 text-slate-900">Pro</Badge>}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-400 text-sm">{f.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="border-t border-slate-700 py-12 text-center">
        <p className="text-slate-400 text-sm">
          Already have an account?{' '}
          <Link href="/login" className="text-amber-400 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
