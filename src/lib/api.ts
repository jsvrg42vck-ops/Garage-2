import { supabase } from './supabase'
import { SEED_PARTS } from '../data/parts'
import { DEFAULT_LEAD_TIME, type Availability, type Part } from '../data/constants'

type ReviewRow = {
  id: string
  author: string
  vehicle: string | null
  rating: number
  text: string
  google_verified: boolean
  approved: boolean
  created_at: string
}

export type Review = {
  id: string
  author: string
  vehicle: string
  rating: number
  text: string
  googleVerified: boolean
  approved: boolean
  createdAt: string
}

export type Promo = { text: string; percent: number | null }

export type BookingPayload = Record<string, unknown> & { _id?: string; _created_at?: string }

export type ForumTopic = {
  id: string
  category: string
  title: string
  message: string
  author_pseudo: string
  author_car: string
  author_id: string | null
  pinned: boolean
  created_at: string
}

export type ForumReply = {
  id: string
  topic_id: string
  message: string
  author_pseudo: string
  author_id: string | null
  is_official: boolean
  created_at: string
}

export type Profile = {
  id: string
  pseudo: string
  avatar: string
  cars: string
  bio: string
  banned: boolean
  special_rank: string | null
  created_at: string
}

export type InvoiceItem = { qty: number; label: string; unitPrice: number }

export type Invoice = {
  id?: string
  number: string
  type: 'facture' | 'devis'
  customer_name: string
  customer_phone: string
  plate: string
  items: InvoiceItem[]
  discount_percent: number
  deposit: number
  created_at?: string
}

export type VehicleRecord = {
  id?: string
  plate: string
  brand: string
  model: string
  year: string
  mileage: string
  engine_code: string
  customer_name: string
  customer_phone: string
  report_pdf: string
  created_at?: string
}

export type ThemeSettings = {
  buttonColor: string
  barColor: string
  background: 'blanc' | 'metal' | 'carbone'
  heroImage: string
  atelierImage: string
  specialitesImage: string
  heroTitle: string
  heroSubtitle: string
  atelierText: string
  hours: string
  phone1: string
  phone2: string
}

export const DEFAULT_THEME: ThemeSettings = {
  buttonColor: '#C8102E',
  barColor: '#111111',
  background: 'blanc',
  heroImage: 'https://garageautoracing.com/images/porsche.png',
  atelierImage: 'https://garageautoracing.com/images/Porschelogo.png',
  specialitesImage: 'https://garageautoracing.com/images/Smart.jpg',
  heroTitle: 'Votre Porsche mérite un vrai spécialiste',
  heroSubtitle:
    'Garage Auto Racing, à La Penne-sur-Huveaune près de Marseille : 47 ans d’expérience sur les Porsche, véhicules de collection, prestige et Smart.',
  atelierText:
    'Notre atelier réunit l’outillage de précision, l’usinage (tournage et fraisage) et un savoir-faire artisanal rare : nous fabriquons et rectifions les pièces que personne ne trouve plus.',
  hours: 'Lundi au Vendredi',
  phone1: '04 91 24 78 75',
  phone2: '06 07 51 25 70',
}

const PROMO_KEY = 'promo'
const SEED_FLAG_KEY = 'parts_seeded_v1'

function rowToPart(r: {
  id: string
  title: string
  brand: string
  type: string
  model: string
  price: number | null
  availability: string
  reference: string
  description: string
  compat: string
  lead_time: string
  image: string
}): Part {
  return {
    id: r.id,
    title: r.title,
    brand: r.brand as Part['brand'],
    type: r.type as Part['type'],
    model: r.model as Part['model'],
    price: r.price === null ? null : Number(r.price),
    availability: r.availability as Availability,
    reference: r.reference,
    description: r.description,
    compat: r.compat,
    leadTime: r.lead_time || DEFAULT_LEAD_TIME,
    image: r.image,
  }
}

export async function fetchReviews(): Promise<{ approved: Review[]; pending: Review[] }> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  const map = (r: ReviewRow): Review => ({
    id: r.id,
    author: r.author,
    vehicle: r.vehicle ?? '',
    rating: r.rating,
    text: r.text,
    googleVerified: r.google_verified,
    approved: r.approved,
    createdAt: r.created_at,
  })
  const rows = (data ?? []).map(map)
  return {
    approved: rows.filter((r) => r.approved),
    pending: rows.filter((r) => !r.approved),
  }
}

