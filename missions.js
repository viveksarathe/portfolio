const simulations = {
  krikbuzz: {
    title: "Reconnect without losing a ball",
    steps: [
      ["Watch delivery", "The scoring transaction commits delivery 10, the updated score and an outbox event."],
      ["Disconnect", "The fan goes offline while deliveries 11 and 12 commit. Their last applied cursor remains 10."],
      ["Reconnect", "The socket requests events after 10, applies 11 and 12 in order and then resumes the live stream."],
    ],
  },
  cp: {
    title: "A last-second submission",
    steps: [
      ["Start match", "Both players receive the same versioned puzzle pack and deadline."],
      ["Submit answer", "The server locks the match row, checks the attempt ID and deadline, then grades and stores the answer."],
      ["Retry request", "The stored attempt is returned instead of scoring again. Final reads take the same lock for a consistent result."],
    ],
  },
  sahuji: {
    title: "The missing payment",
    steps: [
      [
        "Simulate ₹500 payment",
        "The customer closes checkout. Razorpay has captured ₹500, but the order is pending. Stock: 8.",
      ],
      [
        "Deliver webhook",
        "The server verifies the signed event and matches the stored order, amount and currency. The order is paid. Stock: 7.",
      ],
      [
        "Replay webhook",
        "The order was already confirmed. The server skips the second stock update. Stock: 7.",
      ],
    ],
  },
  trekking: {
    title: "The last seat",
    steps: [
      [
        "Send two bookings",
        "Two hikers request the final seat at the same time. The first transaction gets the write lock.",
      ],
      [
        "Confirm first hiker",
        "The first booking commits. Available seats: 0. The second request can now check capacity.",
      ],
      [
        "Check second hiker",
        "The second booking is declined. One seat, one confirmed hiker.",
      ],
    ],
  },
  devforge: {
    title: "Crash recovery",
    steps: [
      [
        "Start rotation",
        "Key v1 is active. The worker prepares v2. A revoked device stays blocked.",
      ],
      [
        "Crash before commit",
        "After restart, the stored key is still v1. The worker retries the rotation.",
      ],
      [
        "Crash after commit",
        "After restart, v2 is active. The revoked device is still blocked.",
      ],
    ],
  },
  orchestrator: {
    title: "Parallel agents",
    steps: [
      [
        "Read workflow",
        "A sample YAML workflow specifies two parallel reviewers and a final summarizer.",
      ],
      [
        "Run reviewers",
        "One agent checks clarity while another checks completeness. Each returns its own notes.",
      ],
      [
        "Merge results",
        "The controller passes both sets of notes to the summarizer and saves the context for another run.",
      ],
    ],
  },
};
export function mission(id, container) {
  const { title, steps } = simulations[id];
  let index = 0;
  container.innerHTML =
    "<small>INTERACTIVE WALKTHROUGH</small><strong>" +
    title +
    '</strong><p role="status"></p><button>' +
    steps[0][0] +
    "</button>";
  const button = container.querySelector("button");
  button.onclick = () => {
    container.querySelector("p").textContent = steps[index]?.[1] || "";
    index = (index + 1) % (steps.length + 1);
    button.textContent = steps[index]?.[0] || "Restart";
  };
}
