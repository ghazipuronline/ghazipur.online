"use client";

import { motion } from "framer-motion";
import { LoaderBody, useProgress } from "./Splash";

/** Shown by loading.tsx while a page fetches data. Fades in after 300 ms so quick pages never flash it. */
export default function RouteLoader() {
  const pct = useProgress(false);
  return (
    <motion.div className="grid min-h-[70vh] place-items-center px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.3 }} role="status" aria-label="Loading">
      <LoaderBody pct={pct} />
    </motion.div>
  );
}