export async function submitReview(input: {
  author: string
  vehicle: string
  rating: number
  text: string
}): Promise<void> {
  const approved = input.rating >= 4
  const { error } = await supabase.from('reviews').insert({
    author: input.author,
    vehicle: input.vehicle || null,
    rating: input.rating,
    text: input.text,
    google_verified: true,
    approved,
  })
  if (error) throw error
}

export async function setReviewApproval(id: string, approved: boolean): Promise<void> {
  const { error } = await supabase.from('reviews').update({ approved }).eq('id', id)
  if (error) throw error
}

export async function deleteReview(id: string): Promise<void> {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}

export async function fetchPromo(): Promise<Promo> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', PROMO_KEY)
    .maybeSingle()
  if (error) throw error
  const v = (data?.value ?? {}) as { text?: string; percent?: number | null }
  return { text: v.text ?? '', percent: v.percent ?? null }
}

export async function savePromo(promo: Promo): Promise<void> {
  const { error } = await supabase
    .from('site_settings')
    .update({ value: promo, updated_at: new Date().toISOString() })
    .eq('key', PROMO_KEY)
  if (error) throw error
}

export async function fetchParts(): Promise<Part[]> {
  const { data, error } = await supabase
    .from('parts')
    .select('*')
    .order('position', { ascending: true })
  if (error) throw error
  if (!data || data.length === 0) {
    // Premier lancement : alimente la base avec le catalogue de démonstration
    await supabase.from('parts').upsert(
      SEED_PARTS.map((p, i) => ({
        id: p.id,
        title: p.title,
        brand: p.brand,
        type: p.type,
        model: p.model,
        price: p.price,
        availability: p.availability,
        reference: p.reference,
        description: p.description,
        compat: p.compat,
        lead_time: p.leadTime,
        image: p.image,
        position: i,
      })),
    )
    return SEED_PARTS
  }
  return data.map(rowToPart)
}

export async function savePart(part: Part, position: number): Promise<void> {
  const { error } = await supabase.from('parts').upsert({
    id: part.id,
    title: part.title,
    brand: part.brand,
    type: part.type,
    model: part.model,
    price: part.price,
    availability: part.availability,
    reference: part.reference,
    description: part.description,
    compat: part.compat,
    lead_time: part.leadTime,
    image: part.image,
    position,
  })
  if (error) throw error
}

export async function deletePart(id: string): Promise<void> {
  const { error } = await supabase.from('parts').delete().eq('id', id)
  if (error) throw error
}

export async function submitBooking(payload: Record<string, unknown>): Promise<void> {
  const { error } = await supabase.from('booking_requests').insert({ payload })
  if (error) throw error
}

export async function fetchBookings(): Promise<BookingPayload[]> {
  const { data, error } = await supabase
    .from('booking_requests')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r) => ({
    ...(r.payload as Record<string, unknown>),
    _id: r.id,
    _created_at: r.created_at,
  }))
}

export async function deleteBooking(id: string): Promise<void> {
  const { error } = await supabase.from('booking_requests').delete().eq('id', id)
  if (error) throw error
}

export const SEED_FLAG = SEED_FLAG_KEY

// ---------- Forum ----------

export async function fetchTopics(): Promise<ForumTopic[]> {
  const { data, error } = await supabase
    .from('forum_topics')
    .select('*')
    .order('pinned', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as ForumTopic[]
}

export async function createTopic(input: {
  category: string
  title: string
  message: string
  author_pseudo: string
  author_car: string
  author_id: string | null
}): Promise<ForumTopic> {
  const { data, error } = await supabase
    .from('forum_topics')
    .insert(input)
    .select()
    .maybeSingle()
  if (error) throw error
  return data as ForumTopic
}

export async function updateTopic(id: string, patch: Partial<ForumTopic>): Promise<void> {
  const { error } = await supabase.from('forum_topics').update(patch).eq('id', id)
  if (error) throw error
}

export async function deleteTopic(id: string): Promise<void> {
  const { error } = await supabase.from('forum_topics').delete().eq('id', id)
  if (error) throw error
}

export async function fetchReplies(topicIds: string[]): Promise<ForumReply[]> {
  if (topicIds.length === 0) return []
  const { data, error } = await supabase
    .from('forum_replies')
    .select('*')
    .in('topic_id', topicIds)
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []) as ForumReply[]
}

