"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Star, X } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { usePlatform } from "@/context/PlatformContext";
import type { Assignment, AssignmentStatus, PaymentMethod } from "@/types";

const PAYMENT_METHODS: PaymentMethod[] = [
  "Credit Card",
  "Bank Transfer",
  "PayPal",
  "Stripe",
];

const inputClass =
  "w-full h-10 px-3.5 rounded-md border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors";

function assignmentStatusClasses(status: AssignmentStatus) {
  if (status === "Completed") return "bg-black text-white border-black";
  if (status === "Active") return "bg-[#fafafa] text-black border-[#e5e5e5]";
  return "bg-white text-[#737373] border-[#d4d4d4]";
}

export default function ClientAssignmentsPage() {
  const { currentUser, clients, users } = useRole();
  const {
    projects,
    assignments,
    payments,
    reviews,
    recordPayment,
    submitReview,
  } = usePlatform();

  const activeClientId =
    clients.find((c) => c.UserID === currentUser?.UserID)?.UserID ??
    clients[0]?.UserID ??
    0;

  // Payment modal state
  const [paymentTarget, setPaymentTarget] = useState<{
    assignment: Assignment;
    projectTitle: string;
    remaining: number;
  } | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Credit Card");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Review modal state
  const [reviewTarget, setReviewTarget] = useState<{
    assignment: Assignment;
    projectTitle: string;
    freelancerName: string;
  } | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);

  const clientAssignments = useMemo(() => {
    const clientProjectIds = new Set(
      projects
        .filter((p) => p.ClientID === activeClientId)
        .map((p) => p.ProjectID)
    );
    return assignments.filter((a) => clientProjectIds.has(a.ProjectID));
  }, [projects, assignments, activeClientId]);

  const openPaymentModal = (
    assignment: Assignment,
    projectTitle: string,
    remaining: number
  ) => {
    setPaymentTarget({ assignment, projectTitle, remaining });
    setPaymentAmount(String(remaining));
    setPaymentMethod("Credit Card");
    setPaymentError(null);
  };

  const handleConfirmPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!paymentTarget) return;

    const parsed = Number(paymentAmount);
    if (!paymentAmount.trim() || Number.isNaN(parsed) || parsed <= 0) {
      setPaymentError("Enter a valid positive payment amount.");
      return;
    }

    try {
      await recordPayment(
        paymentTarget.assignment.AssignmentID,
        parsed,
        paymentMethod
      );
      setPaymentTarget(null);
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Failed to record payment."
      );
    }
  };

  const openReviewModal = (
    assignment: Assignment,
    projectTitle: string,
    freelancerName: string
  ) => {
    setReviewTarget({ assignment, projectTitle, freelancerName });
    setRating(5);
    setComment("");
    setReviewError(null);
  };

  const handleConfirmReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;

    if (comment.trim().length < 10) {
      setReviewError("Please write a short review (at least 10 characters).");
      return;
    }

    try {
      await submitReview(
        reviewTarget.assignment.AssignmentID,
        activeClientId,
        rating,
        comment
      );
      setReviewTarget(null);
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : "Failed to submit review."
      );
    }
  };

  const parsedPreviewAmount = Number(paymentAmount);
  const validPreviewAmount =
    !Number.isNaN(parsedPreviewAmount) && parsedPreviewAmount > 0
      ? parsedPreviewAmount
      : 0;
  const previewFee = Math.round(validPreviewAmount * 0.1 * 100) / 100;
  const previewNet = Math.round((validPreviewAmount - previewFee) * 100) / 100;

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#e5e5e5]">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[28px] font-semibold leading-[1.2] tracking-[-0.01em] text-black">
            Assignments &amp; Payments
          </h1>
          <p className="mt-1.5 text-[15px] text-[#737373]">
            Track assigned engineers, record milestone payments, and submit reviews.
          </p>
        </div>

        <Link
          href="/client/projects"
          className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors shrink-0"
        >
          <span>My Projects</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {clientAssignments.length === 0 ? (
        <div className="rounded-lg border border-[#e5e5e5] bg-white p-10 text-center space-y-3">
          <p className="text-sm font-medium text-black">No active or completed assignments yet.</p>
          <p className="text-sm text-[#737373]">
            Accept a freelancer proposal from My Projects to start an assignment.
          </p>
          <div className="pt-2">
            <Link
              href="/client/projects"
              className="inline-flex items-center justify-center gap-2 h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors"
            >
              <span>View My Projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {clientAssignments.map((assignment) => {
            const project = projects.find(
              (p) => p.ProjectID === assignment.ProjectID
            );
            const freelancerUser = users.find(
              (u) => u.UserID === assignment.FreelancerID
            );
            const assignmentPayments = payments.filter(
              (p) => p.AssignmentID === assignment.AssignmentID
            );
            const totalPaid = assignmentPayments
              .filter((p) => p.PaymentStatus === "Completed")
              .reduce((sum, p) => sum + p.Amount, 0);
            const remaining = Math.max(0, assignment.AgreedAmount - totalPaid);

            const clientReview = reviews.find(
              (r) =>
                r.AssignmentID === assignment.AssignmentID &&
                r.ReviewerRole === "Client"
            );

            const projectTitle =
              project?.Title ?? `Project #${assignment.ProjectID}`;
            const freelancerName =
              freelancerUser?.FullName ?? `Freelancer #${assignment.FreelancerID}`;

            return (
              <article
                key={assignment.AssignmentID}
                className="rounded-lg border border-[#e5e5e5] bg-white overflow-hidden"
              >
                <div className="p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-black">
                          {projectTitle}
                        </h2>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${assignmentStatusClasses(
                            assignment.AssignmentStatus
                          )}`}
                        >
                          {assignment.AssignmentStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#525252]">
                        Assigned to{" "}
                        <span className="font-medium text-black">{freelancerName}</span>
                        {" · "}
                        <span className="font-mono text-xs text-[#737373]">
                          Started {assignment.StartDate}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {remaining > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            openPaymentModal(assignment, projectTitle, remaining)
                          }
                          className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
                        >
                          Record Payment
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-[#fafafa] text-[#a3a3a3] border border-[#e5e5e5] text-sm font-medium cursor-not-allowed"
                        >
                          Paid in Full
                        </button>
                      )}

                      {clientReview ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-[#fafafa] text-[#a3a3a3] border border-[#e5e5e5] text-sm font-medium cursor-not-allowed"
                        >
                          Reviewed ({clientReview.Rating}/5)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            openReviewModal(assignment, projectTitle, freelancerName)
                          }
                          className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
                        >
                          Leave Review
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#e5e5e5]">
                    <div className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-4 py-3">
                      <p className="text-xs text-[#737373]">Agreed Amount</p>
                      <p className="mt-1 font-mono text-base font-medium text-black">
                        ${assignment.AgreedAmount.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-4 py-3">
                      <p className="text-xs text-[#737373]">Total Paid</p>
                      <p className="mt-1 font-mono text-base font-medium text-black">
                        ${totalPaid.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-4 py-3">
                      <p className="text-xs text-[#737373]">Remaining Balance</p>
                      <p className="mt-1 font-mono text-base font-medium text-black">
                        ${remaining.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#e5e5e5] bg-[#fafafa] px-6 py-4 space-y-2.5">
                  <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
                    Payment History ({assignmentPayments.length})
                  </p>
                  {assignmentPayments.length === 0 ? (
                    <p className="text-xs text-[#737373]">
                      No payments recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#e5e5e5] rounded-lg border border-[#e5e5e5] bg-white overflow-hidden">
                      {assignmentPayments.map((payment) => (
                        <div
                          key={payment.PaymentID}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono text-[#525252]">
                              {payment.PaymentDate}
                            </span>
                            <span className="text-black font-medium">
                              {payment.PaymentMethod}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono text-black">
                              ${payment.Amount.toLocaleString()}
                            </span>
                            <span className="font-mono text-[#737373]">
                              Fee ${payment.PlatformFee.toLocaleString()}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full border border-[#e5e5e5] bg-[#fafafa] text-[#525252]">
                              {payment.PaymentStatus}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {paymentTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
        >
          <div className="w-full max-w-md rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e5e5e5]">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
                  Record Payment
                </p>
                <h2
                  id="payment-modal-title"
                  className="mt-1 text-lg font-semibold text-black"
                >
                  {paymentTarget.projectTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPaymentTarget(null)}
                aria-label="Close modal"
                className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-[#e5e5e5] bg-white text-[#525252] hover:text-black cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-4">
              <div>
                <label
                  htmlFor="payment-amount"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Amount (USD)
                </label>
                <input
                  id="payment-amount"
                  type="number"
                  min={1}
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => {
                    setPaymentAmount(e.target.value);
                    setPaymentError(null);
                  }}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label
                  htmlFor="payment-method"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Payment Method
                </label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className={inputClass}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#525252]">Payment Amount</span>
                  <span className="font-mono text-black">
                    ${validPreviewAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#525252]">Platform Fee (10%)</span>
                  <span className="font-mono text-[#525252]">
                    ${previewFee.toLocaleString()}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#e5e5e5] flex items-center justify-between font-medium">
                  <span className="text-black">Net to Freelancer</span>
                  <span className="font-mono text-black">
                    ${previewNet.toLocaleString()}
                  </span>
                </div>
              </div>

              {paymentError && (
                <p
                  role="alert"
                  className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
                >
                  {paymentError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentTarget(null)}
                  className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className="w-full max-w-md rounded-lg border border-[#e5e5e5] bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e5e5e5]">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
                  Leave Review
                </p>
                <h2
                  id="review-modal-title"
                  className="mt-1 text-lg font-semibold text-black"
                >
                  {reviewTarget.freelancerName}
                </h2>
                <p className="text-xs text-[#737373] mt-0.5">
                  {reviewTarget.projectTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                aria-label="Close modal"
                className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-[#e5e5e5] bg-white text-[#525252] hover:text-black cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReview} className="space-y-4">
              <div>
                <p className="block text-sm font-medium text-black mb-2">
                  Rating (1 to 5)
                </p>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = rating === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setRating(value)}
                        className={`inline-flex items-center justify-center gap-1 h-9 px-3.5 rounded-full font-mono text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? "bg-black text-white border border-black"
                            : "bg-[#fafafa] text-[#525252] border border-[#e5e5e5] hover:text-black"
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" />
                        <span>{value}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-sm font-medium text-black mb-1.5"
                >
                  Comment
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    setReviewError(null);
                  }}
                  placeholder="Share feedback on technical quality, communication, and delivery..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#d4d4d4] bg-white text-sm text-black placeholder:text-[#a3a3a3] focus:border-black transition-colors"
                />
              </div>

              {reviewError && (
                <p
                  role="alert"
                  className="text-xs text-black bg-[#fafafa] border border-[#d4d4d4] rounded-md px-3 py-2"
                >
                  {reviewError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-white text-black border border-[#d4d4d4] text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-black text-white text-sm font-medium hover:bg-[#171717] transition-colors cursor-pointer"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
