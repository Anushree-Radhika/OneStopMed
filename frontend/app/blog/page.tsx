"use client"

import { useEffect, useState, type FormEvent } from "react"
import { AlertTriangle, Loader2, Send, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { API_BASE_URL } from "@/lib/api"

type AdvisoryResponse = {
  answer: string
  disclaimer: string
  provider?: string
}

export default function BlogPage() {
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [signedIn, setSignedIn] = useState(false)
  const [question, setQuestion] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<AdvisoryResponse | null>(null)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/auth/me`, { credentials: "include" })
      .then((res) => setSignedIn(res.ok))
      .catch(() => setSignedIn(false))
      .finally(() => setCheckingAuth(false))
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || loading) return
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`${API_BASE_URL}/api/advisory`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        setError(
          res.status === 401
            ? "Please sign in to use the health & medication advisory."
            : data?.detail || "Unable to fetch advisory right now."
        )
        return
      }
      setResult(data)
    } catch {
      setError("Network error while contacting the advisory service.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Health &amp; Medication Advisory
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Ask general questions about health concerns or medications.
        </p>
      </div>

      <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-semibold">Advisory Only — Not Medical Advice</p>
          <p className="mt-1 text-amber-900">
            Responses are generated for general informational purposes only and do not replace a licensed doctor or pharmacist. Always consult a healthcare professional before starting or changing any medication.
          </p>
        </div>
      </div>

      {checkingAuth ? (
        <Card>
          <CardContent className="flex items-center gap-2 py-8 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking sign-in status...
          </CardContent>
        </Card>
      ) : !signedIn ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-primary" />
              Sign in Required
            </CardTitle>
            <CardDescription>
              Please log in using the Log in button in the top navigation bar to ask health and medication advisory questions.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Ask an Advisory Question</CardTitle>
              <CardDescription>
                Examples: &ldquo;What is Paracetamol generally used for?&rdquo; or &ldquo;Tips for mild seasonal allergies&rdquo;
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Describe your general health or medication question..."
                  rows={3}
                  required
                  className="w-full rounded-lg border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <Button type="submit" disabled={loading || question.trim().length < 3}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Asking Gemini...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Get Advisory
                      </>
                    )}
                  </Button>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
              </form>
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader>
                <CardTitle>Advisory Guidance</CardTitle>
                <CardDescription>{result.disclaimer}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-line text-sm leading-relaxed">
                  {result.answer}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </section>
  )
}
