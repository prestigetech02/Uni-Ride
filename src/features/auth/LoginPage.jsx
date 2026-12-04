import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, GraduationCap, Lock, Mail, UserRound } from "lucide-react";
import { Button } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { HOME_BY_ROLE } from "../../lib/constants";
import { USE_SAMPLE } from "../../data/sample";
import { AuthHeading, AuthInput, AuthScreen, Checkbox, Divider, FormError } from "./AuthParts";

// One login screen, three looks from the Figma file: Student (matric number), Driver (driver ID), Admin (email).
// Spacing below is read from the Figma "Log In" frame: heading 80px under the logo, inputs 65px under the heading,
// 29px between inputs, 18px to the "Remember me" row, 27px to the button.
const variants = {
  student: { title: "Welcome back!", subtitle: "Log in to book your campus shuttle", idLabel: "Matriculation number", idIcon: GraduationCap, submit: "Log In", bus: true, allowedRoles: ["STUDENT"] },
  driver: { title: "Driver Login", subtitle: "Sign in to access your dashboard", idLabel: "Driver ID", idIcon: UserRound, submit: "Log In", bus: true, allowedRoles: ["DRIVER"] },
  admin: { title: "Admin Portal", subtitle: "Sign in to manage the campus shuttle system", idLabel: "Admin username", idIcon: Mail, submit: "Sign In", bus: false, allowedRoles: ["TRANSPORT_ADMIN", "MAIN_ADMIN"] },
};

export default function LoginPage({ variant = "student" }) {
  const v = variants[variant];
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { remember: true } });

  async function onSubmit({ identifier, password }) {
    setError("");
    // Demo build: no backend, so any details open the matching area.
    if (USE_SAMPLE) {
      navigate(HOME_BY_ROLE[v.allowedRoles[0]] || "/", { replace: true });
      return;
    }
    try {
      // The backend's only login field is "username" (TokenObtainPair). Matric
      // number, driver ID and admin username all go in it; an admin email works
      // only if the account's username is that email.
      const me = await login({ username: identifier.trim(), password });
      if (!v.allowedRoles.includes(me.role)) {
        navigate(HOME_BY_ROLE[me.role] || "/", { replace: true });
        return;
      }
      const from = location.state?.from?.pathname;
      navigate(from && from.startsWith(HOME_BY_ROLE[me.role]) ? from : HOME_BY_ROLE[me.role], { replace: true });
    } catch (err) {
      await logout();
      setError(err.status === 401 || err.status === 400 ? "Those details don't match. Check them and try again." : err.message);
    }
  }

  return (
    <AuthScreen bus={v.bus} logo={variant !== "admin"} logoTop={variant === "admin" ? 0 : 69}>
      <AuthHeading title={v.title} subtitle={v.subtitle} className={variant === "admin" ? "mt-[120px] [@media(max-height:800px)]:mt-10" : "mt-[80px] [@media(max-height:800px)]:mt-5"} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-[65px] [@media(max-height:800px)]:mt-6">
        <AuthInput
          icon={v.idIcon}
          label={v.idLabel}
          textOffset={69}
          type="text"
          autoComplete="username"
          error={errors.identifier && `Enter your ${v.idLabel.toLowerCase()}.`}
          {...register("identifier", { required: true })}
        />
        <AuthInput
          className="mt-[29px]"
          icon={Lock}
          label="Password"
          textOffset={69}
          type="password"
          autoComplete="current-password"
          error={errors.password && "Enter your password."}
          {...register("password", { required: true })}
        />
        <div className="mt-[18px] flex h-5 items-center justify-between px-[18px]">
          <Checkbox labelClass="text-placeholder" {...register("remember")}>
            Remember me
          </Checkbox>
          <Link to="/forgot-password" className="font-dm text-[14px] leading-5 tracking-[-0.28px] text-link">
            Forgot Password?
          </Link>
        </div>
        <FormError message={error} className="mt-3" />
        {USE_SAMPLE && (
          <p className="mt-3 text-center font-dm text-[12px] leading-4 text-ink-soft">
            Demo mode — any details will open the screens.
          </p>
        )}
        <Button type="submit" size="lg" block loading={isSubmitting} className="mt-[27px] gap-[23px]">
          {v.submit} <ArrowRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
        </Button>
      </form>

      <Divider className="mt-[18px]" />
      {variant === "student" && (
        <p className="mt-[19px] pb-5 text-center font-dm text-[14px] leading-5 tracking-[-0.28px] text-black">
          New to CFluxRide?{" "}
          <Link to="/signup" className="text-link underline">
            Create account
          </Link>
        </p>
      )}
      {variant === "driver" && (
        <Link to="/support" className="mt-[19px] flex h-[50px] w-full items-center justify-center rounded-[10px] border border-primary text-base font-semibold tracking-[0.15px] text-primary">
          Contact Support
        </Link>
      )}
    </AuthScreen>
  );
}
