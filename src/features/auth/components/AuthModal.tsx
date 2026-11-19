import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Button, CheckIcon, CloseIcon, CodeBadgeIcon, EyeIcon, EyeOffIcon, GiftIcon, GoogleIcon, LockIcon, UserIcon } from "@/components/ui";
import { env } from "@/config/env";
import { ROUTES } from "@/constants";
import type { AppRoutePath } from "@/constants";
import { cn } from "@/utils";
import { useAuth } from "../hooks/useAuth";
import { REGISTER_AS } from "../types/auth.types";
import type { LoginPayload, RegisterPayload } from "../types/auth.types";
import { getPasswordStrength } from "../utils/passwordStrength";
import "./AuthModal.css";

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (err && typeof err === "object" && "message" in err && typeof err.message === "string") {
    return err.message;
  }
  return fallback;
}

export type AuthModalTab = "register" | "login";
type AuthMethod = "password" | "code";
type IdentifierMode = "phone" | "account";

export interface AuthModalProps {
  initialTab?: AuthModalTab;
  onClose: () => void;
  onSuccess?: (mode: AuthModalTab) => void;
  onNavigate?: (path: AppRoutePath) => void;
}

const STRENGTH_SEGMENTS = [1, 2, 3, 4] as const;
const COUNTRY_CODE = "+92";
const REQUIRED_PHONE_DIGITS = 10;

