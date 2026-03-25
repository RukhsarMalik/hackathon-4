import Link from 'next/link'
import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const TIERS = [
  {
    name: 'Free',
    price: '$0',
    description: 'Get started with the basics',
    highlight: false,
    features: [
      { name: 'Chapters 1-2', included: true },
      { name: 'Chapter quizzes', included: true },
      { name: 'Progress tracking', included: true },
      { name: 'Content search', included: true },
      { name: 'All 6 chapters', included: false },
      { name: 'AI Learning Path', included: false },
      { name: 'AI Assessments', included: false },
      { name: 'AI Usage dashboard', included: false },
    ],
  },
  {
    name: 'Premium',
    price: '$9.99',
    description: 'Full course access',
    highlight: false,
    features: [
      { name: 'Chapters 1-2', included: true },
      { name: 'Chapter quizzes', included: true },
      { name: 'Progress tracking', included: true },
      { name: 'Content search', included: true },
      { name: 'All 6 chapters', included: true },
      { name: 'AI Learning Path', included: false },
      { name: 'AI Assessments', included: false },
      { name: 'AI Usage dashboard', included: false },
    ],
  },
  {
    name: 'Pro',
    price: '$19.99',
    description: 'Full AI-powered experience',
    highlight: true,
    features: [
      { name: 'Chapters 1-2', included: true },
      { name: 'Chapter quizzes', included: true },
      { name: 'Progress tracking', included: true },
      { name: 'Content search', included: true },
      { name: 'All 6 chapters', included: true },
      { name: 'AI Learning Path', included: true },
      { name: 'AI Assessments', included: true },
      { name: 'AI Usage dashboard', included: true },
    ],
  },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-3">Simple, transparent pricing</h1>
          <p className="text-slate-500 text-lg">Start free. Upgrade when you need AI-powered features.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIERS.map((tier) => (
            <Card
              key={tier.name}
              className={tier.highlight ? 'border-amber-400 ring-2 ring-amber-400 shadow-lg' : ''}
            >
              <CardHeader className="text-center pb-4">
                {tier.highlight && (
                  <Badge className="mx-auto mb-2 bg-amber-500 text-slate-900">Most Popular</Badge>
                )}
                <CardTitle className="text-xl">{tier.name}</CardTitle>
                <div className="text-4xl font-bold mt-2">
                  {tier.price}
                  {tier.price !== '$0' && (
                    <span className="text-base font-normal text-muted-foreground">/mo</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{tier.description}</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {tier.features.map((f) => (
                    <li key={f.name} className="flex items-center gap-2 text-sm">
                      {f.included ? (
                        <Check className="h-4 w-4 text-green-500 shrink-0" />
                      ) : (
                        <X className="h-4 w-4 text-slate-300 shrink-0" />
                      )}
                      <span className={f.included ? 'text-slate-700' : 'text-slate-400'}>{f.name}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  className="w-full"
                  variant={tier.highlight ? 'default' : 'outline'}
                >
                  <Link href="/register">
                    {tier.price === '$0' ? 'Get started free' : `Start ${tier.name}`}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-10">
          Tier upgrades are managed via the admin panel.{' '}
          <Link href="/login" className="text-primary hover:underline">Sign in</Link> to access your account.
        </p>
      </div>
    </div>
  )
}
