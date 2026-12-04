import type { ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { Icon } from '../components/Icons'

const assistants = [
  { name: 'Sage', role: 'Writing partner', model: 'Claude 3.5 Sonnet', initials: 'S', tone: 'violet', activity: 'Used 12 min ago', messages: '24 chats' },
  { name: 'Atlas', role: 'Research analyst', model: 'GPT-4o', initials: 'A', tone: 'blue', activity: 'Used yesterday', messages: '18 chats' },
  { name: 'Milo', role: 'Creative brainstormer', model: 'Gemini 2.0 Flash', initials: 'M', tone: 'cyan', activity: 'Used 2 days ago', messages: '9 chats' },
]

const conversations = [
  { title: 'Q4 launch messaging brainstorm', assistant: 'Sage', initials: 'S', tone: 'violet', time: '12 min ago', excerpt: 'Let’s shape the core story around what makes this launch different...' },
  { title: 'Competitor landscape — productivity AI', assistant: 'Atlas', initials: 'A', tone: 'blue', time: 'Yesterday', excerpt: 'I found three clear positioning opportunities in the current market...' },
  { title: 'Ideas for the community event', assistant: 'Milo', initials: 'M', tone: 'cyan', time: '2 days ago', excerpt: 'What if we made the first half feel like a creative studio?' },
]

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>{action}</div>
}

export function DashboardPage() {
  const { user } = useAuth()
  const firstName = user?.email.split('@')[0] ?? 'there'
  return <>
    <PageHeading eyebrow="YOUR WORKSPACE" title={`Good morning, ${firstName}`} description="Your AI workspace is ready when you are." action={<button className="button button-primary" type="button"><Icon name="plus" /> Create personality</button>} />
    <section className="stats-grid" aria-label="Workspace overview">
      <article className="stat-card"><div className="stat-top"><span>Personalities</span><span className="stat-icon violet-bg"><Icon name="sparkles" /></span></div><strong>4</strong><div className="stat-foot"><span className="trend-up">↗ 2 this month</span><span>vs. last month</span></div><div className="stat-sparkline violet-line"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
      <article className="stat-card"><div className="stat-top"><span>Conversations</span><span className="stat-icon blue-bg"><Icon name="messages" /></span></div><strong>51</strong><div className="stat-foot"><span className="trend-up">↗ 18% increase</span><span>vs. last month</span></div><div className="stat-sparkline blue-line"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
      <article className="stat-card"><div className="stat-top"><span>Messages this week</span><span className="stat-icon cyan-bg"><Icon name="zap" /></span></div><strong>128</strong><div className="stat-foot"><span className="trend-up">↗ 12% increase</span><span>vs. last week</span></div><div className="stat-sparkline cyan-line"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
    </section>
    <section className="section-block"><div className="section-heading"><div><h2>Your personalities</h2><p>Pick up where you left off</p></div><a className="text-link" href="/personalities">View all <Icon name="arrow" /></a></div><div className="assistant-grid">{assistants.map((assistant) => <article className="assistant-card" key={assistant.name}><div className="assistant-card-top"><span className={`assistant-avatar ${assistant.tone}`}>{assistant.initials}</span><button className="quiet-icon" aria-label={`More options for ${assistant.name}`} type="button"><Icon name="more" /></button></div><h3>{assistant.name}</h3><p className="assistant-role">{assistant.role}</p><div className="assistant-model"><span className={`provider-dot ${assistant.tone}`} />{assistant.model}</div><div className="assistant-card-foot"><span><Icon name="clock" />{assistant.activity}</span><span>{assistant.messages}</span></div></article>)}<button className="assistant-add-card" type="button"><span className="add-circle"><Icon name="plus" /></span><strong>Create a new personality</strong><span>Make an assistant your own</span></button></div></section>
    <section className="section-block recent-section"><div className="section-heading"><div><h2>Recent conversations</h2><p>Your latest chats across all personalities</p></div><a className="text-link" href="/conversations">All conversations <Icon name="arrow" /></a></div><div className="conversation-list">{conversations.map((conversation) => <article className="conversation-row" key={conversation.title}><span className={`assistant-avatar small ${conversation.tone}`}>{conversation.initials}</span><div className="conversation-main"><div className="conversation-title-row"><h3>{conversation.title}</h3><span>{conversation.time}</span></div><p>{conversation.excerpt}</p><span className="conversation-assistant">with {conversation.assistant}</span></div><button className="quiet-icon row-more" aria-label={`More options for ${conversation.title}`} type="button"><Icon name="more" /></button></article>)}</div></section>
  </>
}

function PlaceholderPage({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
  return <><PageHeading eyebrow={eyebrow} title={title} description={description} />{children}</>
}

export function PersonalitiesPage() { return <PlaceholderPage eyebrow="YOUR WORKSPACE" title="My Personalities" description="Assistants tailored to the way you think and work."><div className="placeholder-card"><span className="stat-icon violet-bg"><Icon name="sparkles" /></span><h2>Your assistant studio is taking shape</h2><p>This preview uses sample personalities. Creating and editing assistants will be connected in a future sprint.</p><button className="button button-primary" type="button"><Icon name="plus" /> Create personality</button></div></PlaceholderPage> }
export function ExplorePage() { return <PlaceholderPage eyebrow="DISCOVER" title="Explore" description="Find inspiration for your next AI assistant."><div className="placeholder-card"><span className="stat-icon blue-bg"><Icon name="compass" /></span><h2>Explore assistant ideas</h2><p>Discoverable templates will appear here once the catalog is connected.</p></div></PlaceholderPage> }
export function ConversationsPage() { return <PlaceholderPage eyebrow="YOUR HISTORY" title="Conversations" description="A home for every idea, question, and breakthrough."><div className="placeholder-card"><span className="stat-icon cyan-bg"><Icon name="messages" /></span><h2>Your conversations will live here</h2><p>This preview shows sample conversations on the dashboard. Chat history will be connected in a future sprint.</p></div></PlaceholderPage> }
export function SettingsPage() { return <PlaceholderPage eyebrow="PREFERENCES" title="Settings" description="Manage your profile and workspace preferences."><div className="placeholder-card"><span className="stat-icon violet-bg"><Icon name="settings" /></span><h2>Workspace settings</h2><p>Settings will become editable when accounts are introduced.</p></div></PlaceholderPage> }
