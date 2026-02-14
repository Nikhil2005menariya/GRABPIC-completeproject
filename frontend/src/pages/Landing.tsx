import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Camera, Search, Upload, Users, Sparkles, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";

const floatingImages = [
  { x: "10%", y: "20%", delay: 0, size: "w-20 h-14" },
  { x: "75%", y: "15%", delay: 0.5, size: "w-24 h-16" },
  { x: "85%", y: "55%", delay: 1, size: "w-16 h-12" },
  { x: "5%", y: "60%", delay: 1.5, size: "w-22 h-14" },
  { x: "60%", y: "75%", delay: 0.8, size: "w-18 h-12" },
  { x: "30%", y: "80%", delay: 1.2, size: "w-20 h-14" },
];

const steps = [
  { icon: Users, title: "Create an Event", desc: "Set up your event and share the code with participants." },
  { icon: Upload, title: "Upload Photos", desc: "Everyone uploads their photos to the shared event gallery." },
  { icon: Search, title: "Find Your Photos", desc: "Take a selfie and AI finds every photo you're in." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
          <div className="absolute right-1/4 bottom-1/4 h-[300px] w-[300px] rounded-full bg-accent/8 blur-[100px]" />
        </div>

        {/* Floating photo placeholders */}
        {floatingImages.map((img, i) => (
          <motion.div
            key={i}
            className={`absolute ${img.size} rounded-xl bg-secondary/40 backdrop-blur-sm border border-border/30`}
            style={{ left: img.x, top: img.y }}
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: img.delay }}
          />
        ))}

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-secondary/50 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              AI-Powered Photo Retrieval
            </div>

            <h1 className="font-display text-5xl font-bold leading-tight tracking-tight sm:text-7xl">
              Find Your Photos
              <br />
              <span className="gradient-text">with AI</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Upload event photos, take a selfie, and let AI instantly find every photo you're in. It's that simple.
            </p>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link
                to="/register"
                className="gradient-bg glow inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-border px-8 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
              >
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative py-32">
        <div className="mx-auto max-w-5xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="font-display text-3xl font-bold sm:text-4xl">How It Works</h2>
            <p className="mt-3 text-muted-foreground">Three simple steps to find your photos</p>
          </motion.div>

          <div className="mt-16 grid gap-6 sm:grid-cols-3">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card-hover p-8 text-center"
              >
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <step.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-muted-foreground">
            <Camera className="h-4 w-4 text-primary" />
            GRABPIC
          </div>
          <p className="text-xs text-muted-foreground">© 2026 GrabPic. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
