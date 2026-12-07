import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Mail, ArrowLeft, Sparkles } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Field, Logo, Spinner, PageTitle } from '../components/ui'
import { db } from '../lib/db'
import { BACKEND } from '../lib/supabase'
import { img } from '../data/catalog'
import { EMAIL_RE, cx, validate, req } from '../lib/utils'

function Shell({ title, subtitle, children }) {
  return (
    <PageTitle title={title}>
      <div className="grid min-h-[calc(100vh-110px)] lg:grid-cols-2">
        <div className="relative hidden overflow-hidden lg:block">
          <img src={img('photo-1441984904996-e0b6ba687e04', 1400)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/40 to-ink-950/10" />
          <div className="absolute bottom-0 p-12 text-white">
            <p className="flex items-center gap-2 text-sm font-semibold text-gold-400"><Sparkles size={16} />Members get more</p>
            <p className="mt-3 font-display text-4xl font-bold leading-tight">Early access, loyalty points and members-only prices.</p>
            <ul className="mt-6 space-y-2 text-sm text-white/80"><li>✓ 100 welcome points on sign-up</li><li>✓ Track orders live</li><li>✓ Save addresses for one-tap checkout</li></ul>
          </div>
        </div>
        <div className="flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md animate-fade-up">
            <div className="mb-8 lg:hidden"><Logo /></div>
            <h1 className="font-display text-3xl font-bold">{title}</h1>
            <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </PageTitle>
  )
}

function PasswordInput({ value, onChange, error, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} className={cx('input pr-11', error && 'input-error')} />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-900 dark:hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </div>
  )
}

export function Login() {
  const { login } = useStore()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const [v, setV] = useState({ email: '', password: '' })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const submit = async (e, creds) => {
    e?.preventDefault()
    const data = creds || v
    const er = validate(data, { email: [req('Enter your email'), [(x) => EMAIL_RE.test(x), 'Enter a valid email']], password: [req('Enter your password')] })
    setErr(er); if (Object.keys(er).length) return
    setBusy(true)
    try { const u = await login(data); nav(u.role === 'admin' && next === '/' ? '/admin' : next, { replace: true }) } catch (x) { setErr({ form: x.message }) }
    setBusy(false)
  }
  return (
    <Shell title="Welcome back" subtitle="Sign in to your Velora account.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" error={err.email}><input type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} className={cx('input', err.email && 'input-error')} /></Field>
        <Field label="Password" error={err.password}><PasswordInput value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} error={err.password} autoComplete="current-password" /></Field>
        <div className="flex justify-end"><Link to="/forgot-password" className="text-sm font-semibold text-brand-600 hover:underline">Forgot password?</Link></div>
        {err.form && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/10">{err.form}</p>}
        <button disabled={busy} className="btn-primary w-full py-3.5">{busy && <Spinner />}Sign in</button>
      </form>
      {BACKEND === 'local' && (
        <div className="mt-6 rounded-2xl border border-dashed border-ink-200 p-4 dark:border-ink-700">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Demo accounts</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={() => submit(null, { email: 'demo@velora.store', password: 'Demo@123' })} className="btn-outline py-2 text-xs">Shopper demo</button>
            <button onClick={() => submit(null, { email: 'admin@velora.store', password: 'Admin@123' })} className="btn-outline py-2 text-xs">Admin demo</button>
          </div>
        </div>
      )}
      <p className="mt-8 text-center text-sm text-ink-500">New to Velora? <Link to={`/register${next !== '/' ? `?next=${next}` : ''}`} className="font-semibold text-ink-900 hover:underline dark:text-white">Create an account</Link></p>
    </Shell>
  )
}

