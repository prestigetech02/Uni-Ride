import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, GraduationCap, Lock, Mail, UserRound } from "lucide-react";
import { Button } from "../../components/ui";
import { authApi } from "../../api/auth";
import { AuthHeading, AuthInput, AuthScreen, Checkbox, Divider, FormError } from "./AuthParts";

// Spacing is read from the Figma "Sign up" frame: left-aligned heading, 381px wide fields, 50px high.
// Gaps between fields: 16, 16, 18, 15, 19. Info box: 10px radius, 25% tint of #c3e0e0.
export default function SignUp() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    setError("");
    try {
      // TODO(swagger): confirm these field names. The backend login uses "username", so the matric number is sent as username for now.
      await authApi.register({
        username: values.matric.trim(),
        email: values.email.trim(),
        first_name: values.firstName.trim(),
        last_name: values.lastName.trim(),
        password: values.password,
        password_confirm: values.confirm,
      });
      navigate("/verify", { state: { email: values.email.trim(), purpose: "signup" } });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthScreen bus={false} logoTop={58} padX={25}>
      <AuthHeading title="Create your account" subtitle="Your campus ride starts here" align="left" className="mt-[11px]" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AuthInput icon={UserRound} label="First name" autoComplete="given-name" error={errors.firstName && "Enter your first name."} {...register("firstName", { required: true })} />
        <AuthInput className="mt-4" icon={UserRound} label="Last name" autoComplete="family-name" error={errors.lastName && "Enter your last name."} {...register("lastName", { required: true })} />
        <AuthInput
          className="mt-4"
          icon={Mail}
          label="Student email"
          type="email"
          autoComplete="email"
          error={errors.email && "Enter a valid email address."}
          {...register("email", { required: true, pattern: /^\S+@\S+\.\S+$/ })}
        />
        <AuthInput className="mt-[18px]" icon={GraduationCap} label="Matriculation number" textOffset={62} error={errors.matric && "Enter your matriculation number."} {...register("matric", { required: true })} />
        <AuthInput
          className="mt-[15px]"
          icon={Lock}
          label="Password"
          type="password"
          autoComplete="new-password"
          textOffset={63}
          error={errors.password && "Use at least 8 characters."}
          {...register("password", { required: true, minLength: 8 })}
        />
        <AuthInput
          className="mt-[19px]"
          icon={Lock}
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          textOffset={65}
          error={errors.confirm && "The passwords don't match."}
          {...register("confirm", { required: true, validate: (v) => v === getValues("password") })}
        />
        <div className="mt-[21px] px-[3px]">
          <Checkbox boxSize={20} labelClass="text-link" {...register("terms", { required: true })}>
            <span>
              i agree to the <span className="text-primary">Terms &amp; conditions</span>
            </span>
          </Checkbox>
          {errors.terms && <p className="mt-1 font-dm text-sm text-danger">You need to agree to continue.</p>}
        </div>
        <FormError message={error} className="mt-3" />
        <Button type="submit" size="lg" block loading={isSubmitting} className="mt-[19px] gap-[23px]">
          Create Account <ArrowRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
        </Button>
      </form>

      <Divider className="mt-[9px] px-[2px]" />
      <p className="mt-4 flex items-center justify-center gap-2 font-dm text-[14px] leading-5 tracking-[-0.28px] text-black">
        Already have an account?
        <Link to="/login" className="text-link underline">
          Log In
        </Link>
      </p>
      <div className="mt-[19px] flex gap-[15px] rounded-[10px] bg-[rgba(195,224,224,0.25)] px-[14px] py-[9px]">
        <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-[#c3e0e0]">
          <Mail className="size-4 text-primary" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <p className="font-dm text-[14px] leading-5 tracking-[-0.28px] text-primary">
          we’ll send a verification code to your email for account verification. Your account may also require approval before you can access the shuttle service.
        </p>
      </div>
    </AuthScreen>
  );
}
