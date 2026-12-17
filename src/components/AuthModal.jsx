import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  AlertTriangle,
  Smartphone,
  Mail,
} from "lucide-react";

import "../styles/AuthModal.css";
import ProfileCreation from "./ProfileCreation.jsx";

// Temporary accounts for frontend testing
const existingAccounts = [
  "aanya@example.com",
  "existing@example.com",
];

const GoogleIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 48 48"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.87 46.98 24.55z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.78-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

const AppleIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M17.05 12.54c.03 3.12 2.74 4.16 2.77 4.17-.02.07-.43 1.48-1.42 2.94-.86 1.26-1.75 2.51-3.15 2.54-1.38.03-1.82-.82-3.4-.82-1.58 0-2.07.79-3.38.85-1.35.05-2.38-1.36-3.25-2.62C3.45 17.02 2.1 12.3 3.92 9.13c.9-1.57 2.51-2.57 4.25-2.6 1.33-.03 2.59.9 3.4.9.82 0 2.35-1.12 3.96-.96.67.03 2.55.27 3.76 2.04-.1.06-2.24 1.3-2.24 4.03zM14.48 4.77c.72-.87 1.2-2.08 1.07-3.27-1.04.04-2.3.69-3.04 1.56-.66.77-1.25 2-1.09 3.18 1.16.09 2.34-.59 3.06-1.47z" />
  </svg>
);

