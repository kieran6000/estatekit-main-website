import ApplicationWidget from "../components/booking/ApplicationWidget";
import { useFunnelReporting } from "../hooks/useFunnelReporting";

export default function BookingPage() {
  const reporting = useFunnelReporting();

  return (
    <div className="min-h-screen" style={{ backgroundColor: "rgb(249, 250, 251)" }}>
      <ApplicationWidget
        title="Free Strategy Call With EstateKit"
        description={
          <>
            <p>
              A 45-minute call where we map the exact seller-attraction system
              to your suburbs, and tell you straight if it isn't a fit.
            </p>
            <p>
              <strong>If none of the times work for you:</strong>
            </p>
            <p>⏰ WhatsApp us and we'll find one that does: +264 85 287 8236</p>
          </>
        }
        {...reporting}
      />
    </div>
  );
}
