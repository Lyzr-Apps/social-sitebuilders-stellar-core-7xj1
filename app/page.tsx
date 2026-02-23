'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  RiInstagramLine,
  RiImageLine,
  RiChat3Line,
  RiHeartLine,
  RiFilmLine,
  RiBarChartLine,
  RiSendPlaneLine,
  RiRefreshLine,
  RiCheckLine,
  RiClipboardLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiTimeLine,
  RiHashtag,
  RiLightbulbLine,
  RiEyeLine,
  RiEditLine,
  RiSparklingLine,
  RiFileListLine,
  RiCloseLine,
  RiLoader4Line,
  RiCheckDoubleLine,
  RiCalendarLine,
  RiTrophyLine,
  RiMagicLine,
  RiLayoutLine,
  RiStarLine,
  RiArrowRightLine,
  RiHistoryLine,
  RiDeleteBinLine
} from 'react-icons/ri'

// ========== CONSTANTS ==========
const MANAGER_AGENT_ID = '699c90e15e640bb8aab129e8'
const POSTING_AGENT_ID = '699c9106948869a40a159ea3'

// ========== TYPES ==========
interface MainCaption {
  hook?: string
  body?: string
  cta?: string
  full_caption?: string
}

interface StorySlide {
  slide_number?: number
  text_overlay?: string
  visual_suggestion?: string
  cta_element?: string
}

interface TrendingTopic {
  topic?: string
  relevance_score?: string
  description?: string
}

interface ContentRecommendation {
  format?: string
  idea?: string
  why_it_works?: string
}

interface CTASuggestion {
  cta_text?: string
  placement?: string
  goal?: string
}

interface CompetitorInsight {
  insight?: string
  opportunity?: string
}

interface ContentPackage {
  content_type?: string
  main_caption?: MainCaption
  short_caption?: string
  story_slides?: StorySlide[]
  visual_direction?: string
}

interface TrendInsights {
  trending_topics?: TrendingTopic[]
  content_recommendations?: ContentRecommendation[]
}

interface EngagementStrategy {
  hashtags?: {
    high_reach?: string[]
    medium_reach?: string[]
    niche?: string[]
  }
  posting_schedule?: {
    best_days?: string[]
    best_times?: string[]
    frequency_recommendation?: string
  }
  cta_suggestions?: CTASuggestion[]
}

interface ManagerResponse {
  content_package?: ContentPackage
  trend_insights?: TrendInsights
  engagement_strategy?: EngagementStrategy
  competitor_insights?: CompetitorInsight[]
}

interface FormattedPost {
  caption?: string
  hashtags?: string
  full_post_text?: string
}

interface PostingInstructions {
  recommended_time?: string
  post_type?: string
  steps?: string[]
}

interface StoryContentItem {
  slide_number?: number
  content?: string
  visual_note?: string
}

interface PostingChecklistItem {
  step?: string
  completed?: boolean
}

interface PostingResponse {
  formatted_post?: FormattedPost
  posting_instructions?: PostingInstructions
  story_content?: StoryContentItem[]
  optimization_notes?: string[]
  posting_checklist?: PostingChecklistItem[]
}

interface HistoryEntry {
  id: string
  contentType: string
  brief: string
  timestamp: string
  managerData: ManagerResponse | null
  postingData: PostingResponse | null
}

// ========== CONTENT TYPES ==========
const CONTENT_TYPES = [
  { id: 'portfolio', label: 'Portfolio Showcase', icon: RiImageLine, description: 'Showcase your latest web design projects' },
  { id: 'testimonial', label: 'Client Testimonial', icon: RiChat3Line, description: 'Share client success stories' },
  { id: 'engagement', label: 'Engagement Post', icon: RiHeartLine, description: 'Boost interaction and reach' },
  { id: 'story', label: 'Story Content', icon: RiFilmLine, description: 'Create Instagram story series' },
  { id: 'competitor', label: 'Competitor Analysis', icon: RiBarChartLine, description: 'Analyze and outperform competitors' },
] as const

// ========== SAMPLE DATA ==========
const SAMPLE_MANAGER_DATA: ManagerResponse = {
  content_package: {
    content_type: 'Portfolio Showcase',
    main_caption: {
      hook: 'From zero to hero in 6 weeks!',
      body: 'We just wrapped up an incredible e-commerce transformation for Sweet Crumbs Bakery. Their new website features a custom ordering system, responsive design, and a brand identity that makes you want to reach through the screen and grab a cupcake. The results? 340% increase in online orders in the first month.',
      cta: 'Ready to transform your business online? Drop us a DM or tap the link in bio!',
      full_caption: 'From zero to hero in 6 weeks!\n\nWe just wrapped up an incredible e-commerce transformation for Sweet Crumbs Bakery. Their new website features a custom ordering system, responsive design, and a brand identity that makes you want to reach through the screen and grab a cupcake. The results? 340% increase in online orders in the first month.\n\nReady to transform your business online? Drop us a DM or tap the link in bio!'
    },
    short_caption: 'Sweet Crumbs Bakery went from local favorite to online powerhouse. Swipe to see the transformation!',
    story_slides: [
      { slide_number: 1, text_overlay: 'BEFORE: A bakery with no online presence', visual_suggestion: 'Split screen showing old basic page vs new site', cta_element: 'Tap to see the glow-up' },
      { slide_number: 2, text_overlay: 'Our Design Process', visual_suggestion: 'Behind-the-scenes wireframe screenshots', cta_element: 'Swipe for more' },
      { slide_number: 3, text_overlay: 'AFTER: 340% more online orders!', visual_suggestion: 'Final website screenshots with stats overlay', cta_element: 'Want these results? DM us!' },
      { slide_number: 4, text_overlay: 'Book Your Free Consultation', visual_suggestion: 'Clean CTA slide with booking link', cta_element: 'Link in bio' }
    ],
    visual_direction: 'Use warm, bakery-inspired tones (creams, soft browns, pops of coral). Show before/after screenshots in a carousel format. Include real metrics as text overlays on the final slides.'
  },
  trend_insights: {
    trending_topics: [
      { topic: 'Before & After Transformations', relevance_score: '9.2/10', description: 'Transformation content is seeing 4x more engagement than standard portfolio posts' },
      { topic: 'Small Business Success Stories', relevance_score: '8.7/10', description: 'Authentic business growth stories resonate strongly with entrepreneurial audiences' },
      { topic: 'Behind the Design Process', relevance_score: '8.1/10', description: 'Process reveals build trust and showcase expertise' }
    ],
    content_recommendations: [
      { format: 'Carousel Post', idea: 'Before/After slider with metrics', why_it_works: 'Carousels get 3x more engagement and the swipe mechanic keeps users invested' },
      { format: 'Reels', idea: '30-second timelapse of the design process', why_it_works: 'Short-form video is favored by the algorithm and shows your actual workflow' },
      { format: 'Story Series', idea: '4-slide case study breakdown', why_it_works: 'Stories create urgency and the sequential format tells a compelling narrative' }
    ]
  },
  engagement_strategy: {
    hashtags: {
      high_reach: ['#webdesign', '#smallbusiness', '#digitalmarketing', '#websitedesign', '#ecommerce'],
      medium_reach: ['#webdesigner', '#businessgrowth', '#onlinestore', '#uxdesign', '#brandidentity'],
      niche: ['#bakerywebsite', '#localBusinessWebsite', '#ecommercedesign', '#webdesignagency', '#portfolioShowcase']
    },
    posting_schedule: {
      best_days: ['Tuesday', 'Thursday', 'Saturday'],
      best_times: ['9:00 AM', '12:30 PM', '7:00 PM'],
      frequency_recommendation: 'Post 4-5 times per week with at least one carousel and one reel. Stories daily.'
    },
    cta_suggestions: [
      { cta_text: 'DM us "WEBSITE" to get started', placement: 'End of caption', goal: 'Lead generation' },
      { cta_text: 'Save this for inspo!', placement: 'Mid-caption', goal: 'Increase saves' },
      { cta_text: 'Tag a business owner who needs this', placement: 'End of caption', goal: 'Increase reach' }
    ]
  },
  competitor_insights: [
    { insight: 'Top competitors post case studies 2x per week with detailed metrics', opportunity: 'Include ROI numbers in every portfolio post to stand out' },
    { insight: 'Most agencies only show final designs, not the process', opportunity: 'Document and share your design process to build trust and differentiate' },
    { insight: 'Competitor engagement peaks on Reels content', opportunity: 'Invest in short-form video showing design timelapses and client reactions' }
  ]
}

