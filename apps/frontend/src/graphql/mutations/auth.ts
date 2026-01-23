import { gql } from '@apollo/client';

export const GET_NONCE = gql`
  mutation GetNonce($input: GetNonceInput!) {
    getNonce(input: $input) {
      nonce
      message
    }
  }
`;

export const VERIFY_SIGNATURE = gql`
  mutation VerifySignature($input: VerifySignatureInput!) {
    verifySignature(input: $input) {
      accessToken
      user {
        id
        walletAddress
        email
        name
        avatar
        daoTokens
      }
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      id
      walletAddress
      email
      name
      avatar
      daoTokens
    }
  }
`;
