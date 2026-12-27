"use client";

import { useEffect, useState } from "react";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { base } from "viem/chains";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { useWriteAndOpen } from "~~/hooks/scaffold-eth/useWriteAndOpen";
import { notification } from "~~/utils/scaffold-eth";

const MAX_NOTE_LENGTH = 140;

const GuestbookApp = () => {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  const { openConnectModal } = useConnectModal();
  const { writeAndOpen } = useWriteAndOpen();

  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: entries } = useScaffoldReadContract({
    contractName: "Guestbook",
    functionName: "entries",
  });

  const { data: lastNote } = useScaffoldReadContract({
    contractName: "Guestbook",
    functionName: "lastNote",
    args: [address],
  });

  const { writeContractAsync, isMining } = useScaffoldWriteContract({
    contractName: "Guestbook",
  });

  const onWrongNetwork = isConnected && chainId !== base.id;
  const isBusy = isSubmitting || isMining;

  const handleSign = async () => {
    if (!note.trim()) {
      notification.error("Please enter a note before signing");
      return;
    }
    setIsSubmitting(true);
    try {
      await writeAndOpen(() =>
        writeContractAsync({
          functionName: "sign",
          args: [note],
        }),
      );
      const nextCount = typeof entries === "bigint" ? entries + 1n : undefined;
      notification.success(`Signed! Entry #${nextCount?.toString() ?? ""}`);
      setNote("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Transaction failed";
      notification.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center flex-col grow pt-10 bg-base-100 text-base-content">
      <div className="px-5 w-full max-w-2xl">
        <div className="text-center mb-10">
          <p className="font-mono text-sm uppercase tracking-widest text-base-content/60 mb-2">
            // onchain visitor log
          </p>
          <h1 className="font-mono text-4xl md:text-5xl font-bold mb-6">guestbook</h1>
          <div className="card bg-base-200 border border-base-300 shadow-xl">
            <div className="card-body items-center py-8">
              <div className="font-mono text-xs uppercase tracking-widest text-base-content/60">entries</div>
              <div className="font-mono text-6xl md:text-7xl font-bold tabular-nums">
                {entries !== undefined ? entries.toString() : "—"}
              </div>
            </div>
          </div>
        </div>

        <div className="card bg-base-200 border border-base-300 shadow-xl">
          <div className="card-body">
            <h2 className="card-title font-mono text-lg">sign the guestbook</h2>

            <div className="form-control w-full">
              <textarea
                className="textarea textarea-bordered font-mono w-full h-28 resize-none"
                placeholder="leave a note (max 140 chars)"
                maxLength={MAX_NOTE_LENGTH}
                value={note}
                onChange={e => setNote(e.target.value)}
                disabled={isBusy}
              />
              <label className="label">
                <span className="label-text-alt font-mono text-base-content/60">
                  {note.length}/{MAX_NOTE_LENGTH}
                </span>
              </label>
            </div>

            <div className="card-actions justify-end mt-2">
              {!isConnected ? (
                <button type="button" className="btn btn-primary w-full" onClick={() => openConnectModal?.()}>
                  Connect Wallet
                </button>
              ) : onWrongNetwork ? (
                <button
                  type="button"
                  className="btn btn-warning w-full"
                  onClick={() => switchChain({ chainId: base.id })}
                >
                  Switch to Base
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  onClick={handleSign}
                  disabled={isBusy || note.trim().length === 0}
                >
                  {isBusy ? (
                    <>
                      <span className="loading loading-spinner loading-sm" />
                      Signing...
                    </>
                  ) : (
                    "Sign the Guestbook"
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {isConnected && lastNote && typeof lastNote === "string" && lastNote.length > 0 && (
          <div className="card bg-base-200 border border-base-300 shadow-xl mt-6 mb-10">
            <div className="card-body">
              <div className="font-mono text-xs uppercase tracking-widest text-base-content/60">your last note</div>
              <p className="font-mono text-base break-words whitespace-pre-wrap">{lastNote}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Home = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="flex items-center flex-col grow pt-10 bg-base-100 text-base-content">
        <div className="px-5 w-full max-w-2xl text-center">
          <p className="font-mono text-sm uppercase tracking-widest text-base-content/60 mb-2">
            // onchain visitor log
          </p>
          <h1 className="font-mono text-4xl md:text-5xl font-bold mb-6">guestbook</h1>
        </div>
      </div>
    );
  }

  return <GuestbookApp />;
};

export default Home;