function PakistanFlagIcon() {
  return (
    <svg width="20" height="14" viewBox="0 0 24 16" aria-hidden="true" className="auth-modal-flag">
      <rect width="24" height="16" fill="#01411C" />
      <rect width="6" height="16" fill="#FFFFFF" />
      <circle cx="15" cy="8" r="4.2" fill="#FFFFFF" />
      <circle cx="16.2" cy="7.2" r="3.6" fill="#01411C" />
      <path d="M18.2 4.6l.45 1.25 1.3.05-1.02.82.36 1.26-1.09-.74-1.09.74.36-1.26-1.02-.82 1.3-.05z" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Centered login and registration modal displayed over a blurred backdrop.
 */
export function AuthModal({ initialTab = "login", onClose, onSuccess, onNavigate }: AuthModalProps) {
  const { register, login, demoLogin, isLoading, sessionNotice, clearSessionNotice } = useAuth();
  const [activeTab, setActiveTab] = useState<AuthModalTab>(initialTab);
  const [identifierMode, setIdentifierMode] = useState<IdentifierMode>("phone");
  const [authMethod, setAuthMethod] = useState<AuthMethod>("password");
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const trimmedAccount = account.trim();
  const isDigitsOnly = trimmedAccount.length > 0 && /^\d+$/.test(trimmedAccount);
  const showIdentifierOptions = isDigitsOnly;
  const isPhoneMode = isDigitsOnly && identifierMode === "phone";
  const showAuthModeSwitch = isPhoneMode;
  const effectiveAuthMethod: AuthMethod = showAuthModeSwitch ? authMethod : "password";
  const showPhoneLengthError = isPhoneMode && trimmedAccount.length !== REQUIRED_PHONE_DIGITS;
  const isRegister = activeTab === "register";
  const showAccountAtError = isRegister && !isPhoneMode && trimmedAccount.includes("@");
  const showConfirmPasswordField = isRegister && !isPhoneMode;

  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        clearSessionNotice();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, clearSessionNotice]);

  function handleTabChange(nextTab: AuthModalTab) {
    setActiveTab(nextTab);
    setError(null);
    setNotice(null);
  }

  function handleAccountChange(value: string) {
    setAccount(value);
    setError(null);
    setNotice(null);
  }

  function handleIdentifierModeChange(nextMode: IdentifierMode) {
    setIdentifierMode(nextMode);
    if (nextMode === "account") {
      setAuthMethod("password");
    }
    setError(null);
    setNotice(null);
  }

  function handleSendCode() {
    setError(null);
    if (!trimmedAccount) {
      setError("Please enter your phone number first.");
      return;
    }
    if (trimmedAccount.length !== REQUIRED_PHONE_DIGITS) {
      setError(`Area code ${COUNTRY_CODE} supports ${REQUIRED_PHONE_DIGITS}-digit phone numbers.`);
      return;
    }
    setNotice("Verification code sent (demo mode).");
  }

  function handleDemoLogin() {
    setError(null);
    setNotice(null);
    demoLogin();
    onSuccess?.(activeTab);
  }

  function handleQuickLogin(provider: string) {
    setError(null);
    const actionLabel = isRegister ? "binding registration" : "login";
    setNotice(`${provider} ${actionLabel} is coming soon.`);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!trimmedAccount) {
      setError("Please enter your phone number or account.");
      return;
    }

    if (showPhoneLengthError) {
      setError(`Area code ${COUNTRY_CODE} supports ${REQUIRED_PHONE_DIGITS}-digit phone numbers.`);
      return;
    }

    if (showAccountAtError) {
      setError('Account ID cannot contain "@". Please use an account ID instead of an email.');
      return;
    }

    if (effectiveAuthMethod === "code") {
      if (!code.trim()) {
        setError("Please enter your verification code.");
        return;
      }
    } else {
      if (!password.trim()) {
        setError(activeTab === "login" ? "Please enter your password." : "Please create a password.");
        return;
      }
      if (isRegister && password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (showConfirmPasswordField && password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    if (activeTab === "register" && !agreedTerms) {
      setError("Please agree to the User Agreement to continue.");
      return;
    }

    try {
      if (isRegister) {
        const payload: RegisterPayload = isPhoneMode
          ? {
              registerAs: REGISTER_AS.PHONE,
              countryCode: COUNTRY_CODE,
              phoneNumber: trimmedAccount,
              ...(effectiveAuthMethod === "code"
                ? { verificationCode: code.trim() }
                : { password }),
              agreedToTerms: agreedTerms,
            }
          : {
              registerAs: REGISTER_AS.ACCOUNT,
              accountId: trimmedAccount,
              password,
              agreedToTerms: agreedTerms,
            };

        await register(payload);
      } else {
        if (effectiveAuthMethod === "code") {
          setError("Code login is coming soon. Please use password login.");
          return;
        }

        const payload: LoginPayload = isPhoneMode
          ? {
              loginAs: REGISTER_AS.PHONE,
              countryCode: COUNTRY_CODE,
              phoneNumber: trimmedAccount,
              password,
            }
          : {
              loginAs: REGISTER_AS.ACCOUNT,
              accountId: trimmedAccount,
              password,
            };

        await login(payload);
      }
      onSuccess?.(activeTab);
    } catch (err) {
      setError(extractErrorMessage(err, isRegister ? "Registration failed." : "Authentication failed."));
    }
  }

  return (
    <div
      className="auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isRegister ? "Register" : "Login"}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="auth-modal-stack"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <div className="auth-modal-card">
          <div className="auth-modal-banner">
            <span className="auth-modal-logo-mark" aria-hidden="true">
              SR
            </span>
            <span className="auth-modal-brand">{env.appName}</span>
          </div>

          <div className="auth-modal-body">
            <div className="auth-modal-promo">
              <p>
                Free bonus for <span className="auth-modal-highlight">Rs 6,666</span>
              </p>
              <p>
                Invite 1 person And get a reward of <span className="auth-modal-highlight">Rs 5,000</span>
              </p>
            </div>

            <div className="auth-modal-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={isRegister} className={cn("auth-modal-tab", isRegister && "auth-modal-tab--active")} onClick={() => handleTabChange("register")}>
                <span>Register</span>
                {!isRegister ? (
                  <span className="auth-modal-badge">
                    <GiftIcon width={10} height={10} />
                    10-666
                  </span>
                ) : null}
              </button>

              <button type="button" role="tab" aria-selected={!isRegister} className={cn("auth-modal-tab", !isRegister && "auth-modal-tab--active")} onClick={() => handleTabChange("login")}>
                <span>Login</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <p className="auth-modal-support-label">{isRegister ? "Support Phone number/Account Register" : "Support Phone number/Account Login"}</p>

              <div className={cn("auth-modal-field", (showPhoneLengthError || showAccountAtError) && "auth-modal-field--error")}>
                {isPhoneMode ? (
                  <span className="auth-modal-country-prefix" aria-label={`Country code ${COUNTRY_CODE}`}>
                    <PakistanFlagIcon />
                    <span>{COUNTRY_CODE}</span>
                  </span>
                ) : (
                  <span className="auth-modal-field-icon">
                    <UserIcon width={18} height={18} />
                  </span>
                )}
                <span className="auth-modal-required" aria-hidden="true">
                  *
                </span>
                <input
                  type="text"
                  className="auth-modal-input"
                  autoComplete={isPhoneMode ? "tel-national" : "username"}
                  placeholder="Please enter Phone number/Account"
                  aria-label="Phone number or account"
                  value={account}
                  onChange={(event) => handleAccountChange(event.target.value)}
                  required
                />
                {account ? (
                  <button
                    type="button"
                    className="auth-modal-clear-btn"
                    aria-label="Clear phone number or account"
                    onClick={() => handleAccountChange("")}
                  >
                    <CloseIcon width={11} height={11} />
                  </button>
                ) : null}
              </div>

              {showPhoneLengthError ? (
                <p className="auth-modal-inline-error" role="alert">
                  <span className="auth-modal-inline-dot" aria-hidden="true" />
                  <span>
                    Area code {COUNTRY_CODE} supports {REQUIRED_PHONE_DIGITS}-digit phone numbers
                  </span>
                </p>
              ) : null}

              {showAccountAtError ? (
                <p className="auth-modal-inline-error" role="alert">
                  <span className="auth-modal-inline-dot" aria-hidden="true" />
                  <span>Account ID cannot contain &ldquo;@&rdquo;. Please use an account ID instead of an email.</span>
                </p>
              ) : null}

              {showIdentifierOptions ? (
                <div className="auth-modal-id-row" role="radiogroup" aria-label="Treat input as">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={identifierMode === "phone"}
                    className={cn("auth-modal-id-option", identifierMode === "phone" && "auth-modal-id-option--active")}
                    onClick={() => handleIdentifierModeChange("phone")}
                  >
                    <span className={cn("auth-modal-checkbox auth-modal-id-checkbox", identifierMode === "phone" && "auth-modal-checkbox--checked")} aria-hidden="true">
                      {identifierMode === "phone" ? <CheckIcon width={12} height={12} /> : null}
                    </span>
                    <span>Set as mobile phone</span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={identifierMode === "account"}
                    className={cn("auth-modal-id-option", identifierMode === "account" && "auth-modal-id-option--active")}
                    onClick={() => handleIdentifierModeChange("account")}
                  >
                    <span className={cn("auth-modal-checkbox auth-modal-id-checkbox", identifierMode === "account" && "auth-modal-checkbox--checked")} aria-hidden="true">
                      {identifierMode === "account" ? <CheckIcon width={12} height={12} /> : null}
                    </span>
                    <span>Set as account</span>
                  </button>
                </div>
              ) : null}

              {showAuthModeSwitch ? (
                <div className="auth-modal-modes auth-modal-modes--nested">
                  <button
                    type="button"
                    className={cn("auth-modal-mode-btn", effectiveAuthMethod === "password" && "auth-modal-mode-btn--active")}
                    onClick={() => {
                      setAuthMethod("password");
                      setError(null);
                      setNotice(null);
                    }}
                  >
                    <LockIcon width={15} height={15} />
                    <span>{isRegister ? "Password registration" : "Password Login"}</span>
                  </button>

                  <button
                    type="button"
                    className={cn("auth-modal-mode-btn", effectiveAuthMethod === "code" && "auth-modal-mode-btn--active")}
                    onClick={() => {
                      setAuthMethod("code");
                      setError(null);
                      setNotice(null);
                    }}
                  >
                    <CodeBadgeIcon width={15} height={15} />
                    <span>{isRegister ? "Code register" : "Code login"}</span>
                  </button>
                </div>
              ) : null}

              {effectiveAuthMethod === "code" ? (
                <div className="auth-modal-field">
                  <span className="auth-modal-field-icon">
                    <CodeBadgeIcon width={18} height={18} />
                  </span>
                  <span className="auth-modal-required" aria-hidden="true">
                    *
                  </span>
                  <input type="text" inputMode="numeric" className="auth-modal-input" autoComplete="one-time-code" placeholder="Enter verification code" aria-label="Verification code" value={code} onChange={(event) => setCode(event.target.value)} required />
                  <button type="button" className="auth-modal-code-btn" onClick={handleSendCode}>
                    Send code
                  </button>
                </div>
              ) : (
                <>
                  <div className="auth-modal-field">
                    <span className="auth-modal-field-icon">
                      <LockIcon width={18} height={18} />
                    </span>
                    <span className="auth-modal-required" aria-hidden="true">
                      *
                    </span>
                    <input type={showPassword ? "text" : "password"} className="auth-modal-input" autoComplete={isRegister ? "new-password" : "current-password"} placeholder="Enter password" aria-label="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                    <button type="button" className="auth-modal-icon-btn" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((prev) => !prev)}>
                      {showPassword ? <EyeIcon width={18} height={18} /> : <EyeOffIcon width={18} height={18} />}
                    </button>
                  </div>

                  {isRegister ? (
                    <div className="auth-modal-strength" aria-live="polite" aria-label={passwordStrength.label ? `Password strength: ${passwordStrength.label}` : "Password strength"}>
                      <span>Strength</span>
                      <span className="auth-modal-strength-bars">
                        {STRENGTH_SEGMENTS.map((segment) => (
                          <span key={segment} className={cn("auth-modal-strength-bar", passwordStrength.score >= segment && `auth-modal-strength-bar--${passwordStrength.score}`)} />
                        ))}
                      </span>
                      {passwordStrength.label ? <span className={cn("auth-modal-strength-label", `auth-modal-strength-label--${passwordStrength.score}`)}>{passwordStrength.label}</span> : null}
                    </div>
                  ) : null}

                  {showConfirmPasswordField ? (
                    <div className="auth-modal-field">
                      <span className="auth-modal-field-icon">
                        <LockIcon width={18} height={18} />
                      </span>
                      <span className="auth-modal-required" aria-hidden="true">
                        *
                      </span>
                      <input type={showConfirmPassword ? "text" : "password"} className="auth-modal-input" autoComplete="new-password" placeholder="Enter password again" aria-label="Confirm password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
                      <button type="button" className="auth-modal-icon-btn" aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword((prev) => !prev)}>
                        {showConfirmPassword ? <EyeIcon width={18} height={18} /> : <EyeOffIcon width={18} height={18} />}
                      </button>
                    </div>
                  ) : null}
                </>
              )}

              {isRegister ? (
                <button type="button" role="checkbox" aria-checked={agreedTerms} className="auth-modal-remember" onClick={() => setAgreedTerms((prev) => !prev)}>
                  <span className={cn("auth-modal-checkbox", agreedTerms && "auth-modal-checkbox--checked")} aria-hidden="true">
                    {agreedTerms ? <CheckIcon width={12} height={12} /> : null}
                  </span>
                  <span>
                    I am over 18 years old, I have read and agree to{" "}
                    <span
                      className="auth-modal-agreement-link"
                      onClick={(event) => {
                        event.stopPropagation();
                        setNotice("User Agreement details will be linked here.");
                      }}
                    >
                      &#12298;User Agreement&#12299;
                    </span>
                  </span>
                </button>
              ) : (
                <button type="button" role="checkbox" aria-checked={remember} className="auth-modal-remember" onClick={() => setRemember((prev) => !prev)}>
                  <span className={cn("auth-modal-checkbox", remember && "auth-modal-checkbox--checked")} aria-hidden="true">
                    {remember ? <CheckIcon width={12} height={12} /> : null}
                  </span>
                  <span>Remember account password</span>
                </button>
              )}

              {error ? (
                <p className="auth-modal-error" role="alert">
                  {error}
                </p>
              ) : sessionNotice ? (
                <p className="auth-modal-error" role="alert">
                  {sessionNotice}
                </p>
              ) : null}

              {notice ? (
                <p className="auth-modal-notice" role="status">
                  {notice}
                </p>
              ) : null}

              <span className="auth-modal-submit-wrap">
                {isRegister ? (
                  <span className="auth-modal-submit-badge">
                    <GiftIcon width={10} height={10} />
                    10-666
                  </span>
                ) : null}
                <Button type="submit" className="auth-modal-submit" disabled={isLoading}>
                  {isLoading ? "Please wait..." : isRegister ? "Register" : "Login"}
                </Button>
              </span>
            </form>

            <div className={cn("auth-modal-links", isRegister && "auth-modal-links--compact")}>
              <button
                type="button"
                className="auth-modal-link"
                onClick={() => {
                  onClose();
                  onNavigate?.(ROUTES.SUPPORT);
                }}
              >
                Customer Service
              </button>

              <button type="button" className="auth-modal-link" onClick={handleDemoLogin}>
                Demo
              </button>

              {!isRegister ? (
                <button type="button" className="auth-modal-link" onClick={() => setNotice("Password recovery is available via Customer Service.")}>
                  Forgot Password
                </button>
              ) : null}
            </div>

            <div className="auth-modal-divider">{isRegister ? "Binding registration" : "Quick login"}</div>

            <div className="auth-modal-quick-row">
              <span className="auth-modal-quick-item">
                <button type="button" className="auth-modal-quick-btn auth-modal-quick-btn--primary" aria-label="Quick ID login (coming soon)" onClick={() => handleQuickLogin("Quick ID")}>
                  ID
                </button>
                <span className="auth-modal-badge auth-modal-quick-badge">
                  <GiftIcon width={10} height={10} />
                  30-666
                </span>
              </span>

              <button type="button" className="auth-modal-quick-btn" aria-label="Google login (coming soon)" onClick={() => handleQuickLogin("Google")}>
                <GoogleIcon width={22} height={22} />
              </button>
            </div>
          </div>
        </div>

        <button type="button" className="auth-modal-close" aria-label="Close authentication modal" onClick={onClose}>
          <CloseIcon width={20} height={20} />
        </button>
      </div>
    </div>
  );
}
