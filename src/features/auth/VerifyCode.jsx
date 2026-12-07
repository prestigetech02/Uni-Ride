import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui";
import { authApi } from "../../api/auth";
import { AuthHeading, AuthScreen, FormError, OtpInput, useCountdown } from "./AuthParts";

// Used twice: after sign up (purpose "signup") and for forgotten passwords (purpose "reset").
export default function VerifyCode() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, restart] = useCountdown(59);

  // Opening /verify directly (no email in the state) has nothing to verify, so go back to the start.
  if (!state?.email) return <Navigate to="/login" replace />;
  const { email, purpose } = state;
  const isReset = purpose === "reset";

  async function onVerify() {
    setError("");
    if (code.length < 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    if (isReset) {
      // The code is checked together with the new password on the next screen.
      navigate("/new-password", { state: { email, otp: code } });
      return;
    }
    setBusy(true);
    try {
      await authApi.verifyEmail({ email, otp: code });
      navigate("/success?type=account", { replace: true });
    } catch (err) {
      setError(err.status === 404 || err.status === 405 ? "Email verification is not available on this backend yet. You can log in with the account you just created." : err.message);
    } finally {
      setBusy(false);
    }
  }

  async function onResend() {
    setError("");
    setInfo("");
    try {
      await authApi.resendOtp({ email });
      setInfo("A new code has been sent.");
      restart();
    } catch (err) {
      setError(err.status === 404 || err.status === 405 ? "Resending codes is not available on this backend yet." : err.message);
    }
  }

  return (
    <AuthScreen>
      <AuthHeading
        className="mb-8 mt-[60px] [@media(max-height:800px)]:mt-4"
        title={isReset ? "Email Verification" : "Verification"}
        subtitle={
          isReset
            ? `A verification code has been sent to ${email}. Kindly input the code to reset your password.`
            : `A verification code has been sent to ${email}`
        }
      />
      <div className="flex flex-col gap-4">
        <OtpInput value={code} onChange={setCode} />
        <FormError message={error} />
        {info && <p role="status" className="text-center text-sm text-success">{info}</p>}
        <Button size="lg" block loading={busy} onClick={onVerify}>
          Verify
        </Button>
        <p className="text-center text-sm text-ink">
          Did not receive the otp?{" "}
          {seconds > 0 ? (
            <>
              <span className="font-medium text-primary">Resend</span> In {seconds}s
            </>
          ) : (
            <button type="button" onClick={onResend} className="font-medium text-primary underline">
              Resend
            </button>
          )}
        </p>
      </div>
    </AuthScreen>
  );
}
