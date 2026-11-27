import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "../../components/ui";
import { authApi } from "../../api/auth";
import { AuthHeading, AuthInput, AuthScreen, FormError } from "./AuthParts";

export default function NewPassword() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm();

  if (!state?.email || !state?.otp) return <Navigate to="/forgot-password" replace />;

  async function onSubmit({ password }) {
    setError("");
    try {
      await authApi.confirmPasswordReset({ email: state.email, otp: state.otp, new_password: password });
      navigate("/success?type=password", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthScreen>
      <AuthHeading title="New password" subtitle="Kindly enter your new password" className="mb-8 mt-[60px] [@media(max-height:800px)]:mt-4" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <AuthInput icon={Lock} label="New password" type="password" autoComplete="new-password" error={errors.password && "Use at least 8 characters."} {...register("password", { required: true, minLength: 8 })} />
        <AuthInput
          icon={Lock}
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirm && "The passwords don't match."}
          {...register("confirm", { required: true, validate: (v) => v === getValues("password") })}
        />
        <FormError message={error} />
        <Button type="submit" size="lg" block loading={isSubmitting}>
          Change password
        </Button>
      </form>
    </AuthScreen>
  );
}
