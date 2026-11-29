import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "../../components/ui";
import { authApi } from "../../api/auth";
import { AuthHeading, AuthInput, AuthScreen, FormError } from "./AuthParts";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit({ email }) {
    setError("");
    try {
      await authApi.requestPasswordReset({ email: email.trim() });
    } catch (err) {
      // This backend has no password-reset endpoint (404). Say so instead of
      // sending the person to a verification screen that cannot work.
      if (err.status === 404 || err.status === 405) {
        setError("Password reset is not available on this backend yet. Ask your transport admin to reset your password.");
        return;
      }
      // The backend should not reveal whether an email exists, so only real failures (network, server) stop the flow.
      if (err.status === 0 || err.status >= 500) {
        setError(err.message);
        return;
      }
    }
    navigate("/verify", { state: { email: email.trim(), purpose: "reset" } });
  }

  return (
    <AuthScreen>
      <AuthHeading title="Reset password" subtitle="Let’s verify it’s you. Kindly enter your email" className="mb-8 mt-[60px] [@media(max-height:800px)]:mt-4" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <AuthInput icon={Mail} label="Email" type="email" autoComplete="email" error={errors.email && "Enter a valid email address."} {...register("email", { required: true, pattern: /^\S+@\S+\.\S+$/ })} />
        <FormError message={error} />
        <Button type="submit" size="lg" block loading={isSubmitting}>
          Send code <ArrowRight className="size-5" />
        </Button>
      </form>
    </AuthScreen>
  );
}
