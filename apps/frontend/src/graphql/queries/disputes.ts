import { gql } from '@apollo/client';

export const DISPUTE_FRAGMENT = gql`
  fragment DisputeFields on Dispute {
    id
    caseNo
    title
    description
    priority
    status
    caseType
    escrowAmount
    escrowCurrency
    votingEndsAt
    resolvedAt
    createdAt
    plaintiff {
      id
      name
      walletAddress
      avatar
    }
    defendant {
      id
      name
      walletAddress
      avatar
    }
    agent {
      id
      name
      avatar
    }
  }
`;

export const GET_DISPUTES = gql`
  ${DISPUTE_FRAGMENT}
  query GetDisputes($filter: DisputeFilterInput, $pagination: DisputePaginationInput) {
    disputes(filter: $filter, pagination: $pagination) {
      items {
        ...DisputeFields
      }
      total
      hasMore
    }
  }
`;

export const GET_DISPUTE = gql`
  ${DISPUTE_FRAGMENT}
  query GetDispute($id: String!) {
    dispute(id: $id) {
      ...DisputeFields
      votes {
        id
        choice
        weight
        createdAt
        voter {
          id
          name
          walletAddress
        }
      }
      evidence {
        id
        content
        fileUrl
        createdAt
        user {
          id
          name
          walletAddress
        }
      }
    }
  }
`;

export const GET_VOTE_SUMMARY = gql`
  query GetVoteSummary($disputeId: String!) {
    voteSummary(disputeId: $disputeId) {
      totalVotes
      refundBuyerVotes
      releaseFundsVotes
      refundBuyerWeight
      releaseFundsWeight
    }
  }
`;
