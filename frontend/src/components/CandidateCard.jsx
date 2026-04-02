function CandidateCard({ cand, vote, account }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: "20px",
        borderRadius: "10px",
        width: "250px",
      }}
    >
      <h3>{cand.name}</h3>

      <p>Age: {cand.age}</p>

      <p>Party: {cand.party}</p>

      <p>{cand.bio}</p>

      <p>
        Votes: <b>{cand.voteCount}</b>
      </p>

      <button onClick={() => vote(cand.id)} disabled={!account}>
        Vote
      </button>

      {!account && <p style={{ color: "red" }}>Login to vote</p>}
    </div>
  );
}

export default CandidateCard;
