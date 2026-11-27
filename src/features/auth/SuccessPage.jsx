import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Button } from "../../components/ui";
import { AuthScreen } from "./AuthParts";

const content = {
  account: { title: "Successful", text: "Your account has been created. Proceed to book shuttle service", cta: "Log In" },
  password: { title: "Password changed", text: "Your password was changed successfully. You can now log in with your new password", cta: "Log In" },
};

export default function SuccessPage() {
  const [params] = useSearchParams();
  const c = content[params.get("type")] || content.account;
  return (
    <AuthScreen>
      <div className="flex flex-col items-center gap-4 pt-10 text-center">
        <CheckCircle2 className="size-20 text-live" aria-hidden="true" />
        <h1 className="text-[32px] font-medium leading-[40px] text-ink">{c.title}</h1>
        <p className="max-w-xs text-base text-ink">{c.text}</p>
        <Link to="/login" className="w-full">
          <Button size="lg" block>
            {c.cta}
          </Button>
        </Link>
      </div>
    </AuthScreen>
  );
}
