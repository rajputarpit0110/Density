import Button from "./Button";
import { internshipApplication } from "../config/site";

/**
 * "Apply for Instant Internship" CTA → opens the application form at /careers/apply,
 * or the external form while `internshipApplication.externalFormUrl` is set.
 * (`noteTone` is accepted for backwards compatibility and ignored.)
 */
// eslint-disable-next-line no-unused-vars
export default function ApplyButton({ children = "Apply for Instant Internship", variant = "primary", size = "lg", className = "", noteTone, ...rest }) {
  const ext = internshipApplication.externalFormUrl;
  const target = ext ? { href: ext, external: true } : { to: "/careers/apply" };
  return (
    <Button {...target} variant={variant} size={size} className={className} magnetic {...rest}>
      {children}
    </Button>
  );
}