const strength = (p) => [/.{8,}/, /[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(p)).length

export function Register() {
  const { register } = useStore()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [v, setV] = useState({ name: '', email: '', password: '', confirm: '', terms: false })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const [confirmMail, setConfirmMail] = useState(false)
  const s = strength(v.password)
  const submit = async (e) => {
    e.preventDefault()
    const er = validate(v, {
      name: [req('Enter your name'), [(x) => x.trim().length >= 2, 'Name is too short']],
      email: [req('Enter your email'), [(x) => EMAIL_RE.test(x), 'Enter a valid email']],
      password: [req('Create a password'), [(x) => x.length >= 8, 'Use at least 8 characters'], [(x) => /\d/.test(x) && /[a-zA-Z]/.test(x), 'Include letters and numbers']],
      confirm: [[(x, all) => x === all.password, 'Passwords do not match']],
      terms: [[(x) => x === true, 'Please accept the terms']],
    })
    setErr(er); if (Object.keys(er).length) return
    setBusy(true)
    try { const r = await register({ name: v.name.trim(), email: v.email, password: v.password }); if (r.needsConfirmation) setConfirmMail(true); else nav(params.get('next') || '/', { replace: true }) } catch (x) { setErr({ form: x.message }) }
    setBusy(false)
  }
  if (confirmMail) return <Shell title="Check your inbox" subtitle={`We sent a confirmation link to ${v.email}. Click it to activate your account.`}><Link to="/login" className="btn-primary w-full">Back to sign in</Link></Shell>
  return (
    <Shell title="Create your account" subtitle="Join Velora and get 100 welcome loyalty points.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" error={err.name}><input autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} className={cx('input', err.name && 'input-error')} /></Field>
        <Field label="Email" error={err.email}><input type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} className={cx('input', err.email && 'input-error')} /></Field>
        <Field label="Password" error={err.password}>
          <PasswordInput value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} error={err.password} autoComplete="new-password" />
          {v.password && <div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((i) => <span key={i} className={cx('h-1 flex-1 rounded-full transition', i <= s ? (s <= 2 ? 'bg-red-500' : s <= 3 ? 'bg-amber-500' : 'bg-emerald-500') : 'bg-ink-100 dark:bg-ink-800')} />)}</div>}
        </Field>
        <Field label="Confirm password" error={err.confirm}><PasswordInput value={v.confirm} onChange={(e) => setV({ ...v, confirm: e.target.value })} error={err.confirm} autoComplete="new-password" /></Field>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={v.terms} onChange={(e) => setV({ ...v, terms: e.target.checked })} className="mt-0.5 h-4 w-4 accent-brand-500" /><span>I agree to the Terms of Use and Privacy Policy{err.terms && <span className="block text-xs text-red-500">{err.terms}</span>}</span></label>
        {err.form && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/10">{err.form}</p>}
        <button disabled={busy} className="btn-primary w-full py-3.5">{busy && <Spinner />}Create account</button>
      </form>
      <p className="mt-8 text-center text-sm text-ink-500">Already have an account? <Link to="/login" className="font-semibold text-ink-900 hover:underline dark:text-white">Sign in</Link></p>
    </Shell>
  )
}

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email)) return setErr('Enter a valid email address.')
    setBusy(true); setErr('')
    try { await db.auth.resetPassword(email); setSent(true) } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <Shell title="Reset your password" subtitle="Enter the email you used to sign up and we'll send you a reset link.">
      {sent ? (
        <div className="animate-scale-in rounded-2xl bg-emerald-50 p-6 text-center dark:bg-emerald-500/10">
          <Mail className="mx-auto text-emerald-600" size={36} />
          <p className="mt-3 font-semibold">Check your inbox</p>
          <p className="mt-1 text-sm text-ink-500">If an account exists for {email}, a reset link is on its way.{BACKEND === 'local' && ' (Demo mode: no email is actually sent.)'}</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Email" error={err}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cx('input', err && 'input-error')} /></Field>
          <button disabled={busy} className="btn-primary w-full py-3.5">{busy && <Spinner />}Send reset link</button>
        </form>
      )}
      <Link to="/login" className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold"><ArrowLeft size={16} />Back to sign in</Link>
    </Shell>
  )
}
