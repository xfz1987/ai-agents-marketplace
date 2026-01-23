import { gql } from '@apollo/client';
import { DISPUTE_FRAGMENT } from '../queries/disputes';

export const CREATE_DISPUTE = gql`
  ${DISPUTE_FRAGMENT}
  mutation CreateDispute($input: CreateDisputeInput!) {
    createDispute(input: $input) {
      ...DisputeFields
    }
  }
`;

export const SUBMIT_EVIDENCE = gql`
  mutation SubmitEvidence($input: SubmitEvidenceInput!) {
    submitEvidence(input: $input) {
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
`;

export const CAST_VOTE = gql`
  mutation CastVote($input: CastVoteInput!) {
    castVote(input: $input) {
      id
      choice
      weight
      createdAt
    }
  }
`;

export const PAY_INVOICE = gql`
  mutation PayInvoice($id: String!, $txHash: String!) {
    payInvoice(id: $id, txHash: $txHash) {
      id
      status
      paidAt
      txHash
    }
  }
`;