const SAMPLE_POSTING_DATA: PostingResponse = {
  formatted_post: {
    caption: 'From zero to hero in 6 weeks!\n\nWe just wrapped up an incredible e-commerce transformation for Sweet Crumbs Bakery. Their new website features a custom ordering system, responsive design, and a brand identity that makes you want to reach through the screen and grab a cupcake. The results? 340% increase in online orders in the first month.\n\nReady to transform your business online? Drop us a DM or tap the link in bio!',
    hashtags: '#webdesign #smallbusiness #digitalmarketing #websitedesign #ecommerce #webdesigner #businessgrowth #onlinestore #uxdesign #brandidentity #bakerywebsite #localBusinessWebsite #ecommercedesign #webdesignagency #portfolioShowcase',
    full_post_text: 'From zero to hero in 6 weeks!\n\nWe just wrapped up an incredible e-commerce transformation for Sweet Crumbs Bakery. Their new website features a custom ordering system, responsive design, and a brand identity that makes you want to reach through the screen and grab a cupcake. The results? 340% increase in online orders in the first month.\n\nReady to transform your business online? Drop us a DM or tap the link in bio!\n\n.\n.\n.\n\n#webdesign #smallbusiness #digitalmarketing #websitedesign #ecommerce #webdesigner #businessgrowth #onlinestore #uxdesign #brandidentity #bakerywebsite #localBusinessWebsite #ecommercedesign #webdesignagency #portfolioShowcase'
  },
  posting_instructions: {
    recommended_time: 'Tuesday at 9:00 AM or Thursday at 12:30 PM',
    post_type: 'Carousel Post (5-7 slides)',
    steps: [
      'Prepare carousel images with before/after screenshots',
      'Add text overlays with key metrics (340% increase)',
      'Upload carousel to Instagram',
      'Paste the formatted caption',
      'Add location tag for your business area',
      'Share preview to story with "New Post" sticker',
      'Engage with comments in the first hour'
    ]
  },
  story_content: [
    { slide_number: 1, content: 'NEW PROJECT DROP', visual_note: 'Use bold text on brand-colored background' },
    { slide_number: 2, content: 'Swipe up to see the full case study', visual_note: 'Show website preview with link sticker' },
    { slide_number: 3, content: 'Results: 340% more orders!', visual_note: 'Animated counter effect' }
  ],
  optimization_notes: [
    'Post the carousel first, then share to stories within 15 minutes',
    'Reply to every comment within the first hour for algorithm boost',
    'Use the Question sticker in stories to drive DM conversations',
    'Pin your best comment to the top of the post',
    'Cross-post a teaser to Reels within 24 hours'
  ],
  posting_checklist: [
    { step: 'Carousel images prepared and sized (1080x1350px)', completed: false },
    { step: 'Caption proofread and formatted', completed: false },
    { step: 'Hashtags added (15 total, mix of reach levels)', completed: false },
    { step: 'Location tag added', completed: false },
    { step: 'Story cross-promotion ready', completed: false },
    { step: 'First-hour engagement plan set', completed: false }
  ]
}

// ========== HELPERS ==========
function safeParseResult(result: any): any {
  if (!result?.response?.result) return null
  const data = result.response.result
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch { return null }
  }
  return data
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

// ========== LOADING STEPS COMPONENT ==========
function LoadingSteps({ step }: { step: number }) {
  const steps = [
    { label: 'Researching Instagram trends...', icon: RiBarChartLine },
    { label: 'Writing compelling content...', icon: RiEditLine },
    { label: 'Developing engagement strategy...', icon: RiSparklingLine },
    { label: 'Compiling content package...', icon: RiFileListLine },
  ]

  return (
    <Card className="border border-border bg-card">
      <CardContent className="p-8">
        <div className="flex flex-col items-center space-y-6">
          <div className="relative">
            <RiLoader4Line className="w-10 h-10 animate-spin" style={{ color: 'hsl(36, 60%, 31%)' }} />
          </div>
          <p className="text-foreground font-medium tracking-wide">Creating your content package...</p>
          <div className="w-full max-w-md space-y-3">
            {steps.map((s, idx) => {
              const StepIcon = s.icon
              const isActive = idx === step
              const isDone = idx < step
              return (
                <div key={idx} className={cn("flex items-center gap-3 p-3 rounded-lg transition-all duration-500", isActive ? "bg-secondary" : "opacity-60")}>
                  <div className={cn("w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors", isDone ? "bg-green-900/40" : isActive ? "bg-secondary" : "bg-muted")}>
                    {isDone ? <RiCheckLine className="w-4 h-4 text-green-400" /> : <StepIcon className={cn("w-4 h-4", isActive ? "animate-pulse" : "")} style={isActive ? { color: 'hsl(36, 60%, 31%)' } : {}} />}
                  </div>
                  <span className={cn("text-sm tracking-wide", isActive ? "text-foreground font-medium" : isDone ? "text-muted-foreground line-through" : "text-muted-foreground")}>{s.label}</span>
                </div>
              )
            })}
          </div>
          <Progress value={(step + 1) * 25} className="w-full max-w-md h-1.5" />
        </div>
      </CardContent>
    </Card>
  )
}

