import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import PageActivity from "./components/PageActivity";
import ScrollToTop from "./components/ScrollToTop";
import { useJsonLd } from "./hooks/useJsonLd";
import { clearRenderTime } from "./lib/renderClock";
import { ORGANIZATION_SCHEMA, WEBSITE_SCHEMA } from "./config/schema";
import Home from "./pages/Home";
import PitchVSL from "./pages/PitchVSL";
import ApplyVSL from "./pages/ApplyVSL";
import NotFound from "./pages/NotFound";
import Thanks from "./pages/Thanks";
import PitchRES from "./pages/PitchRES";
import Webinar from "./pages/Webinar";
import Training from "./pages/Training";
import TrainingThanks from "./pages/TrainingThanks";
import JuaniResults from "./pages/JuaniResults";
import SakhileResults from "./pages/SakhileResults";
import Results from "./pages/Results";
import Rebook from "./pages/Rebook";
import RebookLink from "./pages/RebookLink";
import Resources from "./pages/Resources";
import ResourceArticle from "./pages/ResourceArticle";
import AreaPage, { AreasIndex } from "./pages/Areas";
import Author from "./pages/Author";
import { AUTHOR } from "./config/schema";
import BookingPage from "./pages/BookingPage";
import Website from "./pages/Website";
import Grow from "./pages/Grow";
import GrowThanks from "./pages/GrowThanks";
import WebsiteBooking from "./pages/WebsiteBooking";

export default function App() {
  // Who EstateKit is, on every page, so a crawler landing anywhere can tie
  // the page to the business. The WebSite node names the site as an entity
  // and points at the same organisation as its publisher.
  useJsonLd(ORGANIZATION_SCHEMA, "ek-org-jsonld");
  useJsonLd(WEBSITE_SCHEMA, "ek-website-jsonld");

  // Runs after every page component has mounted, so anything that rendered
  // the build's date to match the static HTML has already moved on to today.
  useEffect(() => clearRenderTime(), []);

  return (
    <>
      {/* One view card per page, for every route. */}
      <PageActivity />
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/webinar" element={<Webinar />} />
        <Route path="/pitch-vsl" element={<PitchVSL />} />
        <Route path="/pitch/res" element={<PitchRES />} />
        <Route path="/pitch" element={<PitchVSL />} />
        <Route path="/apply-vsl" element={<ApplyVSL />} />
        <Route path="/apply" element={<ApplyVSL />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/results" element={<Results />} />
        <Route path="/website" element={<Website />} />
        <Route path="/grow" element={<Grow />} />
        <Route path="/grow/thanks" element={<GrowThanks />} />
        <Route path="/website/book" element={<WebsiteBooking />} />
        <Route path="/thank-you" element={<Thanks />} />
        <Route path="/rebook" element={<Rebook />} />
        <Route path="/rebook/link" element={<RebookLink />} />
        <Route path="/training" element={<Training />} />
        <Route path="/training-vsl" element={<Training />} />
        <Route path="/training/thank-you" element={<TrainingThanks />} />
        <Route path="/juani-results" element={<JuaniResults />} />
        <Route path="/sakhile-results" element={<SakhileResults />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/resources/:slug" element={<ResourceArticle />} />
        <Route path="/areas" element={<AreasIndex />} />
        <Route path="/areas/:area" element={<AreaPage />} />
        <Route path={AUTHOR.path} element={<Author />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
