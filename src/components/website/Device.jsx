import macbook from "../../../assets/devices/macbook.webp";
import monitor from "../../../assets/devices/monitor.webp";
import iphone from "../../../assets/devices/iphone.webp";
import pixel from "../../../assets/devices/pixel.webp";

/** Real device frames. `screen` is where the glass sits, as % of the frame. */
const DEVICES = {
  macbook: { frame: macbook, w: 1800, h: 1086, screen: { left: "10.1%", top: "2.2%", width: "79.8%", height: "86%" }, radius: "1.6% / 2.4%" },
  monitor: { frame: monitor, w: 1800, h: 1384, screen: { left: "2.1%", top: "2.7%", width: "95.8%", height: "70.2%" }, radius: 0 },
  iphone: { frame: iphone, w: 720, h: 1492, screen: { left: "3.6%", top: "1.5%", width: "92.8%", height: "97%" }, radius: "14% / 6.6%" },
  pixel: { frame: pixel, w: 720, h: 1520, screen: { left: "4%", top: "1.8%", width: "91.4%", height: "96.5%" }, radius: "12.5% / 5.7%" },
};

/** Shows a screenshot (src) or live content (children) on a device's screen. */
export default function Device({ type, src, alt = "", eager = false, className = "", children }) {
  const d = DEVICES[type];
  return (
    <div className={className}>
      <div className="relative w-full" style={{ aspectRatio: `${d.w} / ${d.h}` }}>
        <div className="absolute overflow-hidden bg-white" style={{ ...d.screen, borderRadius: d.radius }}>
          {src ? <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} className="h-full w-full object-cover object-top" /> : children}
        </div>
        <img src={d.frame} alt="" aria-hidden="true" width={d.w} height={d.h} loading={eager ? "eager" : "lazy"} className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
