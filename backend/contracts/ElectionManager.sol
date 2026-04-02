// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ElectionManager {

    address public owner;
    address public authority;

    constructor(address _authority){
        owner = msg.sender;
        authority = _authority;
    }

    modifier onlyOwner(){
        require(msg.sender == owner, "Not admin");
        _;
    }

    modifier onlyAuthority(){
        require(msg.sender == authority, "Not authority");
        _;
    }

    // =============================
    // EVENTS (quan trọng cho frontend)
    // =============================

    event ElectionCreated(uint id, string title);
    event ElectionApproved(uint id);

    event VoterRequested(uint electionId, address user);
    event VoterApproved(uint electionId, address user);

    event CandidateRequested(uint electionId, address user);
    event CandidateApproved(uint electionId, string name);

    event Voted(address voter, uint electionId, uint candidateId);

    // =============================
    // STRUCT
    // =============================

    struct Candidate {
        string name;
        string party;
        uint voteCount;
    }

    struct Election {
        string title;
        uint startTime;
        uint endTime;

        Candidate[] candidates;

        mapping(address => bool) voters;
        mapping(address => bool) voted;

        address[] voterList;
    }

    struct CandidateRequest {
        string name;
        string party;
        address candidateAddr;
    }

    // =============================
    // STORAGE
    // =============================

    Election[] private elections;

    // election must be approved before voting
    mapping(uint => bool) public approvedElection;

    // voter request
    mapping(uint => mapping(address => bool)) public pendingVoters;

    // candidate request
    mapping(uint => CandidateRequest[]) public candidateRequests;

    // =============================
    // CREATE ELECTION (ADMIN)
    // =============================

    function createElection(
        string memory _title,
        uint _start,
        uint _end,
        string[] memory _names,
        string[] memory _parties
    ) public onlyOwner {

        require(_end > _start, "Invalid time");
        require(_names.length == _parties.length, "Mismatch");
        require(_names.length > 0, "No candidates");

        Election storage e = elections.push();

        e.title = _title;
        e.startTime = _start;
        e.endTime = _end;

        for(uint i=0;i<_names.length;i++){
            e.candidates.push(
                Candidate(_names[i], _parties[i], 0)
            );
        }

        approvedElection[elections.length - 1] = false;

        emit ElectionCreated(elections.length - 1, _title);
    }

    // =============================
    // APPROVE ELECTION (AUTHORITY)
    // =============================

    function approveElection(uint id) public onlyAuthority {
        require(id < elections.length, "Not found");
        approvedElection[id] = true;

        emit ElectionApproved(id);
    }

    // =============================
    // REQUEST VOTER
    // =============================

    function requestVoter(uint electionId) public {

        require(electionId < elections.length, "Not found");

        pendingVoters[electionId][msg.sender] = true;

        emit VoterRequested(electionId, msg.sender);
    }

    // =============================
    // APPROVE VOTER
    // =============================

    function approveVoter(uint electionId, address user)
    public onlyAuthority {

        require(pendingVoters[electionId][user], "Not requested");

        elections[electionId].voters[user] = true;
        elections[electionId].voterList.push(user);

        pendingVoters[electionId][user] = false;

        emit VoterApproved(electionId, user);
    }

    // =============================
    // REQUEST CANDIDATE
    // =============================

    function requestCandidate(
        uint electionId,
        string memory name,
        string memory party
    ) public {

        require(electionId < elections.length, "Not found");

        candidateRequests[electionId].push(
            CandidateRequest(name, party, msg.sender)
        );

        emit CandidateRequested(electionId, msg.sender);
    }

    // =============================
    // APPROVE CANDIDATE
    // =============================

    function approveCandidate(uint electionId, uint requestId)
    public onlyAuthority {

        require(requestId < candidateRequests[electionId].length, "Invalid");

        CandidateRequest storage r = candidateRequests[electionId][requestId];

        elections[electionId].candidates.push(
            Candidate(r.name, r.party, 0)
        );

        emit CandidateApproved(electionId, r.name);
    }

    // =============================
    // VOTE
    // =============================

    function vote(uint electionId,uint candidateId) public {

        require(electionId < elections.length, "Not found");

        require(approvedElection[electionId], "Not approved");

        Election storage e = elections[electionId];

        require(block.timestamp >= e.startTime, "Not started");
        require(block.timestamp <= e.endTime, "Ended");

        require(e.voters[msg.sender], "Not voter");
        require(!e.voted[msg.sender], "Already voted");

        require(candidateId < e.candidates.length, "Invalid candidate");

        e.candidates[candidateId].voteCount++;
        e.voted[msg.sender] = true;

        emit Voted(msg.sender, electionId, candidateId);
    }

    // =============================
    // VIEW FUNCTIONS
    // =============================

    function getCandidates(uint electionId)
    public view returns(Candidate[] memory){

        require(electionId < elections.length, "Not found");

        return elections[electionId].candidates;
    }

    function getCandidate(uint electionId,uint candidateId)
    public view returns(string memory,string memory,uint){

        Candidate storage c = elections[electionId].candidates[candidateId];

        return (c.name, c.party, c.voteCount);
    }

    function getElection(uint id)
    public view returns(string memory,uint,uint,uint){

        Election storage e = elections[id];

        return (
            e.title,
            e.startTime,
            e.endTime,
            e.candidates.length
        );
    }

    function electionsCount()
    public view returns(uint){
        return elections.length;
    }

    function hasVoted(uint electionId,address user)
    public view returns(bool){
        return elections[electionId].voted[user];
    }

    function isVoter(uint electionId,address user)
    public view returns(bool){
        return elections[electionId].voters[user];
    }
}