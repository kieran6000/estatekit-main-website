import { FaFacebook } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FiArrowUpRight, FiSearch } from "react-icons/fi";
import { usePhoneType } from "../../hooks/usePhoneType";
import { pageImage } from "../../lib/pageImages";
import Device from "./Device";
import StatusBar from "./StatusBar";

/* Google screens, drawn to match the real thing. The agents are samples. */

const G_FONT = { fontFamily: "Arimo, Arial, Helvetica, sans-serif" };

function Stars({ size = 13 }) {
  return (
    <span className="inline-flex" aria-hidden="true" style={{ color: "#fbbc04" }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.2-.6L12 2l2.8 6.600 7.2.6-5.400 4.800 1.600 7z" /></svg>
      ))}
    </span>
  );
}

function SearchBox({ children, small = false }) {
  return (
    <div className={`flex min-w-0 flex-1 items-center rounded-full border border-[#dfe1e5] bg-white px-4 shadow-[0_1px_6px_rgba(32,33,36,.18)] ${small ? "h-10" : "h-11"}`}>
      {small && <FcGoogle size={18} className="mr-2.5 flex-shrink-0" />}
      <span className={`min-w-0 flex-1 truncate text-[#202124] ${small ? "text-[14px]" : "text-base"}`}>{children}</span>
      <FiSearch size={18} color="#4285f4" className="ml-2 flex-shrink-0" />
    </div>
  );
}

/** One website in the results: its picture, name, address and blue title. */
function Result({ icon, name, url, title, children }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        {icon}
        <div className="min-w-0 leading-tight">
          <p className="text-sm text-[#202124]">{name}</p>
          <p className="truncate text-xs text-[#4d5156]">{url}</p>
        </div>
      </div>
      <p className="mt-2 text-xl leading-snug text-[#1a0dab]">{title}</p>
      {children}
    </div>
  );
}