// ========== CONTENT TYPE CARD ==========
function ContentTypeCard({ type, selected, onClick }: { type: typeof CONTENT_TYPES[number]; selected: boolean; onClick: () => void }) {
  const Icon = type.icon
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center gap-2 p-4 rounded-lg border transition-all duration-300 cursor-pointer text-center", selected ? "border-2 bg-secondary shadow-md" : "border-border bg-card hover:bg-secondary/50 hover:border-muted-foreground/30")} style={selected ? { borderColor: 'hsl(36, 60%, 31%)' } : {}}>
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", selected ? "bg-muted" : "bg-secondary")} style={selected ? { backgroundColor: 'hsl(36, 60%, 31%)', color: 'hsl(35, 20%, 95%)' } : {}}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-sm font-medium tracking-wide text-foreground">{type.label}</span>
      <span className="text-xs text-muted-foreground leading-relaxed">{type.description}</span>
    </button>
  )
}

// ========== HASHTAG BADGE ==========
function HashtagBadge({ tag, onCopy }: { tag: string; onCopy: (text: string) => void }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    onCopy(tag)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <button onClick={handleCopy} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-border bg-secondary hover:bg-muted transition-colors cursor-pointer text-foreground">
      {copied ? <RiCheckLine className="w-3 h-3 text-green-400" /> : <RiHashtag className="w-3 h-3 text-muted-foreground" />}
      {tag.replace('#', '')}
    </button>
  )
}

// ========== HISTORY ITEM ==========
function HistoryItem({ entry, active, onClick }: { entry: HistoryEntry; active: boolean; onClick: () => void }) {
  const typeConfig = CONTENT_TYPES.find(t => t.id === entry.contentType) ?? CONTENT_TYPES[0]
  const Icon = typeConfig.icon
  return (
    <button onClick={onClick} className={cn("w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all", active ? "bg-secondary border border-border" : "hover:bg-secondary/50")}>
      <div className="w-8 h-8 rounded-full flex items-center justify-center bg-muted flex-shrink-0">
        <Icon className="w-4 h-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{typeConfig.label}</p>
        <p className="text-xs text-muted-foreground truncate">{entry.brief || 'No brief'}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{entry.timestamp}</p>
      </div>
    </button>
  )
}

