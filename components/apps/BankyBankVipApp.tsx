"use client";

import { Diamond } from "lucide-react";

export function BankyBankVipApp() {
  return (
    <div className="bank-vip-app">
      <div className="bank-heading">
        <div>
          <span className="app-eyebrow">MEMBERSHIP DESK</span>
          <h2>BankyBankVIP</h2>
        </div>
        <span className="account-tag">PENDING</span>
      </div>
      <div className="vip-status-card">
        <span className="vip-status-icon" aria-hidden="true">
          <Diamond size={22} strokeWidth={1.8} />
        </span>
        <strong>Complimentary review in progress</strong>
        <p>
          Your Everyday account has been flagged for a VIP file. The desk is
          still compiling it, so there is nothing to sign, spend, or upgrade
          yet.
        </p>
      </div>
      <div className="bank-footnote">Look all you like. The door is decorative.</div>
    </div>
  );
}
