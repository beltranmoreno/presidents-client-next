"use client";

import React from "react";
import { motion } from "motion/react";
import PageShell, { fadeUp } from "@/components/ui/PageShell";
import { contactEmail, legalUpdated } from "@/utils/config";

// Shared layout for the Privacy Policy and Terms of Service.
export const Section = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="text-lg font-semibold text-fg">{title}</h2>
    {children}
  </section>
);

export const List = ({ children }) => <ul className="list-disc space-y-1.5 pl-5">{children}</ul>;

export const Contact = () =>
  contactEmail ? (
    <a href={`mailto:${contactEmail}`} className="font-medium text-primary-text hover:underline">
      {contactEmail}
    </a>
  ) : (
    <span className="font-medium text-fg">[contact email]</span>
  );

const LegalPage = ({ title, intro, children }) => (
  <PageShell width="max-w-2xl" title={title} subtitle={`Last updated ${legalUpdated}`}>
    <motion.article
      {...fadeUp(0.1)}
      className="space-y-8 rounded-2xl border border-border bg-surface p-6 text-[15px] leading-relaxed text-fg-muted sm:p-8"
    >
      {intro && <p className="text-fg">{intro}</p>}
      {children}
    </motion.article>
  </PageShell>
);

export default LegalPage;
