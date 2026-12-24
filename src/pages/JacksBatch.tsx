import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Gate from "@/components/jacks-batch/Gate";
import Hub from "@/components/jacks-batch/Hub";
import SurveyFlow from "@/components/jacks-batch/SurveyFlow";
import { fetchState, hideChirp, messageFor, token } from "@/lib/jacks-batch/api";
import "@/components/jacks-batch/jacks-batch.css";

export default function JacksBatch() {
  const queryClient = useQueryClient();
  const [auth, setAuth] = useState<string | null>(() => token.get());
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");

  const query = useQuery({
    queryKey: ["jacks-batch", auth],
    queryFn: () => fetchState(auth!),
    enabled: Boolean(auth),
    retry: (count, err) => err.message !== "signed-out" && count < 2,
    // A background refresh mid-survey would only disturb whoever is typing.
    refetchOnWindowFocus: !editing,
  });

  useEffect(() => {
    const title = document.title;
    document.title = "Jack's Batch";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => {
      document.title = title;
      robots.remove();
    };
  }, []);

  const signIn = (value: string | null) => {
    token.set(value);
    setAuth(value);
    setEditing(false);
    queryClient.removeQueries({ queryKey: ["jacks-batch"] });
  };

  const signedOut = query.error?.message === "signed-out";
  useEffect(() => {
    if (!signedOut) return;
    setNotice(messageFor(new Error("signed-out")));
    token.set(null);
    setAuth(null);
  }, [signedOut]);

  let body;
  if (!auth) {
    body = <Gate notice={notice} onSignedIn={(t) => { setNotice(""); signIn(t); }} />;
  } else if (query.data) {
    const state = query.data;
    body = editing || !state.me.survey ? (
      <SurveyFlow auth={auth} state={state}
        onStale={() => query.refetch()}
        onCancel={state.me.survey ? () => setEditing(false) : undefined}
        onDone={async () => {
          await query.refetch();
          setEditing(false);
          window.scrollTo(0, 0);
        }} />
    ) : (
      <Hub state={state} onEdit={() => setEditing(true)} 
        onHideChirp={async (from, hidden) => {
          await hideChirp(auth, from, hidden);
          await query.refetch();
        }}
        onSignOut={() => signIn(null)} />
    );
  } else if (query.isError && !signedOut) {
    body = (
      <main className="mx-auto grid min-h-dvh max-w-md content-center px-6">
        <h1 className="text-5xl">Couldn't load the page</h1>
        <p className="mt-3">{messageFor(query.error)}</p>
        <button type="button" className="jb-btn mt-6" onClick={() => query.refetch()}>Try again</button>
      </main>
    );
  } else {
    body = <p className="grid min-h-dvh place-items-center" role="status">Loading…</p>;
  }

  // ph-no-capture keeps names and answers out of PostHog.
  return <div className="jb ph-no-capture">{body}</div>;
}
