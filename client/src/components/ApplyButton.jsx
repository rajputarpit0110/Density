import Button from "./Button";

/**
 * "Apply for Instant Internship" CTA → opens the application form at /careers/apply.
 * (`noteTone` is accepted for backwards compatibility and ignored.)
 */
// eslint-disable-next-line no-unused-vars
export default function ApplyButton({ children = "Apply for Instant Internship", variant = "primary", size = "lg", className = "", noteTone, ...rest }) {
  return (
    <Button to="/careers/apply" variant={variant} size={size} className={className} magnetic {...rest}>
      {children}
    </Button>
  );
}
