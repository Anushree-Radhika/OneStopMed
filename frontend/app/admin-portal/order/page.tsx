'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Mic,
  Square,
  Volume2,
} from 'lucide-react'
import { StatusBadge } from '@/components/admin-portal/status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getWsBaseUrl, submitVoiceOrder } from '@/lib/admin-portal-api'
import type { VoiceOrderResponse } from '@/lib/admin-portal-types'

function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount)
}

function downsampleTo16k(input: Float32Array, inputSampleRate: number): Int16Array {
  if (inputSampleRate === 16000) {
    const out = new Int16Array(input.length)
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]))
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff
    }
    return out
  }
  const ratio = inputSampleRate / 16000
  const newLength = Math.round(input.length / ratio)
  const out = new Int16Array(newLength)
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio)
    const end = Math.min(input.length, Math.floor((i + 1) * ratio))
    let sum = 0
    let count = 0
    for (let j = start; j < end; j++) {
      sum += input[j]
      count++
    }
    const sample = count > 0 ? sum / count : 0
    const clamped = Math.max(-1, Math.min(1, sample))
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff
  }
  return out
}

export default function VoiceOrderPage() {
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')

  const [isRecording, setIsRecording] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [finalTranscript, setFinalTranscript] = useState('')
  const [partialTranscript, setPartialTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [draftResult, setDraftResult] = useState<VoiceOrderResponse | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const processorRef = useRef<ScriptProcessorNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const finalTranscriptRef = useRef('')

  const cleanupAudio = () => {
    if (processorRef.current) {
      processorRef.current.disconnect()
      processorRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      cleanupAudio()
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close()
      }
    }
  }, [])

  const startVoiceOrder = async () => {
    setError(null)
    setDraftResult(null)
    setFinalTranscript('')
    setPartialTranscript('')
    finalTranscriptRef.current = ''
    setSessionId(null)

    let mediaStream: MediaStream
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      })
    } catch {
      setError('Microphone permission denied. Please allow microphone access and try again.')
      return
    }
    streamRef.current = mediaStream

    const params = new URLSearchParams()
    if (customerName.trim()) params.set('name', customerName.trim())
    if (customerEmail.trim()) params.set('email', customerEmail.trim())
    if (customerPhone.trim()) params.set('phone', customerPhone.trim())

    const wsUrl = `${getWsBaseUrl()}/ws/voice-order?${params.toString()}`
    const ws = new WebSocket(wsUrl)
    ws.binaryType = 'arraybuffer'
    wsRef.current = ws

    ws.onopen = () => {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const audioCtx = new AudioCtx({ sampleRate: 16000 })
      audioCtxRef.current = audioCtx

      const source = audioCtx.createMediaStreamSource(mediaStream)
      const processor = audioCtx.createScriptProcessor(4096, 1, 1)
      processorRef.current = processor

      processor.onaudioprocess = (event) => {
        if (ws.readyState !== WebSocket.OPEN) return
        const inputData = event.inputBuffer.getChannelData(0)
        const pcm16 = downsampleTo16k(inputData, audioCtx.sampleRate)
        ws.send(pcm16.buffer)
      }

      source.connect(processor)
      processor.connect(audioCtx.destination)
      setIsRecording(true)
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'session') {
          setSessionId(msg.session_id)
        } else if (msg.type === 'transcript') {
          if (msg.is_partial) {
            setPartialTranscript(msg.text || '')
          } else {
            const full = msg.full_transcript || ''
            finalTranscriptRef.current = full
            setFinalTranscript(full)
            setPartialTranscript('')
          }
        } else if (msg.type === 'final_transcript') {
          const full = msg.transcript || finalTranscriptRef.current
          finalTranscriptRef.current = full
          setFinalTranscript(full)
          setPartialTranscript('')
        } else if (msg.type === 'error') {
          setError(msg.message || 'Voice transcription error')
          setIsRecording(false)
          cleanupAudio()
        }
      } catch {
        // ignore non-JSON frames
      }
    }

    ws.onerror = () => {
      setError('WebSocket connection to voice server failed.')
      setIsRecording(false)
      cleanupAudio()
    }

    ws.onclose = () => {
      setIsRecording(false)
      cleanupAudio()
    }
  }

  const stopAndSubmit = async () => {
    setIsRecording(false)
    cleanupAudio()
    setIsSubmitting(true)
    setError(null)

    const ws = wsRef.current
    if (ws && ws.readyState === WebSocket.OPEN) {
      await new Promise<void>((resolve) => {
        const timeout = setTimeout(() => {
          ws.close()
          resolve()
        }, 2500)

        const prevOnMessage = ws.onmessage
        ws.onmessage = (ev) => {
          if (prevOnMessage) prevOnMessage.call(ws, ev)
          try {
            const parsed = JSON.parse(ev.data)
            if (parsed.type === 'final_transcript') {
              clearTimeout(timeout)
              ws.close()
              resolve()
            }
          } catch {
            // ignore
          }
        }
        ws.send(JSON.stringify({ action: 'stop' }))
      })
    }

    const transcriptToSubmit = (finalTranscriptRef.current || partialTranscript).trim()
    if (!transcriptToSubmit) {
      setIsSubmitting(false)
      setError('No speech was transcribed. Please speak your medicine order clearly and try again.')
      return
    }

    try {
      const result = await submitVoiceOrder({
        session_id: sessionId,
        transcript: transcriptToSubmit,
        customer_name: customerName.trim() || undefined,
        customer_email: customerEmail.trim() || undefined,
        customer_phone: customerPhone.trim() || undefined,
      })
      setDraftResult(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process voice order')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Volume2 className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-900">
                Harish Medical · Live Voice Order
              </h1>
              <p className="text-xs text-slate-500">
                Speak your medicines naturally — pharmacist verifies before booking
              </p>
            </div>
          </div>

          <Link href="/admin-portal">
            <Button variant="outline" size="sm">
              <ClipboardList className="h-3.5 w-3.5" />
              Shopkeeper Admin
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Customer Details (Optional)</CardTitle>
            <CardDescription>
              Provide your email to receive the pharmacist-approved bill with 1-click booking.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">Name / Clinic</Label>
              <Input
                id="cust-name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Ramesh Gupta"
                disabled={isRecording || isSubmitting}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cust-email">Email</Label>
              <Input
                id="cust-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={isRecording || isSubmitting}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cust-phone">Phone</Label>
              <Input
                id="cust-phone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                disabled={isRecording || isSubmitting}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>2. Real-Time Voice Order</CardTitle>
              <CardDescription className="mt-1">
                Try saying: &ldquo;Two strips of Dolo 650, one Allegra 120, and three Pan 40&rdquo;
              </CardDescription>
            </div>
            {sessionId && <Badge variant="outline">{sessionId}</Badge>}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {!isRecording ? (
                <Button
                  size="lg"
                  onClick={startVoiceOrder}
                  disabled={isSubmitting}
                >
                  <Mic className="h-4 w-4" />
                  Start Voice Order
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="destructive"
                  onClick={stopAndSubmit}
                >
                  <Square className="h-4 w-4" />
                  Stop &amp; Submit
                </Button>
              )}

              {isRecording && (
                <span className="inline-flex items-center gap-2 text-xs font-medium text-teal-700">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-teal-600" />
                  Streaming 16 kHz PCM to Amazon Transcribe (en-IN)...
                </span>
              )}

              {isSubmitting && (
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Extracting medicines &amp; matching catalog...
                </span>
              )}
            </div>

            <div className="min-h-28 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
              {finalTranscript || partialTranscript ? (
                <>
                  <span>{finalTranscript}</span>
                  {partialTranscript && (
                    <span className="ml-1 italic text-slate-400">{partialTranscript}</span>
                  )}
                </>
              ) : (
                <span className="text-slate-400">
                  Live transcript will appear here as you speak...
                </span>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {draftResult && (
          <Card className="border-teal-200">
            <CardHeader className="border-b border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-teal-700" />
                  <CardTitle>
                    Draft Bill Created ·{' '}
                    <span className="font-mono">{draftResult.order.order_id}</span>
                  </CardTitle>
                </div>
                <StatusBadge status={draftResult.order.status} />
              </div>
              <CardDescription>
                Submitted for pharmacist verification. Extracted via {draftResult.extracted_provider}.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 text-xs text-slate-500">
                    <tr>
                      <th className="py-2">Medicine</th>
                      <th className="py-2 text-center">Qty</th>
                      <th className="py-2 text-center">Live Stock</th>
                      <th className="py-2 text-right">Unit Price</th>
                      <th className="py-2 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {draftResult.order.items.map((item) => (
                      <tr key={item.medicine_id}>
                        <td className="py-2.5 font-medium text-slate-900">{item.name}</td>
                        <td className="py-2.5 text-center">{item.requested_qty}</td>
                        <td className="py-2.5 text-center text-slate-600">{item.stock_qty}</td>
                        <td className="py-2.5 text-right">{formatINR(item.unit_price)}</td>
                        <td className="py-2.5 text-right font-semibold">
                          {formatINR(item.line_total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-slate-200">
                    <tr>
                      <td colSpan={4} className="py-3 text-right font-semibold text-slate-900">
                        Estimated Total Bill
                      </td>
                      <td className="py-3 text-right text-base font-bold text-teal-800">
                        {formatINR(draftResult.order.total_bill)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {draftResult.unmatched_items.length > 0 && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <strong>Unmatched spoken items:</strong>{' '}
                  {draftResult.unmatched_items
                    .map((u) => `${u.spoken_name} (qty ${u.quantity})`)
                    .join(', ')}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
