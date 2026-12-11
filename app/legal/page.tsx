import type { Metadata } from "next";
import { business } from "../content";

export const metadata: Metadata = {
  title: "Privacy, Terms & Cookies | Fig & Olive Kitchen, Dartington",
  description: "Privacy policy, terms and conditions and cookie notice for Fig & Olive Kitchen at The Cider Press Centre, Dartington.",
};

const email = (
  <a href={`mailto:${business.email}`} className="text-ink underline underline-offset-4">
    {business.email}
  </a>
);

export default function Legal() {
  return (
    <div className="mx-auto max-w-3xl space-y-16 px-6 py-16 [&_h2]:font-display [&_h2]:text-3xl [&_h3]:mt-8 [&_h3]:font-semibold [&_p]:mt-3 [&_p]:text-muted">
      <p className="border border-dashed border-border p-4 text-sm">
        [PLACEHOLDER - LEGAL TEXT] A standard starting structure, not legal advice. Have it reviewed before launch.
        Last updated: [PLACEHOLDER - DATE].
      </p>

      <section id="privacy">
        <h2>Privacy policy</h2>
        <h3>Who we are</h3>
        <p>
          {business.name} is run by {business.owners} at {business.street}, {business.locality}, {business.postcode}.
          For anything about your data, email {email}.
        </p>
        <h3>What we collect</h3>
        <p>
          This website has no forms, accounts or analytics. If you email us, we keep your message and email address
          only to reply and deal with your request.
        </p>
        <h3>Third parties</h3>
        <p>
          If you choose to load the map, Google receives your IP address and may set cookies under its own privacy
          policy. Links to Instagram, Facebook, Google and Trustpilot take you to sites with their own policies.
        </p>
        <h3>Your rights</h3>
        <p>
          Under UK data protection law you can ask to see, correct or delete the personal data we hold about you. You
          can also complain to the Information Commissioner at ico.org.uk.
        </p>
      </section>

      <section id="terms">
        <h2>Terms &amp; conditions</h2>
        <h3>Using this website</h3>
        <p>
          This site gives general information about {business.name}. We try to keep it accurate but cannot guarantee
          it is always complete or up to date.
        </p>
        <h3>Menus, prices, hours and events</h3>
        <p>
          Menus, prices, opening hours and event dates can change without notice. Please check with us before making
          a special trip.
        </p>
        <h3>Allergies</h3>
        <p>Allergen information is available for every item on request. Please tell us about any allergies before ordering.</p>
        <h3>Governing law</h3>
        <p>These terms are governed by the law of England and Wales.</p>
        <p>[PLACEHOLDER - TRADING ENTITY AND COMPANY DETAILS, IF APPLICABLE]</p>
      </section>

      <section id="cookies">
        <h2>Cookie notice</h2>
        <p>This website does not set any cookies of its own and does not use analytics or advertising trackers.</p>
        <p>
          The map on our home page only loads if you click &ldquo;Load map&rdquo;. Once loaded, Google may set
          cookies as described in its privacy policy.
        </p>
        <p>[PLACEHOLDER - UPDATE THIS NOTICE IF ANALYTICS, BOOKINGS OR SOCIAL EMBEDS ARE ADDED]</p>
        <p>Questions: {email}</p>
      </section>
    </div>
  );
}
