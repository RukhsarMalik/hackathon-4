import { Check, X } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const TIERS = [
  {
    name: 'Free',
    price: '$0',
    badge: 'outline' as const,
    features: {
      'Read chapters 1-2': true,
      'Take chapter quizzes': true,
      'Progress tracking': true,
      'Search content': true,
      'All 6 chapters': false,
      'AI Learning Path': false,
      'AI Assessments': false,
      'AI Usage analytics': false,
    },
  },
  {
    name: 'Premium',
    price: '$9.99/mo',
    badge: 'secondary' as const,
    features: {
      'Read chapters 1-2': true,
      'Take chapter quizzes': true,
      'Progress tracking': true,
      'Search content': true,
      'All 6 chapters': true,
      'AI Learning Path': false,
      'AI Assessments': false,
      'AI Usage analytics': false,
    },
  },
  {
    name: 'Pro',
    price: '$19.99/mo',
    badge: 'default' as const,
    features: {
      'Read chapters 1-2': true,
      'Take chapter quizzes': true,
      'Progress tracking': true,
      'Search content': true,
      'All 6 chapters': true,
      'AI Learning Path': true,
      'AI Assessments': true,
      'AI Usage analytics': true,
    },
  },
]

export function TierCompare() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {TIERS.map((tier) => (
        <Card key={tier.name} className={tier.name === 'Pro' ? 'border-amber-400 ring-1 ring-amber-400' : ''}>
          <CardHeader className="pb-3 text-center">
            <Badge variant={tier.badge} className="mx-auto mb-1 capitalize">{tier.name}</Badge>
            <CardTitle className="text-2xl">{tier.price}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {Object.entries(tier.features).map(([feature, included]) => (
                <li key={feature} className="flex items-center gap-2 text-sm">
                  {included ? (
                    <Check className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <X className="h-4 w-4 text-slate-300 shrink-0" />
                  )}
                  <span className={included ? 'text-slate-700' : 'text-slate-400'}>{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
