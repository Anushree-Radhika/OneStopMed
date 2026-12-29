"use client";

import {
  HeartIcon,
  LogOutIcon,
  PackageIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  UserRoundIcon,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

type AuthUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

type AuthMode = "login" | "signup";

type ApiError = {
  detail?: string;
  message?: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;
  return (
    typeof user.id === "number" &&
    typeof user.firstName === "string" &&
    typeof user.lastName === "string" &&
    typeof user.email === "string"
  );
}

function getApiError(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const error = value as ApiError;
  return error.detail ?? error.message;
}

const DropdownMenuAccountSettingsDropdown = () => {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authMessage, setAuthMessage] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("login");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${apiBaseUrl}/api/auth/me`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          return;
        }
        if (!response.ok) {
          throw new Error("Unable to check your sign-in status.");
        }

        const account: unknown = await response.json();
        if (!isAuthUser(account)) {
          throw new Error("The server returned an invalid account response.");
        }
        setUser(account);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setAuthMessage(
          error instanceof Error ? error.message : "Unable to check your sign-in status.",
        );
      })
      .finally(() => setCheckingSession(false));

    return () => controller.abort();
  }, []);

  const openDialog = (nextMode: AuthMode) => {
    setMode(nextMode);
    setPassword("");
    setFormError("");
    setDialogOpen(true);
  };

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");

    const requestBody =
      mode === "signup"
        ? { firstName, lastName, email, phone, password }
        : { email, password };

    try {
      const response = await fetch(`${apiBaseUrl}/${mode === "signup" ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(requestBody),
      });
      const body: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setFormError(getApiError(body) ?? "Unable to sign in. Please check your details and try again.");
        return;
      }
      if (!isAuthUser(body)) {
        setFormError("The server returned an invalid account response.");
        return;
      }

      setUser(body);
      setAuthMessage("");
      setDialogOpen(false);
      setPassword("");
      window.dispatchEvent(new Event("harish-auth-change"));
    } catch (error: unknown) {
      setFormError(
        error instanceof Error ? error.message : "Unable to reach the authentication server.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const logout = async () => {
    setAuthMessage("");
    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Unable to sign out. Please try again.");
      }

      setUser(null);
      window.dispatchEvent(new Event("harish-auth-change"));
      router.push("/");
    } catch (error: unknown) {
      setAuthMessage(error instanceof Error ? error.message : "Unable to sign out.");
    }
  };

  const displayName = user ? `${user.firstName} ${user.lastName}` : "";

  return (
    <>
      {authMessage && (
        <p className="sr-only" role="alert">
          {authMessage}
        </p>
      )}
      {checkingSession ? (
        <Button variant="outline" disabled aria-label="Checking sign-in status">
          <UserRoundIcon aria-hidden="true" />
        </Button>
      ) : user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <UserRoundIcon aria-hidden="true" />
              Profile
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <span className="block font-medium text-foreground text-sm">{displayName}</span>
                <span className="mt-1 block text-muted-foreground text-xs">{user.email}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push("/profile")}>
                <UserRoundIcon aria-hidden="true" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/orders")}>
                <PackageIcon aria-hidden="true" />
                Orders
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/cart")}>
                <ShoppingCartIcon aria-hidden="true" />
                Cart
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/wishlist")}>
                <HeartIcon aria-hidden="true" />
                Wishlist
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/admin-portal")}>
                <ShieldCheckIcon aria-hidden="true" />
                Admin Portal
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={logout}>
              <LogOutIcon aria-hidden="true" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => openDialog("login")}>
            Log in
          </Button>
          <Button onClick={() => openDialog("signup")}>Sign up</Button>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-xl">
          <DialogHeader>
            <DialogTitle>{mode === "signup" ? "Create your account" : "Welcome back"}</DialogTitle>
            <DialogDescription>
              {mode === "signup"
                ? "Sign up to manage your profile and orders."
                : "Log in to continue to your account."}
            </DialogDescription>
          </DialogHeader>

          <form className="grid gap-4" onSubmit={submitAuth}>
            {mode === "signup" && (
              <>
                <div className="grid gap-2">
                  <label htmlFor="signup-first-name">First name</label>
                  <Input
                    id="signup-first-name"
                    name="firstName"
                    autoComplete="given-name"
                    maxLength={100}
                    required
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <label htmlFor="signup-last-name">Last name</label>
                  <Input
                    id="signup-last-name"
                    name="lastName"
                    autoComplete="family-name"
                    maxLength={100}
                    required
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <label htmlFor="signup-phone">Phone number</label>
                  <Input
                    id="signup-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>
              </>
            )}
            <div className="grid gap-2">
              <label htmlFor={`${mode}-email`}>Email</label>
              <Input
                id={`${mode}-email`}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={320}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor={`${mode}-password`}>Password</label>
              <Input
                id={`${mode}-password`}
                name="password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                minLength={mode === "signup" ? 8 : undefined}
                maxLength={72}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {formError && (
              <p className="text-sm text-destructive" role="alert">
                {formError}
              </p>
            )}
            <Button type="submit" disabled={submitting}>
              {submitting ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            {mode === "signup" ? "Already have an account?" : "New to Harish and Co.?"}{" "}
            <button
              className="font-medium text-foreground underline underline-offset-4"
              type="button"
              onClick={() => {
                setMode(mode === "signup" ? "login" : "signup");
                setPassword("");
                setFormError("");
              }}
            >
              {mode === "signup" ? "Log in" : "Sign up"}
            </button>
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DropdownMenuAccountSettingsDropdown;
