import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Copy, Image, ArrowRight, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { deleteEvent } from "@/lib/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface EventCardProps {
  event: {
    _id: string;
    name: string;
    eventCode: string;
    status?: string;
    participants?: string[];
  };
  role: "owner" | "participant";
  onDeleted?: () => void;
}

export default function EventCard({ event, role, onDeleted }: EventCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(event.eventCode);
    toast({ title: "Copied!", description: `Event code ${event.eventCode} copied.` });
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEvent(event._id);
      toast({ title: "Event deleted successfully" });
      onDeleted?.();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Failed to delete event",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card-hover group flex flex-col justify-between p-6"
    >
      <div>
        <div className="mb-3 flex items-center justify-between">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
            role === "owner"
              ? "bg-primary/10 text-primary"
              : "bg-accent/10 text-accent"
          }`}>
            {role}
          </span>
          <span className={`h-2 w-2 rounded-full ${
            event.status === "ready" ? "bg-green-500" : "bg-yellow-500 animate-pulse"
          }`} />
        </div>

        <h3 className="font-display text-lg font-semibold">{event.name}</h3>

        <div className="mt-3 flex items-center gap-2">
          <code className="rounded-lg bg-secondary px-3 py-1 text-xs font-mono text-foreground">
            {event.eventCode}
          </code>
          <button onClick={copyCode} className="text-muted-foreground transition-colors hover:text-foreground">
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Image className="h-3 w-3" />
            {event.participants?.length || 0} participants
          </span>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          onClick={() => navigate(`/event/${event._id}`, { state: { event, role } })}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium text-foreground transition-all hover:bg-secondary group-hover:border-primary/30"
        >
          Enter Event
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>

        {role === "owner" && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                className="flex items-center justify-center rounded-xl border border-destructive/30 px-3 py-2.5 text-destructive transition-all hover:bg-destructive/10"
                disabled={deleting}
              >
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="glass-card border-border">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Event?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the event and all its photos. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </motion.div>
  );
}
