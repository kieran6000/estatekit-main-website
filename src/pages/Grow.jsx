import { useCallback, useState } from "react";
import logo from "../../assets/secondary.svg";
import VslPreview from "../components/website/VslFrame";
import WebsiteModal from "../components/website/WebsiteModal";
import WistiaPlayer from "../components/WistiaPlayer";
import { usePageMeta, SITE_URL } from "../hooks/usePageMeta";

/**
 * /grow: the short page for cold ad traffic to the website offer. One video,
 * one button, three clients, and no links out. The full page is /website.
 * Kept out of search so the two don't compete.
 *
 * Shadows use drop-shadow: index.css turns box-shadow off site-wide.
 *
 * Quotes are the clients' own words from each video. The videos are about our
 * seller ads, so every card says so.
 */
const CLIENTS = [
  { mediaId: "qgus1atule", name: "Juani M.", result: "11 listings from our seller ads", quote: "I've got about 11 listings, and then I've sold one of my listings that I only listed eight days prior." },
  { mediaId: "98bvd7qirv", name: "Nielen B.", result: "4 mandates from our seller ads", quote: "I got about four very good listings from the leads. Some of the other appointments I had with clients will result in future listings as well." },
  { mediaId: "5u31s8now8", name: "Sakhile K.", result: "3 sole mandates from our seller ads", quote: "My pipeline is no longer dry... Yesterday, I had about 30 leads. It's really working." },
];

function ClientCard({ client, className = "" }) {
  return (
    <figure className={`overflow-hidden rounded-2xl bg-white border border-slate-200 drop-shadow-[0_4px_12px_rgba(15,40,80,0.12)] ${className}`}>
      <WistiaPlayer mediaId={client.mediaId} />
      <figcaption className="p-5">
        <blockquote className="text-base font-semibold leading-relaxed">"{client.quote}"</blockquote>
        <p className="mt-3 font-bold text-brand">{client.result}</p>
        <p className="mt-1 font-bold">{client.name}</p>
      </figcaption>
    </figure>
  );
}

export default function Grow() {
  usePageMeta({
    title: "Get More Sellers With Your Own Website | EstateKit",
    description: "Websites for South African estate agents. Live in 7 days, from R299 a month.",
    path: "/grow",
    image: `${SITE_URL}/og-website.jpg`,
    noindex: true,
  });
  const [open, setOpen] = useState(false);
  const start = () => setOpen(true);
  const close = useCallback(() => setOpen(false), []);
  const [first, ...rest] = CLIENTS;

  return (
    <div className="min-h-screen bg-white font-[Montserrat,sans-serif] text-slate-900 antialiased">
      <main className="px-4 pt-7 text-center sm:px-6 sm:pt-10">
        <img src={logo} alt="EstateKit" className="mx-auto w-36 sm:w-40" />
        <h1 className="-mx-2 mt-5 max-w-[1140px] sm:mx-auto text-[27px] font-bold leading-[1.25] tracking-tight text-brand [text-wrap:balance] md:text-[34px] xl:text-[43px]">
          Get a Website That Turns Visitors Into Appointments and Past Clients Into Referrals for Just
          <span className="mt-2 block whitespace-nowrap text-[22px] font-extrabold italic text-black sm:text-[1em]">R599/mo, Live in 7 Days👇</span>
        </h1>

        <div className="mx-auto mt-7 max-w-3xl"><VslPreview onClick={start} /></div>
        <p className="mx-auto mt-7 max-w-4xl text-lg font-extrabold leading-snug [text-wrap:balance] sm:text-xl">
          <span className="underline underline-offset-4">Step 1:</span> Watch this quick video to see how we help estate agents grow
        </p>
        <button type="button" onClick={start} className="mt-5 w-full rounded-xl bg-brand px-6 py-6 text-xl font-extrabold text-white drop-shadow-[0_0_16px_rgba(0,134,255,0.55)] transition-colors hover:bg-blue-700 sm:w-auto sm:px-12 sm:text-[26px]">
          Click to See How It Works
        </button>

        <div className="mx-auto mt-16 max-w-4xl text-left sm:mt-20">
          <ClientCard client={first} className="mx-auto max-w-[672px]" />
          <div className="mt-8 grid items-start gap-8 sm:mt-16 md:grid-cols-2">
            {rest.map((c) => <ClientCard key={c.mediaId} client={c} />)}
          </div>
        </div>
      </main>
      <footer className="px-6 pb-12 pt-16 text-center text-sm text-slate-500 sm:pt-20">© Copyright EstateKit 2026 | All Rights Reserved</footer>

      <WebsiteModal open={open} onClose={close} />
    </div>
  );
}