function Results({ phone, ios }) {
  return (
    <div className="h-full overflow-hidden bg-white text-left" style={G_FONT}>
      {phone ? (
        <StatusBar ios={ios} className="text-black" />
      ) : (
        <>
          {/* Level with the camera notch, like a real Mac */}
          <div className="flex h-[22px] items-center gap-4 bg-[#1d1d1f] px-5 text-xs text-white"><b>Safari</b><span>File</span><span>Edit</span><span>View</span><span className="ml-auto">Wed 9:41</span></div>
          <div className="relative flex h-11 items-center gap-2 border-b border-[#dadce0] bg-[#f1f3f4] px-5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" /><span className="h-3 w-3 rounded-full bg-[#febc2e]" /><span className="h-3 w-3 rounded-full bg-[#28c840]" />
            <span className="absolute left-1/2 w-[42%] -translate-x-1/2 rounded-full bg-white py-1.5 text-center text-sm text-[#202124]">google.com</span>
          </div>
        </>
      )}
      <div className={`flex items-center ${phone ? "flex-col gap-3 px-4 pt-4" : "gap-8 px-9 pt-5"}`}>
        <img src={pageImage("google-logo")} alt="" className="h-[30px] flex-shrink-0" />
        <div className="flex w-full min-w-0 flex-1"><SearchBox>johan jansen estate agent</SearchBox></div>
      </div>
      <div className={`mt-3 flex overflow-hidden border-b border-[#ebebeb] text-sm text-[#5f6368] ${phone ? "gap-5 px-4" : "gap-7 pl-[11.1rem]"}`}>
        <span className="border-b-[3px] border-[#1a73e8] pb-2.5 font-medium text-[#1a73e8]">All</span>
        {["Images", "Maps", "News", "Videos"].map((t) => <span key={t} className="pb-2.5">{t}</span>)}
      </div>
      <div className={`grid ${phone ? "gap-6 px-4 py-5 [&>*:last-child]:order-first" : "grid-cols-[1fr_19.5rem] gap-8 px-9 py-5"}`}>
        <div className="space-y-7">
          <Result
            icon={<img src={pageImage("agent-johan")} alt="" className="h-9 w-9 rounded-full object-cover" loading="lazy" />}
            name="Johan Jansen"
            url="https://www.jansenandco.co.za"
            title="Johan Jansen | Estate Agent in Pretoria East"
          >
            <p className="mt-1 text-sm leading-[1.58] text-[#4d5156]">
              Sell your home with a local agent. 21 years of selling family homes in Faerie Glen, Garsfontein and Silver Lakes.
            </p>
            {!phone && (
              <div className="mt-4 grid max-w-lg grid-cols-2 gap-x-8 gap-y-3 border-l border-[#ebebeb] pl-4 text-base text-[#1a0dab]">
                {["Home evaluation", "Reviews", "Recent sales", "About Johan"].map((t) => <span key={t}>{t}</span>)}
              </div>
            )}
          </Result>
          <Result
            icon={<FaFacebook size={34} color="#0866ff" className="flex-shrink-0" />}
            name="Facebook"
            url="https://www.facebook.com › jansenandco"
            title="Jansen & Co | Pretoria East"
          />
        </div>
        <div className="self-start overflow-hidden rounded-xl border border-[#dadce0]">
          <div className="grid h-32 grid-cols-[1.6fr_1fr] gap-0.5">
            <img src={pageImage("home-brick")} alt="" className="h-full w-full object-cover" loading="lazy" />
            <img src={pageImage("agent-johan")} alt="" className="h-full w-full object-cover" loading="lazy" />
          </div>
          <div className="p-4">
            <p className="text-[22px] leading-tight text-[#202124]">Johan Jansen</p>
            <p className="mt-2 flex items-center gap-1.5 text-base text-[#202124]">4.9 <Stars size={15} /> <span className="text-[#1a0dab]">61 reviews</span></p>
            <p className="mt-1 text-sm text-[#5f6368]">Real estate agent in Pretoria</p>
            <div className="mt-4 flex gap-2 text-sm font-medium text-[#1a73e8]">
              {["Website", "Call", "Directions"].map((b) => <span key={b} className="rounded-full border border-[#dadce0] px-3 py-1.5">{b}</span>)}
            </div>
            <p className="mt-4 text-sm text-[#202124]"><span className="font-bold">Phone: </span>082 555 0142</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Someone searching for the agent by name. */
export function GoogleSearch() {
  const ios = usePhoneType() === "ios";
  return (
    <>
      <Device type="macbook" className="mx-auto hidden w-full max-w-5xl md:block">
        {/* Laid out once at 860px and scaled, so it looks the same at every size. */}
        <div className="h-full" style={{ containerType: "inline-size" }}>
          <div className="h-[561px] w-[860px] origin-top-left" style={{ transform: "scale(tan(atan2(100cqw, 860px)))" }}><Results /></div>
        </div>
      </Device>
      <Device type={ios ? "iphone" : "pixel"} className="mx-auto w-full max-w-[330px] md:hidden"><Results phone ios={ios} /></Device>
    </>
  );
}

const NEARBY = [
  { name: "Zanele Mbatha", rating: "4.9", reviews: 84, photo: "agent-zanele" },
  { name: "Ruimsig Homes", rating: "4.2", reviews: 19, photo: "home-brick" },
  { name: "West Rand Agents", rating: "4.0", reviews: 11 },
];

function MapStrip() {
  const pin = (x, y, s, fill) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0c-1-7-9-10-9-18a9 9 0 0 1 18 0c0 8-8 11-9 18z" fill={fill} stroke="#fff" strokeWidth="1.500" />;
  return (
    <svg viewBox="0 0 300 120" className="block w-full" aria-hidden="true">
      <rect width="300" height="120" fill="#e8eaed" /><path d="M0 78h92l22 42H0z" fill="#c4e7ca" /><path d="M214 0h86v44l-60 8z" fill="#c4e7ca" /><path d="M150 120c10-26 40-30 62-24s60 6 88-10v34z" fill="#a8d5f5" />
      <g stroke="#fff" fill="none"><path d="M-5 62 120 48l190 18" strokeWidth="9" /><path d="M96-5l26 130M200-5l-24 130" strokeWidth="6" /><path d="M0 24l100 6 100-14 100 12M40-5l12 130M262-5l-14 130" strokeWidth="3.500" /></g>
      {pin(66, 40, 0.75, "#ea4335")}{pin(228, 86, 0.75, "#ea4335")}{pin(150, 66, 1.35, "#ea4335")}<circle cx="150" cy="41.700" r="4.500" fill="#fff" />
    </svg>
  );
}

/** A profile that has grown: top of the map, more reviews, more people calling. */
export function GoogleGrowth() {
  const ios = usePhoneType() === "ios";
  const card = "rounded-2xl bg-white text-left shadow-[0_16px_44px_rgba(15,40,80,.2)] ring-1 ring-black/10";
  return (
    <div role="img" aria-label="An agent's Google profile at the top of the map, with 84 reviews and more people finding it every month" className="relative mx-auto w-full max-w-[520px]" style={G_FONT}>
      <Device type={ios ? "iphone" : "pixel"} className="mx-auto w-[290px] drop-shadow-2xl sm:mx-0 sm:w-[310px]">
        <div className="h-full bg-white text-left text-[#202124]">
          <StatusBar ios={ios} />
          <div className="flex px-3 pb-3 pt-2"><SearchBox small>estate agent in ruimsig</SearchBox></div>
          <MapStrip />
          <p className="px-4 pb-1 pt-3 text-[17px] font-bold">Estate agents near you</p>
          {NEARBY.map((n, i) => (
            <div key={n.name} className={`flex items-center gap-3 border-b border-[#ebebeb] px-4 py-3 ${i === 0 ? "bg-[#e8f0fe]" : ""}`}>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold">{n.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[13px] text-[#4d5156]">{n.rating} {i === 0 ? <Stars size={12} /> : <span style={{ color: "#fbbc04" }}>★</span>} ({n.reviews})</p>
                <p className="mt-0.5 text-[13px] text-[#4d5156]">Estate agent · <span className="text-[#188038]">Open</span></p>
              </div>
              {n.photo && <img src={pageImage(n.photo)} alt="" className="h-14 w-14 flex-shrink-0 rounded-lg object-cover" loading="lazy" />}
            </div>
          ))}
        </div>
      </Device>

      <div className={`${card} relative z-10 -mt-52 w-full p-5 sm:absolute sm:right-0 sm:top-12 sm:mt-0 sm:w-[226px]`}>
        <p className="flex items-center gap-2 text-sm font-bold text-[#202124]"><FcGoogle size={20} /> Found on Google</p>
        <p className="mt-3 flex items-end gap-2 text-[32px] font-bold leading-none text-[#202124]">1,284 <span className="flex items-center text-base font-bold text-[#188038]"><FiArrowUpRight size={18} />3x</span></p>
        <p className="mt-1 text-sm text-[#5f6368]">people saw the profile this month</p>
        <svg viewBox="0 0 230 92" className="mt-3 w-full" aria-hidden="true">
          <g stroke="#e8eaed"><path d="M0 14h230M0 42h230M0 70h230" /></g>
          <path d="M4 64C30 62 36 58 48 58s26 2 44-6 28-4 44-14 26-8 44-18 30-10 46-14V70H4z" fill="#1a73e8" opacity=".12" />
          <path d="M4 64C30 62 36 58 48 58s26 2 44-6 28-4 44-14 26-8 44-18 30-10 46-14" fill="none" stroke="#1a73e8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="225" cy="6.500" r="5" fill="#1a73e8" stroke="#fff" strokeWidth="2" />
          <g fill="#5f6368" fontSize="11">{["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => <text key={m} x={2 + i * 41.500} y="88">{m}</text>)}</g>
        </svg>
      </div>

      <div className={`${card} relative z-10 mt-4 w-full p-5 sm:absolute sm:bottom-10 sm:right-0 sm:mt-0 sm:w-[300px]`}>
        <div className="flex items-center gap-3">
          <img src={pageImage("reviewer")} alt="" className="h-11 w-11 rounded-full object-cover" loading="lazy" />
          <div className="leading-tight"><p className="text-[15px] font-bold text-[#202124]">Priya Naidoo</p><p className="mt-0.5 text-[13px] text-[#5f6368]">3 reviews</p></div>
          <FcGoogle size={24} className="ml-auto" />
        </div>
        <p className="mt-3 flex items-center gap-2 text-[13px] text-[#5f6368]"><Stars size={16} /> 2 days ago</p>
        <p className="mt-2 text-[15px] leading-snug text-[#202124]">Zanele sold our home in three weeks. My sister is selling with her next.</p>
      </div>
    </div>
  );
}
