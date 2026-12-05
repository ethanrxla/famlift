// Server component: runs on the server, so it can read SUPPORT_CONTACT,
// which is NOT exposed to the browser bundle (no NEXT_PUBLIC_ prefix).
import { APP_NAME } from "@/lib/config";

const SUPPORT_CONTACT = process.env.SUPPORT_CONTACT || "help@example.org";

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        <strong>{APP_NAME}</strong> · Questions or a service to add? Contact{" "}
        <span className="footer-contact">{SUPPORT_CONTACT}</span>
      </p>
      <p className="footer-note">
        Demo data: all services listed are fictional.
      </p>
    </footer>
  );
}
