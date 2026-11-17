import ApplicationWidget from "../components/booking/ApplicationWidget";
import { useFunnelReporting } from "../hooks/useFunnelReporting";

export default function BookingPage() {
  const reporting = useFunnelReporting();

  return (
    <div className="min-h-screen" style={{ backgroundColor: "rgb(249, 250, 251)" }}>
      <ApplicationWidget
        title="Lock In Your Strategy Call"
        description={
          <>
            <p>
              45 minutes with our team. Pick a time below, and we'll map
              exactly what your first 7 days would look like in your market.
            </p>
            <p>⏰ Nothing works? <a href="https://wa.me/264858149056?text=Hi%2C%20none%20of%20the%20available%20times%20work%20for%20me%20%E2%80%94%20can%20we%20find%20another%20slot%3F" className="underline font-semibold">Message us on WhatsApp</a>.</p>
          </>
        }
        {...reporting}
      />
    </div>
  );
}