// ========== ERROR BOUNDARY ==========
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ========== MAIN PAGE ==========
export default function Page() {
  // --- State ---
  const [sampleMode, setSampleMode] = useState(false)
  const [selectedType, setSelectedType] = useState<string>('portfolio')
  const [brief, setBrief] = useState('')
  const [optionalOpen, setOptionalOpen] = useState(false)
  const [optionalFields, setOptionalFields] = useState({ clientName: '', projectType: '', keyFeatures: '', testimonialQuote: '' })

  // Generation state
  const [generating, setGenerating] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [managerData, setManagerData] = useState<ManagerResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  // Editing state
  const [isEditing, setIsEditing] = useState(false)
  const [editedCaption, setEditedCaption] = useState('')

  // Posting state
  const [preparingPost, setPreparingPost] = useState(false)
  const [postingData, setPostingData] = useState<PostingResponse | null>(null)
  const [checklistState, setChecklistState] = useState<Record<number, boolean>>({})

  // History state
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null)
  const [showHistory, setShowHistory] = useState(false)

  // Agent status
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Copy status
  const [copyStatus, setCopyStatus] = useState('')

  // Loading step animation
  const stepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (generating) {
      setLoadingStep(0)
      stepIntervalRef.current = setInterval(() => {
        setLoadingStep(prev => prev < 3 ? prev + 1 : prev)
      }, 3000)
    } else {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current)
        stepIntervalRef.current = null
      }
    }
    return () => {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
    }
  }, [generating])

  // --- Handlers ---
  const handleCopyText = useCallback(async (text: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopyStatus('Copied!')
      setTimeout(() => setCopyStatus(''), 2000)
    }
  }, [])

  const handleGenerate = useCallback(async () => {
    if (sampleMode) {
      setManagerData(SAMPLE_MANAGER_DATA)
      setPostingData(null)
      setIsEditing(false)
      setEditedCaption(SAMPLE_MANAGER_DATA?.content_package?.main_caption?.full_caption ?? '')
      setChecklistState({})
      setErrorMessage('')
      const entry: HistoryEntry = {
        id: generateId(),
        contentType: selectedType,
        brief: brief || 'Sample data',
        timestamp: new Date().toLocaleString(),
        managerData: SAMPLE_MANAGER_DATA,
        postingData: null
      }
      setHistory(prev => [entry, ...prev])
      setActiveHistoryId(entry.id)
      return
    }

    if (!brief.trim()) {
      setErrorMessage('Please enter a content brief to get started.')
      return
    }

    setErrorMessage('')
    setGenerating(true)
    setManagerData(null)
    setPostingData(null)
    setIsEditing(false)
    setChecklistState({})
    setActiveAgentId(MANAGER_AGENT_ID)

    const typeLabel = CONTENT_TYPES.find(t => t.id === selectedType)?.label ?? selectedType
    let message = `Content Type: ${typeLabel}\nBrief: ${brief}`
    if (optionalFields.clientName) message += `\nClient Name: ${optionalFields.clientName}`
    if (optionalFields.projectType) message += `\nProject Type: ${optionalFields.projectType}`
    if (optionalFields.keyFeatures) message += `\nKey Features: ${optionalFields.keyFeatures}`
    if (selectedType === 'testimonial' && optionalFields.testimonialQuote) {
      message += `\nTestimonial Quote: ${optionalFields.testimonialQuote}`
    }
    message += `\n\nPlease create a complete Instagram content package with captions, story slides, trend research, engagement strategy, and competitor insights.`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const parsed = safeParseResult(result) as ManagerResponse | null
        if (parsed) {
          setManagerData(parsed)
          setEditedCaption(parsed?.content_package?.main_caption?.full_caption ?? '')
          const entry: HistoryEntry = {
            id: generateId(),
            contentType: selectedType,
            brief,
            timestamp: new Date().toLocaleString(),
            managerData: parsed,
            postingData: null
          }
          setHistory(prev => [entry, ...prev])
          setActiveHistoryId(entry.id)
        } else {
          setErrorMessage('Failed to parse response from the content team. Please try again.')
        }
      } else {
        setErrorMessage(result.error ?? 'An error occurred while generating content.')
      }
    } catch {
      setErrorMessage('Network error. Please check your connection and try again.')
      setActiveAgentId(null)
    } finally {
      setGenerating(false)
    }
  }, [sampleMode, brief, selectedType, optionalFields])

  const handlePreparePosting = useCallback(async () => {
    if (sampleMode) {
      setPostingData(SAMPLE_POSTING_DATA)
      setChecklistState({})
      return
    }

    if (!managerData) return

    setPreparingPost(true)
    setActiveAgentId(POSTING_AGENT_ID)
    setErrorMessage('')

    const allHashtags = [
      ...(Array.isArray(managerData?.engagement_strategy?.hashtags?.high_reach) ? managerData.engagement_strategy!.hashtags!.high_reach! : []),
      ...(Array.isArray(managerData?.engagement_strategy?.hashtags?.medium_reach) ? managerData.engagement_strategy!.hashtags!.medium_reach! : []),
      ...(Array.isArray(managerData?.engagement_strategy?.hashtags?.niche) ? managerData.engagement_strategy!.hashtags!.niche! : []),
    ].join(' ')

    const slidesText = Array.isArray(managerData?.content_package?.story_slides)
      ? managerData.content_package!.story_slides!.map(s => `Slide ${s?.slide_number ?? '?'}: ${s?.text_overlay ?? ''}`).join('\n')
      : 'None'

    const bestTimes = Array.isArray(managerData?.engagement_strategy?.posting_schedule?.best_times)
      ? managerData.engagement_strategy!.posting_schedule!.best_times!.join(', ')
      : ''
    const bestDays = Array.isArray(managerData?.engagement_strategy?.posting_schedule?.best_days)
      ? managerData.engagement_strategy!.posting_schedule!.best_days!.join(', ')
      : ''

    const typeLabel = CONTENT_TYPES.find(t => t.id === selectedType)?.label ?? selectedType
    const message = `Please prepare this approved content for Instagram posting:\n\nContent Type: ${typeLabel}\nMain Caption: ${editedCaption}\nShort Caption: ${managerData?.content_package?.short_caption ?? ''}\nHashtags: ${allHashtags}\nStory Slides: ${slidesText}\nVisual Direction: ${managerData?.content_package?.visual_direction ?? ''}\nPosting Schedule: Best times - ${bestTimes}, Best days - ${bestDays}\n\nFormat this as a ready-to-post Instagram package with hashtags, posting instructions, and a posting checklist.`

    try {
      const result = await callAIAgent(message, POSTING_AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const parsed = safeParseResult(result) as PostingResponse | null
        if (parsed) {
          setPostingData(parsed)
          setChecklistState({})
        } else {
          setErrorMessage('Failed to parse posting response. Please try again.')
        }
      } else {
        setErrorMessage(result.error ?? 'An error occurred while preparing the post.')
      }
    } catch {
      setErrorMessage('Network error. Please try again.')
      setActiveAgentId(null)
    } finally {
      setPreparingPost(false)
    }
  }, [sampleMode, managerData, editedCaption, selectedType])

  const handleLoadHistory = useCallback((entry: HistoryEntry) => {
    setActiveHistoryId(entry.id)
    setManagerData(entry.managerData)
    setPostingData(entry.postingData)
    setEditedCaption(entry.managerData?.content_package?.main_caption?.full_caption ?? '')
    setSelectedType(entry.contentType)
    setBrief(entry.brief)
    setIsEditing(false)
    setChecklistState({})
    setErrorMessage('')
  }, [])

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id))
    if (activeHistoryId === id) {
      setActiveHistoryId(null)
    }
  }, [activeHistoryId])

  // ========== RENDER ==========
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        {/* ===== HEADER ===== */}
        <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'hsl(36, 60%, 31%)' }}>
                <RiInstagramLine className="w-6 h-6" style={{ color: 'hsl(35, 20%, 95%)' }} />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-wide text-foreground font-sans">InstaGrowth</h1>
                <p className="text-xs text-muted-foreground tracking-wide">AI Social Media Team for Web Design Business</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)} className="gap-2 text-muted-foreground hover:text-foreground">
                <RiHistoryLine className="w-4 h-4" />
                <span className="hidden sm:inline text-sm">History</span>
                {history.length > 0 && <Badge variant="secondary" className="text-xs px-1.5">{history.length}</Badge>}
              </Button>
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground tracking-wide">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-6">
            {/* ===== HISTORY SIDEBAR ===== */}
            {showHistory && (
              <aside className="w-64 flex-shrink-0 hidden lg:block">
                <Card className="border border-border bg-card sticky top-24">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                      <RiHistoryLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                      Content History
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-2">
                    <ScrollArea className="h-[calc(100vh-200px)]">
                      {history.length === 0 ? (
                        <p className="text-xs text-muted-foreground p-3 text-center">No history yet. Generate your first content package!</p>
                      ) : (
                        <div className="space-y-1">
                          {history.map(entry => (
                            <div key={entry.id} className="relative group">
                              <HistoryItem entry={entry} active={activeHistoryId === entry.id} onClick={() => handleLoadHistory(entry)} />
                              <button onClick={() => handleDeleteHistory(entry.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-destructive/20">
                                <RiDeleteBinLine className="w-3 h-3 text-muted-foreground" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </aside>
            )}

            {/* ===== MAIN CONTENT ===== */}
            <main className="flex-1 min-w-0 space-y-6">
              {/* --- Content Studio --- */}
              {!generating && !managerData && !postingData && (
                <div className="space-y-6">
                  {/* Content Type Selector */}
                  <Card className="border border-border bg-card">
                    <CardHeader>
                      <CardTitle className="text-base font-medium tracking-wide flex items-center gap-2">
                        <RiLayoutLine className="w-5 h-5" style={{ color: 'hsl(36, 60%, 31%)' }} />
                        Content Studio
                      </CardTitle>
                      <CardDescription className="text-sm text-muted-foreground leading-relaxed tracking-wide">
                        Select a content type and describe what you want. Our AI team will research trends, write compelling content, and develop an engagement strategy.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Type Cards */}
                      <div>
                        <Label className="text-sm font-medium tracking-wide mb-3 block">Content Type</Label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                          {CONTENT_TYPES.map(type => (
                            <ContentTypeCard key={type.id} type={type} selected={selectedType === type.id} onClick={() => setSelectedType(type.id)} />
                          ))}
                        </div>
                      </div>

                      {/* Brief Input */}
                      <div>
                        <Label htmlFor="brief" className="text-sm font-medium tracking-wide mb-2 block">Content Brief *</Label>
                        <Textarea id="brief" placeholder="Describe what you want to post... e.g., 'Create a portfolio post showcasing our latest e-commerce website for a local bakery with custom ordering system'" value={brief} onChange={e => setBrief(e.target.value)} rows={4} className="bg-input border-border text-foreground placeholder:text-muted-foreground resize-none" />
                      </div>

                      {/* Optional Fields */}
                      <Collapsible open={optionalOpen} onOpenChange={setOptionalOpen}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                            {optionalOpen ? <RiArrowUpSLine className="w-4 h-4" /> : <RiArrowDownSLine className="w-4 h-4" />}
                            Optional Details
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-4 pt-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="client-name" className="text-xs text-muted-foreground tracking-wide">Client Name</Label>
                              <Input id="client-name" placeholder="e.g., Sweet Crumbs Bakery" value={optionalFields.clientName} onChange={e => setOptionalFields(prev => ({ ...prev, clientName: e.target.value }))} className="bg-input border-border mt-1" />
                            </div>
                            <div>
                              <Label htmlFor="project-type" className="text-xs text-muted-foreground tracking-wide">Project Type</Label>
                              <Input id="project-type" placeholder="e.g., E-commerce Website" value={optionalFields.projectType} onChange={e => setOptionalFields(prev => ({ ...prev, projectType: e.target.value }))} className="bg-input border-border mt-1" />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="key-features" className="text-xs text-muted-foreground tracking-wide">Key Features</Label>
                            <Input id="key-features" placeholder="e.g., Custom ordering, responsive design, brand identity" value={optionalFields.keyFeatures} onChange={e => setOptionalFields(prev => ({ ...prev, keyFeatures: e.target.value }))} className="bg-input border-border mt-1" />
                          </div>
                          {selectedType === 'testimonial' && (
                            <div>
                              <Label htmlFor="testimonial" className="text-xs text-muted-foreground tracking-wide">Testimonial Quote</Label>
                              <Textarea id="testimonial" placeholder="Paste the client's testimonial quote here..." value={optionalFields.testimonialQuote} onChange={e => setOptionalFields(prev => ({ ...prev, testimonialQuote: e.target.value }))} rows={3} className="bg-input border-border mt-1 resize-none" />
                            </div>
                          )}
                        </CollapsibleContent>
                      </Collapsible>

                      {/* Error Message */}
                      {errorMessage && (
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                          <RiCloseLine className="w-4 h-4 text-destructive flex-shrink-0" />
                          <p className="text-sm text-destructive">{errorMessage}</p>
                        </div>
                      )}

                      {/* Generate Button */}
                      <Button onClick={handleGenerate} disabled={generating} className="w-full py-6 text-base font-medium tracking-wide gap-3" style={{ backgroundColor: 'hsl(36, 60%, 31%)', color: 'hsl(35, 20%, 95%)' }}>
                        <RiMagicLine className="w-5 h-5" />
                        Generate Content Package
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* --- Loading State --- */}
              {generating && <LoadingSteps step={loadingStep} />}

              {/* --- Content Review Panel --- */}
              {managerData && !generating && (
                <div className="space-y-6">
                  {/* Back / Actions Bar */}
                  <div className="flex items-center justify-between">
                    <Button variant="ghost" size="sm" onClick={() => { setManagerData(null); setPostingData(null); setErrorMessage('') }} className="gap-2 text-muted-foreground hover:text-foreground">
                      <RiArrowRightLine className="w-4 h-4 rotate-180" />
                      New Content
                    </Button>
                    {copyStatus && (
                      <Badge variant="secondary" className="gap-1">
                        <RiCheckLine className="w-3 h-3 text-green-400" />
                        {copyStatus}
                      </Badge>
                    )}
                  </div>

                  {/* Error */}
                  {errorMessage && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                      <RiCloseLine className="w-4 h-4 text-destructive flex-shrink-0" />
                      <p className="text-sm text-destructive">{errorMessage}</p>
                    </div>
                  )}

                  {/* Tabs */}
                  <Tabs defaultValue="preview" className="w-full">
                    <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-secondary p-1 rounded-lg">
                      <TabsTrigger value="preview" className="flex-1 gap-1.5 text-xs sm:text-sm"><RiEyeLine className="w-3.5 h-3.5" />Preview</TabsTrigger>
                      <TabsTrigger value="stories" className="flex-1 gap-1.5 text-xs sm:text-sm"><RiFilmLine className="w-3.5 h-3.5" />Stories</TabsTrigger>
                      <TabsTrigger value="trends" className="flex-1 gap-1.5 text-xs sm:text-sm"><RiLightbulbLine className="w-3.5 h-3.5" />Trends</TabsTrigger>
                      <TabsTrigger value="engagement" className="flex-1 gap-1.5 text-xs sm:text-sm"><RiHeartLine className="w-3.5 h-3.5" />Engagement</TabsTrigger>
                      <TabsTrigger value="competitors" className="flex-1 gap-1.5 text-xs sm:text-sm"><RiTrophyLine className="w-3.5 h-3.5" />Competitors</TabsTrigger>
                    </TabsList>

                    {/* TAB: Content Preview */}
                    <TabsContent value="preview" className="mt-4 space-y-4">
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium tracking-wide">Main Caption</CardTitle>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm" onClick={() => handleCopyText(editedCaption || managerData?.content_package?.main_caption?.full_caption || '')} className="gap-1.5 text-xs text-muted-foreground">
                                <RiClipboardLine className="w-3.5 h-3.5" />Copy
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => { setIsEditing(!isEditing); if (!isEditing) setEditedCaption(editedCaption || managerData?.content_package?.main_caption?.full_caption || '') }} className="gap-1.5 text-xs text-muted-foreground">
                                <RiEditLine className="w-3.5 h-3.5" />{isEditing ? 'Done' : 'Edit'}
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* Hook */}
                          {managerData?.content_package?.main_caption?.hook && !isEditing && (
                            <div className="p-3 rounded-lg bg-secondary/70 border-l-4" style={{ borderLeftColor: 'hsl(36, 60%, 31%)' }}>
                              <p className="text-xs text-muted-foreground mb-1 tracking-wide font-medium">HOOK</p>
                              <p className="text-sm font-semibold text-foreground leading-relaxed">{managerData.content_package.main_caption.hook}</p>
                            </div>
                          )}

                          {isEditing ? (
                            <Textarea value={editedCaption} onChange={e => setEditedCaption(e.target.value)} rows={10} className="bg-input border-border text-foreground resize-none text-sm leading-relaxed" />
                          ) : (
                            <div className="space-y-3">
                              {managerData?.content_package?.main_caption?.body && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1 tracking-wide font-medium">BODY</p>
                                  <div className="text-sm text-foreground leading-relaxed">{renderMarkdown(managerData.content_package.main_caption.body)}</div>
                                </div>
                              )}
                              {managerData?.content_package?.main_caption?.cta && (
                                <div className="p-3 rounded-lg bg-secondary/70">
                                  <p className="text-xs text-muted-foreground mb-1 tracking-wide font-medium">CALL TO ACTION</p>
                                  <p className="text-sm font-medium text-foreground leading-relaxed">{managerData.content_package.main_caption.cta}</p>
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Short Caption */}
                      {managerData?.content_package?.short_caption && (
                        <Card className="border border-border bg-card">
                          <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm font-medium tracking-wide">Short Caption Alternative</CardTitle>
                              <Button variant="ghost" size="sm" onClick={() => handleCopyText(managerData?.content_package?.short_caption ?? '')} className="gap-1.5 text-xs text-muted-foreground">
                                <RiClipboardLine className="w-3.5 h-3.5" />Copy
                              </Button>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-foreground leading-relaxed">{managerData.content_package.short_caption}</p>
                          </CardContent>
                        </Card>
                      )}

                      {/* Visual Direction */}
                      {managerData?.content_package?.visual_direction && (
                        <Card className="border border-border bg-card">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                              <RiImageLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                              Visual Direction
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="text-sm text-muted-foreground leading-relaxed">{renderMarkdown(managerData.content_package.visual_direction)}</div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Content Type Badge */}
                      {managerData?.content_package?.content_type && (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs tracking-wide">{managerData.content_package.content_type}</Badge>
                        </div>
                      )}
                    </TabsContent>

                    {/* TAB: Story Slides */}
                    <TabsContent value="stories" className="mt-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Array.isArray(managerData?.content_package?.story_slides) && managerData.content_package!.story_slides!.length > 0 ? (
                          managerData.content_package!.story_slides!.map((slide, idx) => (
                            <Card key={idx} className="border border-border bg-card overflow-hidden">
                              <div className="h-2 w-full" style={{ backgroundColor: 'hsl(36, 60%, 31%)' }} />
                              <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                  <Badge variant="secondary" className="text-xs">Slide {slide?.slide_number ?? idx + 1}</Badge>
                                  {slide?.cta_element && <Badge variant="outline" className="text-xs">{slide.cta_element}</Badge>}
                                </div>
                              </CardHeader>
                              <CardContent className="space-y-3">
                                {slide?.text_overlay && (
                                  <div>
                                    <p className="text-xs text-muted-foreground tracking-wide mb-1">TEXT OVERLAY</p>
                                    <p className="text-sm font-medium text-foreground">{slide.text_overlay}</p>
                                  </div>
                                )}
                                {slide?.visual_suggestion && (
                                  <div>
                                    <p className="text-xs text-muted-foreground tracking-wide mb-1">VISUAL</p>
                                    <p className="text-sm text-muted-foreground leading-relaxed">{slide.visual_suggestion}</p>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))
                        ) : (
                          <div className="col-span-full text-center py-8">
                            <RiFilmLine className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">No story slides in this package</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>

                    {/* TAB: Trend Insights */}
                    <TabsContent value="trends" className="mt-4 space-y-6">
                      {/* Trending Topics */}
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                            <RiSparklingLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                            Trending Topics
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {Array.isArray(managerData?.trend_insights?.trending_topics) && managerData.trend_insights!.trending_topics!.length > 0 ? (
                            managerData.trend_insights!.trending_topics!.map((topic, idx) => (
                              <div key={idx} className="p-3 rounded-lg bg-secondary/50 border border-border/50 space-y-2">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                  <span className="text-sm font-medium text-foreground">{topic?.topic ?? 'Unknown Topic'}</span>
                                  {topic?.relevance_score && <Badge variant="secondary" className="text-xs font-mono">{topic.relevance_score}</Badge>}
                                </div>
                                {topic?.description && <p className="text-sm text-muted-foreground leading-relaxed">{topic.description}</p>}
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-muted-foreground">No trending topics available</p>
                          )}
                        </CardContent>
                      </Card>

                      {/* Content Recommendations */}
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                            <RiLightbulbLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                            Content Recommendations
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {Array.isArray(managerData?.trend_insights?.content_recommendations) && managerData.trend_insights!.content_recommendations!.length > 0 ? (
                            managerData.trend_insights!.content_recommendations!.map((rec, idx) => (
                              <div key={idx} className="p-3 rounded-lg bg-secondary/50 border border-border/50 space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {rec?.format && <Badge style={{ backgroundColor: 'hsl(36, 60%, 31%)', color: 'hsl(35, 20%, 95%)' }} className="text-xs">{rec.format}</Badge>}
                                </div>
                                {rec?.idea && <p className="text-sm font-medium text-foreground">{rec.idea}</p>}
                                {rec?.why_it_works && (
                                  <p className="text-xs text-muted-foreground leading-relaxed flex items-start gap-1.5">
                                    <RiStarLine className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: 'hsl(36, 60%, 31%)' }} />
                                    {rec.why_it_works}
                                  </p>
                                )}
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-muted-foreground">No recommendations available</p>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* TAB: Engagement Strategy */}
                    <TabsContent value="engagement" className="mt-4 space-y-6">
                      {/* Hashtags */}
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                              <RiHashtag className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                              Hashtag Strategy
                            </CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => {
                              const all = [
                                ...(Array.isArray(managerData?.engagement_strategy?.hashtags?.high_reach) ? managerData.engagement_strategy!.hashtags!.high_reach! : []),
                                ...(Array.isArray(managerData?.engagement_strategy?.hashtags?.medium_reach) ? managerData.engagement_strategy!.hashtags!.medium_reach! : []),
                                ...(Array.isArray(managerData?.engagement_strategy?.hashtags?.niche) ? managerData.engagement_strategy!.hashtags!.niche! : []),
                              ].join(' ')
                              handleCopyText(all)
                            }} className="gap-1.5 text-xs text-muted-foreground">
                              <RiClipboardLine className="w-3.5 h-3.5" />Copy All
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* High Reach */}
                          <div>
                            <p className="text-xs font-medium text-muted-foreground tracking-wide mb-2">HIGH REACH</p>
                            <div className="flex flex-wrap gap-2">
                              {Array.isArray(managerData?.engagement_strategy?.hashtags?.high_reach) ? managerData.engagement_strategy!.hashtags!.high_reach!.map((tag, idx) => (
                                <HashtagBadge key={idx} tag={tag} onCopy={handleCopyText} />
                              )) : <span className="text-xs text-muted-foreground">None</span>}
                            </div>
                          </div>
                          <Separator className="bg-border" />
                          {/* Medium Reach */}
                          <div>
                            <p className="text-xs font-medium text-muted-foreground tracking-wide mb-2">MEDIUM REACH</p>
                            <div className="flex flex-wrap gap-2">
                              {Array.isArray(managerData?.engagement_strategy?.hashtags?.medium_reach) ? managerData.engagement_strategy!.hashtags!.medium_reach!.map((tag, idx) => (
                                <HashtagBadge key={idx} tag={tag} onCopy={handleCopyText} />
                              )) : <span className="text-xs text-muted-foreground">None</span>}
                            </div>
                          </div>
                          <Separator className="bg-border" />
                          {/* Niche */}
                          <div>
                            <p className="text-xs font-medium text-muted-foreground tracking-wide mb-2">NICHE</p>
                            <div className="flex flex-wrap gap-2">
                              {Array.isArray(managerData?.engagement_strategy?.hashtags?.niche) ? managerData.engagement_strategy!.hashtags!.niche!.map((tag, idx) => (
                                <HashtagBadge key={idx} tag={tag} onCopy={handleCopyText} />
                              )) : <span className="text-xs text-muted-foreground">None</span>}
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Posting Schedule */}
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                            <RiCalendarLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                            Posting Schedule
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                              <p className="text-xs text-muted-foreground tracking-wide mb-2">BEST DAYS</p>
                              <div className="flex flex-wrap gap-1.5">
                                {Array.isArray(managerData?.engagement_strategy?.posting_schedule?.best_days) ? managerData.engagement_strategy!.posting_schedule!.best_days!.map((day, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">{day}</Badge>
                                )) : <span className="text-xs text-muted-foreground">Not specified</span>}
                              </div>
                            </div>
                            <div className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                              <p className="text-xs text-muted-foreground tracking-wide mb-2">BEST TIMES</p>
                              <div className="flex flex-wrap gap-1.5">
                                {Array.isArray(managerData?.engagement_strategy?.posting_schedule?.best_times) ? managerData.engagement_strategy!.posting_schedule!.best_times!.map((time, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs flex items-center gap-1">
                                    <RiTimeLine className="w-3 h-3" />{time}
                                  </Badge>
                                )) : <span className="text-xs text-muted-foreground">Not specified</span>}
                              </div>
                            </div>
                          </div>
                          {managerData?.engagement_strategy?.posting_schedule?.frequency_recommendation && (
                            <div className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                              <p className="text-xs text-muted-foreground tracking-wide mb-1">FREQUENCY</p>
                              <p className="text-sm text-foreground leading-relaxed">{managerData.engagement_strategy.posting_schedule.frequency_recommendation}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* CTA Suggestions */}
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium tracking-wide">CTA Suggestions</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {Array.isArray(managerData?.engagement_strategy?.cta_suggestions) && managerData.engagement_strategy!.cta_suggestions!.length > 0 ? (
                              managerData.engagement_strategy!.cta_suggestions!.map((cta, idx) => (
                                <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50 border border-border/50">
                                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'hsl(36, 60%, 31%)', color: 'hsl(35, 20%, 95%)' }}>
                                    <span className="text-xs font-semibold">{idx + 1}</span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground">{cta?.cta_text ?? ''}</p>
                                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                                      {cta?.placement && <span className="text-xs text-muted-foreground">Placement: {cta.placement}</span>}
                                      {cta?.goal && <Badge variant="outline" className="text-xs">{cta.goal}</Badge>}
                                    </div>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-muted-foreground">No CTA suggestions available</p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* TAB: Competitor Insights */}
                    <TabsContent value="competitors" className="mt-4">
                      <div className="space-y-4">
                        {Array.isArray(managerData?.competitor_insights) && managerData.competitor_insights!.length > 0 ? (
                          managerData.competitor_insights!.map((comp, idx) => (
                            <Card key={idx} className="border border-border bg-card">
                              <CardContent className="p-4 space-y-3">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-secondary">
                                    <RiEyeLine className="w-4 h-4 text-muted-foreground" />
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-xs text-muted-foreground tracking-wide mb-1">INSIGHT</p>
                                    <p className="text-sm text-foreground leading-relaxed">{comp?.insight ?? ''}</p>
                                  </div>
                                </div>
                                <Separator className="bg-border" />
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-secondary">
                                    <RiLightbulbLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-xs text-muted-foreground tracking-wide mb-1">OPPORTUNITY</p>
                                    <p className="text-sm text-foreground leading-relaxed">{comp?.opportunity ?? ''}</p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))
                        ) : (
                          <div className="text-center py-8">
                            <RiBarChartLine className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">No competitor insights available</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>

                  {/* Action Bar */}
                  {!postingData && (
                    <Card className="border border-border bg-card">
                      <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <Button variant="outline" onClick={() => { setManagerData(null); setPostingData(null); setErrorMessage('') }} className="gap-2 flex-1 border-border text-foreground">
                            <RiRefreshLine className="w-4 h-4" />
                            Regenerate
                          </Button>
                          <Button onClick={handlePreparePosting} disabled={preparingPost} className="gap-2 flex-1 font-medium tracking-wide" style={{ backgroundColor: 'hsl(36, 60%, 31%)', color: 'hsl(35, 20%, 95%)' }}>
                            {preparingPost ? (
                              <><RiLoader4Line className="w-4 h-4 animate-spin" />Preparing...</>
                            ) : (
                              <><RiSendPlaneLine className="w-4 h-4" />Approve and Prepare for Posting</>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* ===== POSTING READY PANEL ===== */}
                  {postingData && (
                    <div className="space-y-6">
                      <Separator className="bg-border" />
                      <div className="flex items-center gap-2">
                        <RiCheckDoubleLine className="w-5 h-5 text-green-400" />
                        <h2 className="text-lg font-semibold tracking-wide text-foreground">Ready to Post</h2>
                      </div>

                      {/* Formatted Post */}
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                              <RiInstagramLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                              Formatted Post
                            </CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => handleCopyText(postingData?.formatted_post?.full_post_text ?? '')} className="gap-1.5 text-xs text-muted-foreground">
                              <RiClipboardLine className="w-3.5 h-3.5" />Copy Full Post
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {postingData?.formatted_post?.caption && (
                            <div>
                              <p className="text-xs text-muted-foreground tracking-wide mb-2">CAPTION</p>
                              <div className="p-4 rounded-lg bg-secondary/50 border border-border/50 text-sm text-foreground leading-relaxed whitespace-pre-wrap">{postingData.formatted_post.caption}</div>
                            </div>
                          )}
                          {postingData?.formatted_post?.hashtags && (
                            <div>
                              <p className="text-xs text-muted-foreground tracking-wide mb-2">HASHTAGS</p>
                              <div className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                                <p className="text-sm text-muted-foreground break-words">{postingData.formatted_post.hashtags}</p>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Posting Instructions */}
                      <Card className="border border-border bg-card">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                            <RiFileListLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                            Posting Instructions
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {postingData?.posting_instructions?.recommended_time && (
                              <div className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                                <p className="text-xs text-muted-foreground tracking-wide mb-1">RECOMMENDED TIME</p>
                                <p className="text-sm text-foreground flex items-center gap-1.5"><RiTimeLine className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'hsl(36, 60%, 31%)' }} />{postingData.posting_instructions.recommended_time}</p>
                              </div>
                            )}
                            {postingData?.posting_instructions?.post_type && (
                              <div className="p-3 rounded-lg bg-secondary/50 border border-border/50">
                                <p className="text-xs text-muted-foreground tracking-wide mb-1">POST TYPE</p>
                                <p className="text-sm text-foreground">{postingData.posting_instructions.post_type}</p>
                              </div>
                            )}
                          </div>
                          {Array.isArray(postingData?.posting_instructions?.steps) && postingData.posting_instructions!.steps!.length > 0 && (
                            <div>
                              <p className="text-xs text-muted-foreground tracking-wide mb-3">STEPS</p>
                              <div className="space-y-2">
                                {postingData.posting_instructions!.steps!.map((step, idx) => (
                                  <div key={idx} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-secondary/30 transition-colors">
                                    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium" style={{ backgroundColor: 'hsl(36, 60%, 31%)', color: 'hsl(35, 20%, 95%)' }}>{idx + 1}</div>
                                    <p className="text-sm text-foreground leading-relaxed pt-0.5">{step}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Story Content */}
                      {Array.isArray(postingData?.story_content) && postingData.story_content!.length > 0 && (
                        <Card className="border border-border bg-card">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                              <RiFilmLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                              Story Content
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {postingData.story_content!.map((slide, idx) => (
                                <div key={idx} className="p-3 rounded-lg bg-secondary/50 border border-border/50 space-y-2">
                                  <Badge variant="secondary" className="text-xs">Slide {slide?.slide_number ?? idx + 1}</Badge>
                                  {slide?.content && <p className="text-sm text-foreground font-medium">{slide.content}</p>}
                                  {slide?.visual_note && <p className="text-xs text-muted-foreground">{slide.visual_note}</p>}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Optimization Notes */}
                      {Array.isArray(postingData?.optimization_notes) && postingData.optimization_notes!.length > 0 && (
                        <Card className="border border-border bg-card">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                              <RiSparklingLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                              Optimization Notes
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {postingData.optimization_notes!.map((note, idx) => (
                                <div key={idx} className="flex items-start gap-2.5 p-2">
                                  <RiStarLine className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: 'hsl(36, 60%, 31%)' }} />
                                  <p className="text-sm text-foreground leading-relaxed">{note}</p>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Posting Checklist */}
                      {Array.isArray(postingData?.posting_checklist) && postingData.posting_checklist!.length > 0 && (
                        <Card className="border border-border bg-card">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                              <RiCheckDoubleLine className="w-4 h-4" style={{ color: 'hsl(36, 60%, 31%)' }} />
                              Posting Checklist
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {postingData.posting_checklist!.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-secondary/30 transition-colors">
                                  <Checkbox id={`check-${idx}`} checked={checklistState[idx] ?? (item?.completed ?? false)} onCheckedChange={(checked) => setChecklistState(prev => ({ ...prev, [idx]: !!checked }))} />
                                  <label htmlFor={`check-${idx}`} className={cn("text-sm cursor-pointer flex-1 leading-relaxed", (checklistState[idx] ?? (item?.completed ?? false)) ? "line-through text-muted-foreground" : "text-foreground")}>{item?.step ?? ''}</label>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Final Copy All Button */}
                      <Card className="border border-border bg-card">
                        <CardContent className="p-4">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <Button variant="outline" className="flex-1 gap-2 border-border text-foreground" onClick={() => handleCopyText(postingData?.formatted_post?.full_post_text ?? '')}>
                              <RiClipboardLine className="w-4 h-4" />
                              Copy Full Post to Clipboard
                            </Button>
                            <Button variant="outline" className="flex-1 gap-2 border-border text-foreground" onClick={() => { setPostingData(null); setManagerData(null); setErrorMessage('') }}>
                              <RiRefreshLine className="w-4 h-4" />
                              Create New Content
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )}

              {/* ===== AGENT STATUS ===== */}
              <Card className="border border-border bg-card mt-6">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-green-400" />
                    <p className="text-xs font-medium text-muted-foreground tracking-wide">AI TEAM STATUS</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={cn("flex items-center gap-3 p-3 rounded-lg border transition-all", activeAgentId === MANAGER_AGENT_ID ? "border-green-500/30 bg-green-500/5" : "border-border bg-secondary/30")}>
                      <div className={cn("w-2 h-2 rounded-full", activeAgentId === MANAGER_AGENT_ID ? "bg-green-400 animate-pulse" : "bg-muted-foreground/30")} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">Content Team Coordinator</p>
                        <p className="text-xs text-muted-foreground">Manager - Orchestrates trend research, writing and strategy</p>
                      </div>
                      {activeAgentId === MANAGER_AGENT_ID && <Badge variant="secondary" className="text-xs flex-shrink-0">Active</Badge>}
                    </div>
                    <div className={cn("flex items-center gap-3 p-3 rounded-lg border transition-all", activeAgentId === POSTING_AGENT_ID ? "border-green-500/30 bg-green-500/5" : "border-border bg-secondary/30")}>
                      <div className={cn("w-2 h-2 rounded-full", activeAgentId === POSTING_AGENT_ID ? "bg-green-400 animate-pulse" : "bg-muted-foreground/30")} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">Instagram Posting Agent</p>
                        <p className="text-xs text-muted-foreground">Formats and prepares content for Instagram</p>
                      </div>
                      {activeAgentId === POSTING_AGENT_ID && <Badge variant="secondary" className="text-xs flex-shrink-0">Active</Badge>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </main>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