export default function AuthModal({
  onClose,
  onProfileComplete,
}) {
  // ========================================
  // STATE
  // ========================================

  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);
  const [message, setMessage] = useState("");

  const [otp, setOtp] = useState(Array(6).fill(""));
  const [resendSeconds, setResendSeconds] = useState(30);
  const [otpError, setOtpError] = useState("");
  const otpRefs = useRef([]);
  const dialogRef = useRef(null);

  // ========================================
  // SCREEN CONDITIONS
  // ========================================

  const isEmailStep = step === "email";
  const isMobileStep = step === "mobile";
  const isExistingAccount = step === "existing";
  const isNewAccount = step === "new";
  const isProfileStep = step === "profile";
  const isOtpStep = step === "otp";
  const isOtpValid = otp.every(digit => /^\d$/.test(digit));

  const isResetPasswordStep =
    step === "reset-password";

  const isCheckInboxStep =
    step === "check-inbox";

  const isRecoveryStep =
    isResetPasswordStep || isCheckInboxStep;

  const isInitialStep =
    isEmailStep || isMobileStep;

  // Figma background blur

  const overlayClass = isInitialStep
    ? "auth-overlay--light"
    : "auth-overlay--blurred";

  // ========================================
  // INPUT VALIDATION
  // ========================================

  const isEmailValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email.trim()
    );

  const isMobileValid =
    /^\d{10}$/.test(mobile);

  const isNewPasswordValid =
    password.length >= 8 &&
    /[a-zA-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^a-zA-Z0-9\s]/.test(password);

  const showWeakPasswordError =
    isNewAccount && password.length > 0 && !isNewPasswordValid;

  const isPasswordValid = isExistingAccount
    ? password.length > 0
    : isNewPasswordValid;

  // ========================================
  // BACKGROUND SCROLL AND FOCUS MANAGEMENT
  // ========================================

  useEffect(() => {
    const previousOverflow =
      document.body.style.overflow;

    const previousFocus =
      document.activeElement;

    document.body.style.overflow = "hidden";

    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow =
        previousOverflow;

      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      // Prevent closing during profile creation

      if (
        event.key === "Escape" &&
        !isProfileStep
      ) {
        onClose();
      }

      // Keep keyboard focus inside modal

      if (event.key === "Tab") {
        const elements = Array.from(
          dialogRef.current?.querySelectorAll(
            'button:not([disabled]), input:not([disabled]):not([type="hidden"]), a[href], select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
          ) || []
        ).filter(
          (element) =>
            element.getClientRects().length > 0 &&
            element.tabIndex >= 0
        );

        if (!elements.length) return;

        const first = elements[0];

        const last =
          elements[elements.length - 1];

        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement ===
              dialogRef.current)
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onClose, isProfileStep]);

  useEffect(() => {
    if (isProfileStep) {
      dialogRef.current?.focus();
      return;
    }

    const input =
      dialogRef.current?.querySelector("input");

    if (input) {
      input.focus();
    } else {
      dialogRef.current?.focus();
    }
  }, [step, isProfileStep]);

  // OTP verification — frontend demo only.
  useEffect(() => {
    if (!isOtpStep || resendSeconds <= 0) return;
    const timer = setTimeout(() => {
      setResendSeconds(seconds => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [isOtpStep, resendSeconds]);

  function handleOtpChange(index, value) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp(previous => previous.map((item, i) => i === index ? digit : item));
    setOtpError("");
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  }

  function handleOtpPaste(event, index) {
    event.preventDefault();
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!digits) return;
    const start = digits.length === 6 ? 0 : index;
    setOtp(previous => previous.map((item, i) =>
      i >= start && i < start + digits.length ? digits[i - start] : item
    ));
    setOtpError("");
    otpRefs.current[Math.min(start + digits.length, 5)]?.focus();
  }

  function handleOtpVerify(event) {
    event.preventDefault();
    if (!isOtpValid) return;
    // Never use a client-side fixed OTP for production authentication.
    if (otp.join("") !== "482916") {
      setOtpError("This code didn't match. Try again.");
      return;
    }
    setOtp(Array(6).fill(""));
    setOtpError("");
    setStep("profile");
  }

  function handleOtpResend() {
    if (resendSeconds > 0) return;
    setOtp(Array(6).fill(""));
    setOtpError("");
    setResendSeconds(30);
    otpRefs.current[0]?.focus();
  }

  // ========================================
  // EMAIL / MOBILE CONTINUE
  // ========================================

  function handleContinue(event) {
    event.preventDefault();
    setMessage("");

    if (isMobileStep) {
      if (!isMobileValid) return;

      setOtp(Array(6).fill(""));
      setOtpError("");
      setResendSeconds(30);
      setStep("otp");

      return;
    }

    if (!isEmailValid) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");

    const normalizedEmail =
      email.trim().toLowerCase();

    setEmail(normalizedEmail);
    setPassword("");
    setPasswordError("");
    setShowPassword(false);

    const accountExists =
      existingAccounts.includes(normalizedEmail);

    setStep(
      accountExists ? "existing" : "new"
    );
  }

  // ========================================
  // BACK / EDIT EMAIL
  // ========================================

  function handleBack() {
    setPassword("");
    setPasswordError("");
    setShowPassword(false);
    setMessage("");
    setStep("email");
  }

  // ========================================
  // SWITCH EMAIL / MOBILE
  // ========================================

  function handleToggleMethod() {
    setEmailError("");
    setMessage("");

    setStep(
      isMobileStep ? "email" : "mobile"
    );
  }

  // ========================================
  // LOGIN / CREATE ACCOUNT
  // ========================================

  function handlePasswordSubmit(event) {
    event.preventDefault();

    if (!isPasswordValid) return;

    setMessage("");

    // Existing account

    if (isExistingAccount) {
      // Demo only: replace with server-side authentication.
      if (password !== "Test@123") {
        setPasswordError("Incorrect password. Try again or reset it.");
        return;
      }
      setPasswordError("");
      setMessage("Demo login successful. Login API integration is pending.");

      return;
    }

    // New account

    if (isNewAccount) {
      setPassword("");
    setPasswordError("");
      setShowPassword(false);

      setStep("profile");
    }
  }

  // ========================================
  // SOCIAL LOGIN
  // ========================================

  function handleSocialLogin(provider) {
    setMessage(
      `${provider} authentication integration is pending.`
    );
  }

  // ========================================
  // FORGOT PASSWORD
  // ========================================

  function handleForgotPassword() {
    setPassword("");
    setPasswordError("");
    setShowPassword(false);
    setMessage("");

    setStep("reset-password");
  }

  // ========================================
  // SEND RESET LINK
  // ========================================

  function handleSendResetLink() {
    if (!isEmailValid) return;

    // Frontend simulation.
    // Connect backend reset API here later.

    setMessage("");
    setStep("check-inbox");
  }

  // ========================================
  // RESEND RESET LINK
  // ========================================

  function handleResendLink() {
    if (!isEmailValid) return;

    // Frontend simulation only.

    setMessage(
      "Demo: Reset link requested again. Email service is not connected."
    );
  }

  // ========================================
  // BACK TO LOGIN
  // ========================================

  function handleBackToLogin() {
    setPassword("");
    setPasswordError("");
    setShowPassword(false);
    setMessage("");

    setStep("existing");
  }

  // ========================================
  // PROFILE COMPLETION
  // ========================================

  function handleProfileContinue(profileData) {
    onProfileComplete?.(profileData);
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div
      className={`auth-overlay ${overlayClass}`}
      onClick={event => event.stopPropagation()}
    >
      <div
        ref={dialogRef}
        className={
          isProfileStep
            ? "auth-profile-wrapper"
            : `auth-card ${
                isInitialStep
                  ? ""
                  : isOtpStep ? "auth-otp-card" : "auth-password-card"
              }`
        }
        role="dialog"
        aria-modal="true"
        aria-labelledby={
          isProfileStep
            ? undefined
            : "auth-title"
        }
        aria-label={
          isProfileStep
            ? "Complete your profile"
            : undefined
        }
        tabIndex={-1}
      >
        {/* ===================================
            SCREEN 3a
            EMAIL / MOBILE ENTRY
        ==================================== */}

        {isInitialStep && (
          <>
            <section className="auth-section-a">
              <div
                className="auth-brand-mark"
                aria-hidden="true"
              />

              <div className="auth-heading-group">
                <h2 id="auth-title">
                  Welcome to Creators.app
                </h2>

                <p>
                  Please sign in or sign up below.
                </p>
              </div>

              <form
                className="auth-form"
                onSubmit={handleContinue}
                noValidate
              >
                <div className="auth-label-row">
                  <label htmlFor="auth-identifier">
                    {isMobileStep
                      ? "Mobile Number"
                      : "Email"}
                  </label>

                  <button
                    type="button"
                    className="auth-method-toggle"
                    onClick={handleToggleMethod}
                  >
                    {isMobileStep ? (
                      <>
                        <Mail size={16} />
                        Use Email
                      </>
                    ) : (
                      <>
                        <Smartphone size={16} />
                        Use Mobile Number
                      </>
                    )}
                  </button>
                </div>

                {isMobileStep ? (
                  <div className="auth-phone-field">
                    <span className="auth-country-code">
                      +91
                    </span>

                    <input
                      id="auth-identifier"
                      className="auth-input"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="Enter mobile number"
                      value={mobile}
                      maxLength={10}
                      onChange={(event) => {
                        setMobile(
                          event.target.value.replace(
                            /\D/g,
                            ""
                          )
                        );

                        setMessage("");
                      }}
                    />
                  </div>
                ) : (
                  <input
                    id="auth-identifier"
                    className={`auth-input ${emailError ? "auth-input-error" : ""}`}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? "auth-email-error" : undefined}
                    type="email"
                    placeholder="you@email.com"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setEmailError("");
                      setMessage("");
                    }}
                  />
                )}

                {isEmailStep && emailError && (
                  <p id="auth-email-error" className="auth-email-error" role="alert">
                    <AlertTriangle size={14} aria-hidden="true" />
                    <span>{emailError}</span>
                  </p>
                )}
                <button
                  type="submit"
                  className="auth-primary-button"
                  disabled={
                    isMobileStep
                      ? !isMobileValid
                      : !email.trim()
                  }
                >
                  {isMobileStep
                    ? "Continue with Mobile Number"
                    : "Continue with Email"}
                </button>
              </form>

              {message && (
                <p
                  className="auth-message"
                  role="status"
                >
                  {message}
                </p>
              )}
            </section>

            <div className="auth-divider" />

            <section className="auth-section-b">
              <button
                type="button"
                className="auth-social-button"
                onClick={() =>
                  handleSocialLogin("Google")
                }
              >
                <GoogleIcon />
                Sign in with Google
              </button>

              <button
                type="button"
                className="auth-social-button"
                onClick={() =>
                  handleSocialLogin("Apple")
                }
              >
                <AppleIcon />
                Sign in with Apple
              </button>
            </section>
          </>
        )}

        {/* ===================================
            SCREEN 3b - EXISTING ACCOUNT
            SCREEN 3c - NEW ACCOUNT
        ==================================== */}

        {(isExistingAccount || isNewAccount) && (
          <section className="auth-password-section">
            <button
              type="button"
              className="auth-back-button"
              onClick={handleBack}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="auth-email-preview">
              <span>{email}</span>

              <button
                type="button"
                className="auth-edit-button"
                onClick={handleBack}
              >
                Edit
              </button>
            </div>

            <div className="auth-password-heading">
              <h2 id="auth-title">
                {isExistingAccount
                  ? "Enter your password"
                  : "Create a password"}
              </h2>

              <p>
                {isExistingAccount
                  ? "Welcome back! Enter your password to continue."
                  : "You're creating a new Creators.app account."}
              </p>
            </div>

            <form
              className="auth-password-form"
              onSubmit={handlePasswordSubmit}
            >
              <div className="auth-password-field">
                <input
                  className={`auth-input ${showWeakPasswordError || passwordError ? "auth-input-error" : ""}`}
                  aria-invalid={showWeakPasswordError || Boolean(passwordError)}
                  aria-describedby={isNewAccount ? "auth-password-requirements" : passwordError ? "auth-incorrect-password" : undefined}
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder={
                    isExistingAccount
                      ? "Enter your password"
                      : "Create a password"
                  }
                  aria-label={
                    isExistingAccount
                      ? "Enter your password"
                      : "Create a password"
                  }
                  autoComplete={
                    isExistingAccount
                      ? "current-password"
                      : "new-password"
                  }
                  value={password}
                  onChange={(event) => {
                    setPassword(
                      event.target.value
                    );
                    setPasswordError("");
                    setMessage("");
                  }}
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {isExistingAccount && passwordError && (
                <p id="auth-incorrect-password" className="auth-password-hint auth-password-error" role="alert">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{passwordError}</span>
                </p>
              )}

              {isExistingAccount && (
                <button
                  type="button"
                  className="auth-forgot-password"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
              )}

              {isNewAccount && (
                <p
                  id="auth-password-requirements"
                  className={`auth-password-hint ${showWeakPasswordError ? "auth-password-error" : ""}`}
                  aria-live="polite"
                >
                  {showWeakPasswordError && <AlertTriangle size={14} aria-hidden="true" />}
                  <span>{showWeakPasswordError
                    ? "Password must be 8+ characters and include a letter, a number and a symbol."
                    : "Use 8+ characters with a mix of letters, numbers & symbols."}</span>
                </p>
              )}

              <button
                type="submit"
                className="auth-primary-button"
                disabled={!isPasswordValid}
              >
                {isExistingAccount
                  ? "Log In"
                  : "Create Account"}
              </button>

              {message && (
                <p
                  className="auth-message"
                  role="status"
                >
                  {message}
                </p>
              )}
            </form>
          </section>
        )}

        {/* ===================================
            SCREEN 3b-RECOVERY-1
            RESET YOUR PASSWORD
        ==================================== */}

        {isResetPasswordStep && (
          <section className="auth-password-section auth-recovery-section">
            <button
              type="button"
              className="auth-back-button"
              onClick={handleBackToLogin}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="auth-email-preview">
              <span>{email}</span>

              <button
                type="button"
                className="auth-edit-button"
                onClick={handleBack}
              >
                Edit
              </button>
            </div>

            <div className="auth-password-heading">
              <h2 id="auth-title">
                Reset your password
              </h2>

              <p>
                We'll send a reset link to the
                email above.
              </p>
            </div>

            <button
              type="button"
              className="auth-primary-button"
              onClick={handleSendResetLink}
              disabled={!isEmailValid}
            >
              Send Reset Link
            </button>
          </section>
        )}

        {/* ===================================
            SCREEN 3b-RECOVERY-2
            CHECK YOUR INBOX
        ==================================== */}

        {isCheckInboxStep && (
          <section className="auth-password-section auth-recovery-section">
            <button
              type="button"
              className="auth-back-button"
              onClick={handleForgotPassword}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="auth-email-preview">
              <span>{email}</span>

              <button
                type="button"
                className="auth-edit-button"
                onClick={handleBack}
              >
                Edit
              </button>
            </div>

            <div className="auth-password-heading">
              <h2 id="auth-title">
                Check your inbox
              </h2>

              <p>
                We've sent a password reset link
                to {email}.
              </p>
            </div>

            <button
              type="button"
              className="auth-primary-button"
              onClick={handleBackToLogin}
            >
              Back to Log In
            </button>

            <p className="auth-resend-row">
              Didn't get it?{" "}

              <button
                type="button"
                className="auth-resend-link"
                onClick={handleResendLink}
              >
                Resend link
              </button>
            </p>

            {message && (
              <p
                className="auth-message"
                role="status"
              >
                {message}
              </p>
            )}
          </section>
        )}

        {isOtpStep && (
          <section className="auth-otp-section">
            <button type="button" className="auth-back-button"
              aria-label="Back to mobile number"
              onClick={() => { setOtpError(""); setStep("mobile"); }}>
              <ArrowLeft size={16} />
            </button>
            <div className="auth-otp-heading">
              <h2 id="auth-title">Enter verification code</h2>
              <p>We sent a 6-digit code to +91 {mobile.slice(0, 5)} {mobile.slice(5)}.</p>
            </div>
            <form className="auth-otp-form" onSubmit={handleOtpVerify}>
              <div className="auth-otp-inputs">
                {otp.map((digit, index) => (
                  <input key={index} ref={element => { otpRefs.current[index] = element; }}
                    className="auth-otp-input" type="text" inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`Verification digit ${index + 1}`}
                    aria-invalid={Boolean(otpError)} aria-describedby={otpError ? "auth-incorrect-otp" : undefined} maxLength={1} value={digit}
                    onFocus={event => event.target.select()}
                    onChange={event => handleOtpChange(index, event.target.value)}
                    onPaste={event => handleOtpPaste(event, index)}
                    onKeyDown={event => {
                      if (event.key === "Backspace" && !digit && index > 0) {
                        event.preventDefault();
                        handleOtpChange(index - 1, "");
                        otpRefs.current[index - 1]?.focus();
                      }
                    }} />
                ))}
              </div>
              {otpError && <p id="auth-incorrect-otp" className="auth-otp-error" role="alert"><AlertTriangle size={14} aria-hidden="true" /><span>{otpError}</span></p>}
              <p className="auth-otp-resend">
                Didn't get a code? {resendSeconds > 0 ? (
                  <>Resend in 00:{String(resendSeconds).padStart(2, "0")}</>
                ) : (
                  <button type="button" onClick={handleOtpResend}>Resend code</button>
                )}
              </p>
              <button type="submit" className="auth-primary-button" disabled={!isOtpValid}>Verify</button>
            </form>
          </section>
        )}

        {/* ===================================
            SCREEN 3f
            PROFILE CREATION
        ==================================== */}

        {isProfileStep && (
          <ProfileCreation
            onContinue={handleProfileContinue}
          />
        )}
      </div>
    </div>
  );
}