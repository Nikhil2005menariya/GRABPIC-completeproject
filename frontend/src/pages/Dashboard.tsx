import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { getMyEvents, createEvent, joinEvent } from "@/lib/api";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Hash, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [events, setEvents] = useState<{ created: any[]; joined: any[] }>({ created: [], joined: [] });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "join" | null>(null);
  const [formValue, setFormValue] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchEvents = async () => {
    try {
      const { data } = await getMyEvents();
      setEvents({
        created: data.createdEvents || data.created || [],
        joined: data.joinedEvents || data.joined || [],
      });
    } catch {
      toast({ title: "Error", description: "Failed to load events", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleCreate = async () => {
    if (!formValue.trim()) return;
    setSubmitting(true);
    try {
      await createEvent({ name: formValue });
      toast({ title: "Event created!" });
      setModal(null);
      setFormValue("");
      fetchEvents();
    } catch (err: any) {
      toast({ title: "Error", description: err?.response?.data?.message || "Failed", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async () => {
    if (!formValue.trim()) return;
    setSubmitting(true);
    try {
      await joinEvent({ eventCode: formValue.toUpperCase() });
      toast({ title: "Joined event!" });
      setModal(null);
      setFormValue("");
      fetchEvents();
    } catch (err: any) {
      toast({ title: "Error", description: err?.response?.data?.message || "Failed", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 pt-24 pb-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              Hey, {user?.name} 👋
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Manage your events and photos</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => { setModal("join"); setFormValue(""); }}
              className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <Hash className="h-4 w-4" />
              Join Event
            </button>
            <button
              onClick={() => { setModal("create"); setFormValue(""); }}
              className="gradient-bg glow-sm flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-20 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {events.created.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Your Events</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {events.created.map((e) => <EventCard key={e._id} event={e} role="owner" onDeleted={fetchEvents} />)}
                </div>
              </section>
            )}
            {events.joined.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Joined Events</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {events.joined.map((e) => <EventCard key={e._id} event={e} role="participant" onDeleted={fetchEvents} />)}
                </div>
              </section>
            )}
            {events.created.length === 0 && events.joined.length === 0 && (
              <div className="mt-20 text-center">
                <p className="text-muted-foreground">No events yet. Create or join one to get started!</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm px-4"
            onClick={() => setModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card w-full max-w-sm p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-semibold">
                  {modal === "create" ? "Create Event" : "Join Event"}
                </h3>
                <button onClick={() => setModal(null)} className="text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                autoFocus
                value={formValue}
                onChange={(e) => setFormValue(e.target.value)}
                placeholder={modal === "create" ? "Event name" : "Event code"}
                className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30"
                onKeyDown={(e) => e.key === "Enter" && (modal === "create" ? handleCreate() : handleJoin())}
              />
              <button
                onClick={modal === "create" ? handleCreate : handleJoin}
                disabled={submitting || !formValue.trim()}
                className="gradient-bg glow-sm mt-4 w-full rounded-xl py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : modal === "create" ? "Create" : "Join"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