export async function createReply(input: {
  topic_id: string
  message: string
  author_pseudo: string
  author_id: string | null
  is_official: boolean
}): Promise<void> {
  const { error } = await supabase.from('forum_replies').insert(input)
  if (error) throw error
}

export async function deleteReply(id: string): Promise<void> {
  const { error } = await supabase.from('forum_replies').delete().eq('id', id)
  if (error) throw error
}

// ---------- Profils membres ----------

export async function fetchProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Profile[]
}

export async function upsertOwnProfile(profile: {
  id: string
  pseudo: string
  avatar: string
  cars: string
  bio: string
}): Promise<void> {
  const { error } = await supabase.from('profiles').upsert(profile).eq('id', profile.id)
  if (error) throw error
}

export async function adminUpdateProfile(id: string, patch: Partial<Profile>): Promise<void> {
  const { error } = await supabase.from('profiles').update(patch).eq('id', id)
  if (error) throw error
}

// ---------- Factures ----------

export async function fetchInvoices(): Promise<Invoice[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r) => ({
    id: r.id,
    number: r.number,
    type: r.type as Invoice['type'],
    customer_name: r.customer_name,
    customer_phone: r.customer_phone,
    plate: r.plate,
    items: r.items as InvoiceItem[],
    discount_percent: Number(r.discount_percent),
    deposit: Number(r.deposit),
    created_at: r.created_at,
  }))
}

export async function nextInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const { data, error } = await supabase
    .from('invoices')
    .select('number')
    .like('number', `FA-${year}-%`)
  if (error) throw error
  const max = (data ?? []).reduce((acc, r) => {
    const n = Number(r.number.split('-')[2])
    return Number.isFinite(n) && n > acc ? n : acc
  }, 0)
  return `FA-${year}-${String(max + 1).padStart(3, '0')}`
}

export async function createInvoice(invoice: Invoice): Promise<Invoice> {
  const { data, error } = await supabase
    .from('invoices')
    .insert({
      number: invoice.number,
      type: invoice.type,
      customer_name: invoice.customer_name,
      customer_phone: invoice.customer_phone,
      plate: invoice.plate,
      items: invoice.items,
      discount_percent: invoice.discount_percent,
      deposit: invoice.deposit,
    })
    .select()
    .maybeSingle()
  if (error) throw error
  return {
    id: data!.id,
    number: data!.number,
    type: data!.type as Invoice['type'],
    customer_name: data!.customer_name,
    customer_phone: data!.customer_phone,
    plate: data!.plate,
    items: data!.items as InvoiceItem[],
    discount_percent: Number(data!.discount_percent),
    deposit: Number(data!.deposit),
    created_at: data!.created_at,
  }
}

export async function deleteInvoice(id: string): Promise<void> {
  const { error } = await supabase.from('invoices').delete().eq('id', id)
  if (error) throw error
}

// ---------- Dossiers véhicules ----------

export async function fetchVehicleRecords(): Promise<VehicleRecord[]> {
  const { data, error } = await supabase
    .from('vehicle_records')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r) => ({
    id: r.id,
    plate: r.plate,
    brand: r.brand,
    model: r.model,
    year: r.year,
    mileage: r.mileage,
    engine_code: r.engine_code,
    customer_name: r.customer_name,
    customer_phone: r.customer_phone,
    report_pdf: r.report_pdf,
    created_at: r.created_at,
  }))
}

export async function createVehicleRecord(record: VehicleRecord): Promise<void> {
  const { error } = await supabase.from('vehicle_records').insert(record)
  if (error) throw error
}

export async function deleteVehicleRecord(id: string): Promise<void> {
  const { error } = await supabase.from('vehicle_records').delete().eq('id', id)
  if (error) throw error
}

// ---------- Thème / apparence ----------

const THEME_KEY = 'theme'

export async function fetchTheme(): Promise<ThemeSettings> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', THEME_KEY)
    .maybeSingle()
  if (error) throw error
  return { ...DEFAULT_THEME, ...((data?.value ?? {}) as Partial<ThemeSettings>) }
}

export async function saveTheme(theme: ThemeSettings): Promise<void> {
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: THEME_KEY, value: theme, updated_at: new Date().toISOString() })
    .eq('key', THEME_KEY)
  if (error) throw error
}
