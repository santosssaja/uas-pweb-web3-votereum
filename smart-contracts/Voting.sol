// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Voting {
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    struct Vote {
        address voter;
        uint256 candidateId;
        uint256 timestamp;
    }

    Candidate[] public candidates;
    mapping(address => bool) public hasVoted;
    Vote[] public votes;

    event Voted(address indexed voter, uint256 candidateId, uint256 timestamp);

    constructor() {
        // Initialize with some candidates
        candidates.push(Candidate(0, "Candidate Alpha", 0));
        candidates.push(Candidate(1, "Candidate Beta", 0));
        candidates.push(Candidate(2, "Candidate Gamma", 0));
    }

    function vote(uint256 _candidateId) public {
        require(!hasVoted[msg.sender], "You have already voted.");
        require(_candidateId < candidates.length, "Invalid candidate ID.");

        candidates[_candidateId].voteCount++;
        hasVoted[msg.sender] = true;
        votes.push(Vote(msg.sender, _candidateId, block.timestamp));

        emit Voted(msg.sender, _candidateId, block.timestamp);
    }

    function getCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }

    function getVotes() public view returns (Vote[] memory) {
        return votes;
    }
}
