"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field, Select, TextArea, TextInput } from "@/components/ui/field";
import { scheduleInterview, updateInterview, type InterviewDto } from "@/lib/api/applications";
import { errorText } from "@/lib/api/client";

type Mode = "IN_PERSON" | "PHONE" | "VIDEO";
type Status = "SCHEDULED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";

/** ISO time to the local value a datetime-local input needs. */
function toLocalInput(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

const PLACE: Record<Mode, string> = {
  IN_PERSON: "For example, Gate 2, Plot 412, North Works",
  PHONE: "The number you will call from",
  VIDEO: "https://",
};

/** Plans a new interview, or changes one when `interview` is given. */
export function InterviewDialog({
  applicationId,
  candidateName,
  interview,
  onClose,
}: {
  applicationId: string;
  candidateName: string;
  interview?: InterviewDto;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [scheduledAt, setScheduledAt] = useState(toLocalInput(interview?.scheduledAt));
  const [mode, setMode] = useState<Mode>((interview?.mode as Mode) ?? "IN_PERSON");
  const [location, setLocation] = useState(interview?.location ?? "");
  const [notes, setNotes] = useState(interview?.notes ?? "");
  const [status, setStatus] = useState<Status>((interview?.status as Status) ?? "SCHEDULED");
  const [feedback, setFeedback] = useState(interview?.feedback ?? "");

  const save = useMutation({
    mutationFn: () => {
      if (!scheduledAt) throw new Error("Choose a date and time.");
      const when = new Date(scheduledAt).toISOString();
      return interview
        ? updateInterview(applicationId, interview.id, {
            status,
            scheduledAt: when,
            mode,
            location: location.trim() || null,
            notes: notes.trim() || null,
            feedback: feedback.trim() || null,
          })
        : scheduleInterview(applicationId, {
            scheduledAt: when,
            mode,
            location: location.trim() || undefined,
            notes: notes.trim() || undefined,
          });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", "application", applicationId] });
      queryClient.invalidateQueries({ queryKey: ["org", "applications"] });
      toast.success(
        interview ? "Interview updated." : "Interview scheduled and candidate notified.",
      );
      onClose();
    },
    onError: (err) => toast.error(errorText(err, "Could not save the interview.")),
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader
          title={interview ? "Change interview" : "Plan an interview"}
          description={
            interview
              ? `${candidateName} gets an email if you change the time, place or status.`
              : `We email ${candidateName} as soon as you save.`
          }
        />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
          className="mt-6 space-y-5"
        >
          <Field label="Date & time" htmlFor="iv-datetime" required>
            <TextInput
              id="iv-datetime"
              type="datetime-local"
              required
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </Field>
          <Field label="Interview mode" htmlFor="iv-mode" required>
            <Select id="iv-mode" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="IN_PERSON">In person</option>
              <option value="PHONE">Phone call</option>
              <option value="VIDEO">Video call</option>
            </Select>
          </Field>
          <Field label="Location or meeting link" htmlFor="iv-location">
            <TextInput
              id="iv-location"
              placeholder={PLACE[mode]}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </Field>
          <Field
            label="Notes for the candidate"
            htmlFor="iv-notes"
            hint="What to bring, or who to ask for."
          >
            <TextArea
              id="iv-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
          {interview && (
            <>
              <Field label="Interview status" htmlFor="iv-status" required>
                <Select
                  id="iv-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Status)}
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Done</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="NO_SHOW">Candidate did not attend</option>
                </Select>
              </Field>
              <Field
                label="Your feedback"
                htmlFor="iv-feedback"
                hint="For your team and Vacenco."
              >
                <TextArea
                  id="iv-feedback"
                  rows={4}
                  maxLength={5000}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </Field>
            </>
          )}
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={save.isPending}>
              {interview ? "Save interview" : "Confirm schedule"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
